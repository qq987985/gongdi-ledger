/**
 * 更新容器里内联执行的替换脚本（Cmd: ["node","-e",UPDATER_SCRIPT]）。
 * 从 update.server.ts 原样搬出；1.8.14 起加了「新容器就绪校验」（见脚本第 4 步）。
 * tests/update-script.test.ts 会真解析它，改脚本必须过那几条。
 */

export const UPDATER_SCRIPT = `const http=require("node:http");
const fs=require("node:fs");
const nodePath=require("node:path");
const DATA_DIR=process.env.DATA_DIR||"/data";
// 进展既写 stdout（docker logs gongdi-updater 能看到），也追加到 data/logs/update.log。
// 教训（1.7.10）：这段脚本以前是**语法错误**的 —— 模板字符串里的 \\n 变成了真换行，
// 生成的 .cjs 里字符串字面量跨行，node 直接 SyntaxError 退出，容器又被 AutoRemove 删掉，
// 于是「更新已受理」之后再无任何痕迹、容器也没换。第一步就先落一行「我起来了」。
function log(msg){
  const line=new Date().toISOString()+" "+msg;
  try{console.log(line)}catch(e){}
  try{fs.mkdirSync(nodePath.join(DATA_DIR,"logs"),{recursive:true})}catch(e){}
  try{fs.appendFileSync(nodePath.join(DATA_DIR,"logs","update.log"),line+"\\n")}catch(e){}
}
function fail(msg){
  log("更新失败: "+msg);
  try{fs.writeFileSync(nodePath.join(DATA_DIR,".gondi-update-error.txt"),new Date().toISOString()+"\\n"+msg+"\\n")}catch(e){}
}
function docker(method,apiPath,body){
  return new Promise((resolve,reject)=>{
    let data=body==null?null:typeof body==="string"?body:JSON.stringify(body);
    if(data==null&&method==="POST")data="{}";
    const req=http.request({socketPath:"/var/run/docker.sock",path:apiPath,method,headers:data?{"Content-Type":"application/json","Content-Length":Buffer.byteLength(data)}:{}},res=>{
      const chunks=[];
      res.on("data",c=>chunks.push(c));
      res.on("end",()=>{
        const raw=Buffer.concat(chunks).toString("utf8");
        if(res.statusCode>=300) return reject(new Error(raw.slice(0,400)||String(res.statusCode)));
        if(!raw) return resolve({});
        try{resolve(JSON.parse(raw))}catch{resolve({raw})}
      });
    });
    req.on("error",reject);
    if(data) req.write(data);
    req.end();
  });
}
// 就绪校验的等待窗口（秒）：最多等 READY_SECONDS，其中「没有健康检查的镜像」要连续 Running 满
// STABLE_SECONDS 秒才算就绪（拿不到健康检查时，这是唯一能证明「不是起来就退」的信号）。
const READY_SECONDS=30;
const STABLE_SECONDS=8;
// 等新容器**真的在服务**："start" 返回 200 只说明进程被拉起来了。
//   - Running===false / Restarting → 立刻判失败（带退出码，写进 update.log）
//   - 有健康检查（Dockerfile 的 HEALTHCHECK，新镜像都有）→ 以 healthy/unhealthy 为准
//   - 没有健康检查（更早的镜像）→ 连续 Running 满 STABLE_SECONDS 秒算就绪
async function waitReady(id,seconds,stableSeconds){
  const deadline=Date.now()+seconds*1000;
  const stableAt=Date.now()+stableSeconds*1000;
  let last="等待中";
  while(Date.now()<deadline){
    let st=null;
    try{st=await docker("GET","/containers/"+id+"/json")}catch(e){last="读取容器状态失败："+String((e&&e.message)||e)}
    if(st){
      const s=st.State||{};
      const health=(s.Health&&s.Health.Status)||"";
      if(s.Running===false) return {ok:false,reason:"新容器已退出（exit "+String(s.ExitCode==null?"?":s.ExitCode)+"）"};
      if(s.Restarting) return {ok:false,reason:"新容器在反复重启（Restarting=true）"};
      if(health==="unhealthy") return {ok:false,reason:"新容器健康检查未通过（unhealthy）"};
      if(health==="healthy") return {ok:true,reason:"健康检查通过"};
      if(!health&&Date.now()>=stableAt) return {ok:true,reason:"已连续运行 "+stableSeconds+" 秒（该镜像没有健康检查）"};
      last=health?("健康检查 "+health):"运行中";
    }
    await new Promise(r=>setTimeout(r,1000));
  }
  return {ok:false,reason:"等了 "+seconds+" 秒仍未就绪（"+last+"）"};
}
(async()=>{
  const job=JSON.parse(process.env.GONGDI_JOB||"null");
  if(!job||!job.create||!job.proof||!Array.isArray(job.roots)) throw new Error("更新任务缺少数据挂载核对信息");
  const proofPath=nodePath.join(DATA_DIR,".gondi-next.json");
  const proof=JSON.stringify({proof:job.proof});
  if(fs.readFileSync(proofPath,"utf8")!==proof) throw new Error("助手未读到原台账目录内的本次更新标记，原容器继续运行");
  fs.mkdirSync(nodePath.join(DATA_DIR,"logs"),{recursive:true});
  fs.appendFileSync(nodePath.join(DATA_DIR,"logs","update.log"),new Date().toISOString()+" 已核实助手能写入台账更新日志\\n");
  log("更新容器已启动：新镜像 "+String(job.create.Image||"")+"，待替换容器 "+String(job.oldId||"").slice(0,12));
  await new Promise(r=>setTimeout(r,2500));
  const nextName=job.name+"-next-"+job.proof;
  // 先用临时名把新容器创建出来：镜像/挂载/配置有问题会在这一步失败，
  // 此时老容器还活着、业务不中断（原实现先删老容器，创建一失败就直接没服务了）。
  const created=await docker("POST","/containers/create?name="+encodeURIComponent(nextName),job.create);
  log("新容器已创建 "+String(created.Id||"").slice(0,12)+"（临时名 "+nextName+"）");
  // 在老容器仍服务时检查新容器实际挂载，并通过 Docker 从未启动的新容器读回本次标记。
  try{
    const old=await docker("GET","/containers/"+job.oldId+"/json");
    const next=await docker("GET","/containers/"+created.Id+"/json");
    function relevant(container){
      if(!Array.isArray(container.Mounts)) throw new Error("Docker 没有返回实际挂载清单");
      const long=(container.HostConfig&&container.HostConfig.Mounts)||[];
      const inside=(a,b)=>a===b||b.startsWith(a.endsWith("/")?a:a+"/");
      return container.Mounts.filter(m=>job.roots.some(root=>inside(root,m.Destination)||inside(m.Destination,root))).map(m=>{
        const spec=long.find(s=>s.Target===m.Destination);
        const subpath=spec&&spec.VolumeOptions&&spec.VolumeOptions.Subpath||"";
        return JSON.stringify([m.Destination,m.Type,m.Type==="volume"?m.Name:m.Source,m.RW,m.Propagation||"",subpath]);
      }).sort();
    }
    if(JSON.stringify(relevant(old))!==JSON.stringify(relevant(next))) throw new Error("新旧容器的台账或影像挂载不一致");
    const archive=await docker("GET","/containers/"+created.Id+"/archive?path="+encodeURIComponent(proofPath));
    if(typeof archive.raw!=="string"||!archive.raw.includes(proof)) throw new Error("新容器无法读到原台账中的本次更新标记");
    log("已核实新容器接入原数据目录");
  }catch(error){
    try{await docker("DELETE","/containers/"+created.Id+"?force=true")}catch(e){}
    throw new Error("挂载核对失败，原容器继续运行："+String((error&&error.message)||error));
  }
  // 停止请求的回执可能丢失。只有确认旧进程已经退出，才能让候选写同一份台账。
  try{
    await docker("POST","/containers/"+job.oldId+"/stop?t=12");
  }catch(error){
    const old=await docker("GET","/containers/"+job.oldId+"/json").catch(()=>null);
    if(old?.State?.Status!=="exited" || old.State.Running!==false){
      await docker("DELETE","/containers/"+created.Id).catch(()=>{});
      throw new Error("无法确认原容器已停止，候选容器未启动："+String(error.message||error));
    }
  }
  log("老容器已停止");
  async function rename(id,name){
    try{await docker("POST","/containers/"+id+"/rename?name="+encodeURIComponent(name))}
    catch(error){
      const actual=await docker("GET","/containers/"+id+"/json").catch(()=>null);
      if(actual?.Name!=="/"+name) throw error;
    }
  }
  try{
    await docker("POST","/containers/"+created.Id+"/start");
    log("新容器已启动");
    const ready=await waitReady(created.Id,READY_SECONDS,STABLE_SECONDS);
    if(!ready.ok) throw new Error("新容器未就绪："+ready.reason);
    log("新容器已就绪："+ready.reason);
    // 原容器保留到正式名字接管成功。如果改名失败，恢复原名后可直接重启旧容器。
    await rename(job.oldId,job.name+"-previous-"+job.proof);
    await rename(created.Id,job.name);
  }catch(error){
    const reason=String(error.message||error);
    try{await docker("DELETE","/containers/"+created.Id+"?force=true")}
    catch(removeError){throw new Error(reason+"；无法确认候选容器已移除，已保留原容器以免双写，请检查 Docker 状态："+String(removeError.message||removeError))}
    try{
      await rename(job.oldId,job.name);
      await docker("POST","/containers/"+job.oldId+"/start");
      log("已回滚：老容器 "+job.name+" 仍在运行");
    }catch(rollbackError){throw new Error(reason+"；恢复原容器失败："+String(rollbackError.message||rollbackError))}
    throw new Error(reason+"，已回滚到原容器");
  }
  log("已接管名称 "+job.name);
  // 新服务已经接管。清理只交给 Docker 删除已停止的旧容器及未被引用的镜像。
  try{
    await docker("DELETE","/containers/"+job.oldId);
    const oldImage=job.oldImage||"";
    const newImage=(await docker("GET","/images/"+encodeURIComponent(job.create.Image)+"/json")).Id||"";
    if(oldImage&&newImage&&oldImage!==newImage){
      await docker("DELETE","/images/"+encodeURIComponent(oldImage)+"?noprune=1");
      log("已清理旧镜像 "+(oldImage+"").slice(0,19));
    }
  }catch(error){
    log("旧容器或镜像待清理："+String(error.message||error));
  }
  log("更新成功，已启动 "+job.name);
  try{fs.unlinkSync(nodePath.join(DATA_DIR,".gondi-next.json"))}catch(e){}
  try{fs.unlinkSync(nodePath.join(DATA_DIR,".gondi-updater.cjs"))}catch(e){}
})().catch(e=>{
  fail(String((e&&e.message)||e));
  process.exit(1);
});
`;
