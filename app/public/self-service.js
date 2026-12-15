// 手机页只保留当次查询结果。无后台 Cookie、台账缓存、第三方资源或浏览器存储。
(() => {
  "use strict";
  const el = id => document.getElementById(id);
  const form = document.querySelector("form");
  const photo = document.body.classList.contains("ic");
  const submit = el("submit"), name = el("name"), tail = el("tail");
  const message = el("message"), result = el("result"), content = el("content");
  const viewer = document.querySelector("dialog"), full = el("full");
  const buttonText = submit.textContent, notice = el("notice").textContent;
  let request, timer;

  function node(tag, text, parent) {
    const part = document.createElement(tag);
    part.textContent = text;
    parent.append(part);
    return part;
  }
  function error(text) {
    message.hidden = !text;
    message.textContent = text;
  }
  function closePhoto() {
    if (viewer.open && viewer.close) viewer.close();
    viewer.removeAttribute("open");
    full.removeAttribute("src");
    full.classList.remove("large");
    el("zoom").textContent = "放大";
  }
  function reset() {
    clearTimeout(timer);
    request?.abort();
    request = null;
    closePhoto();
    form.reset();
    form.hidden = false;
    result.hidden = true;
    content.replaceChildren();
    el("person").textContent = "";
    el("notice").textContent = notice;
    submit.disabled = false;
    submit.textContent = buttonText;
    error("");
  }
  function credentials(data) {
    for (const [key, title] of [["ic", "IC 卡"], ["id", "身份证正面"], ["idBack", "身份证反面"]]) {
      const box = node("article", "", content);
      box.className = "card";
      node("h3", title, box);
      if (!data[key]) {
        node("p", "暂无可显示的照片", box);
        continue;
      }
      const btn = node("button", "", box);
      btn.setAttribute("aria-label", "放大查看" + title);
      const img = node("img", "", btn);
      img.alt = title;
      img.onerror = () => { btn.remove(); node("p", "照片无法显示，请联系管理员", box); };
      img.src = data[key];
      btn.onclick = () => {
        full.src = img.src;
        full.alt = title;
        if (viewer.showModal) viewer.showModal();
        else viewer.setAttribute("open", "");
      };
    }
  }
  function attendance(data) {
    if (!data.months.length) {
      node("p", "暂无考勤记录", content).className = "card";
      return;
    }
    const totals = node("div", "", content);
    totals.className = "totals";
    node("strong", data.days, node("div", "累计出勤（天）", totals));
    node("strong", data.otHours, node("div", "累计加班（小时）", totals));
    const box = node("section", "", content);
    box.className = "sheet";
    const head = node("div", "月度汇总", box);
    head.className = "table-head";
    node("span", "共 " + data.months.length + " 个月", head);
    const table = node("table", "", box);
    const tr = table.createTHead().insertRow();
    for (const label of ["月份", "出勤天数", "加班小时"]) node("th", label, tr).scope = "col";
    const tbody = table.createTBody();
    for (const row of data.months) {
      const line = tbody.insertRow();
      for (const value of [row.year + "年" + row.month + "月", row.days, row.otHours]) line.insertCell().textContent = value;
    }
  }
  el("zoom").onclick = () => { el("zoom").textContent = full.classList.toggle("large") ? "缩小" : "放大"; };
  el("close").onclick = closePhoto;
  viewer.oncancel = e => { e.preventDefault(); closePhoto(); };
  el("clear").onclick = () => { reset(); name.focus(); };
  el("letter").onclick = () => {
    if (request) return;
    tail.focus();
    if (!/^\d{3}/.test(tail.value)) return error("请先输入前三位数字，再点“末位 X”。");
    tail.value = tail.value.slice(0, 3) + "X";
    error("");
  };
  name.onkeydown = e => {
    if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); tail.focus(); }
  };
  form.addEventListener("input", () => {
    error("");
    request?.abort();
    request = null;
    submit.disabled = false;
    submit.textContent = buttonText;
  });
  form.onsubmit = async e => {
    e.preventDefault();
    if (request) return;
    const suffix = tail.value.trim().toUpperCase();
    if (!name.value.trim()) { name.focus(); return error("请输入本人姓名。"); }
    if (!/^\d{3}[\dX]$/.test(suffix)) { tail.focus(); return error("请输入身份证后四位，末位可以是 X。"); }
    const current = request = new AbortController();
    submit.disabled = true;
    submit.textContent = "查询中…";
    error("");
    const timeout = setTimeout(() => current.abort(), 30000);
    try {
      const response = await fetch(photo ? "/ic" : "/kq", {
        method: "POST", cache: "no-store", credentials: "omit", redirect: "error",
        headers: { "Content-Type": "application/json", "X-Self-Service": "1" },
        body: JSON.stringify({ name: name.value.trim(), tail: suffix }), signal: current.signal
      });
      const data = await response.json();
      if (current !== request) return;
      if (!response.ok) { tail.value = ""; return error(data.error || "查询失败，请重试。"); }
      form.reset();
      form.hidden = true;
      el("person").textContent = data.name;
      if (photo) credentials(data); else attendance(data);
      result.hidden = false;
      el("notice").textContent = "3 分钟后自动清除，请勿转发个人信息";
      timer = setTimeout(reset, 180000);
      el("person").focus({ preventScroll:true });
      window.scrollTo(0,0);
    } catch {
      if (current === request) error("网络连接失败，请重新查询。");
    } finally {
      clearTimeout(timeout);
      if (current === request) {
        request = null;
        submit.textContent = buttonText;
        submit.disabled = false;
      }
    }
  };
  window.addEventListener("pagehide", reset);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && (request || !result.hidden)) reset();
  });
  reset();
})();
