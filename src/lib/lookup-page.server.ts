import type { LookupKind } from "./self-service.server";

// 独立页面不启动台账外壳、同步或浏览器持久化。
export function lookupPage(kind: LookupKind) {
  const photo = kind === "ic";
  const title = photo ? "证件查询" : "我的考勤";
  const icon = photo
    ? '<rect x="6" y="11" width="48" height="36" rx="6"/><circle cx="20" cy="25" r="5"/><path d="M12 39c0-9 16-9 16 0M34 24h12m-12 9h9"/>'
    : '<rect x="8" y="12" width="44" height="40" rx="6"/><path d="M8 24h44M19 7v10M41 7v10M21 37l6 6 12-12"/>';
  return new Response(`<!doctype html>
<html lang="zh-CN"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow,noarchive">
<meta name="theme-color" content="${photo ? "#edf4ff" : "#e6f6f2"}">
<title>${title}</title>
<link rel="stylesheet" href="/self-service.css">
<script defer src="/self-service.js"></script>
</head>
<body class="${kind}">
<main>
  <header>
    <div><div class="brand"><i></i>工地台账</div><h1>${title}</h1></div>
    <svg class="mark" viewBox="0 0 100 86" aria-hidden="true">
      <g transform="translate(38 9) rotate(14 30 30)" fill="currentColor" opacity=".17"><rect width="56" height="62" rx="12"/></g>
      <g transform="translate(8 8) rotate(-9 32 32)"><rect width="68" height="68" fill="currentColor" rx="15"/>
      <g transform="translate(4 5)" stroke="white" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round" fill="none">${icon}</g></g>
    </svg>
  </header>
  <form autocomplete="off">
    <label for="name">姓名</label>
    <input id="name" autocomplete="off" enterkeyhint="next" placeholder="请输入本人姓名" maxlength="60" required>
    <label for="tail">身份证后四位</label>
    <div class="suffix">
      <input id="tail" inputmode="numeric" enterkeyhint="search" autocapitalize="characters" autocomplete="off" placeholder="请输入后四位" maxlength="4" required>
      <button type="button" id="letter" aria-label="末位填入 X">末位 X</button>
    </div>
    <p id="message" role="alert" hidden></p>
    <button id="submit" type="submit" disabled>查询${photo ? "证件" : "考勤"}</button>
    <noscript>请允许浏览器运行脚本后重新打开。</noscript>
  </form>
  <section id="result" hidden>
    <div class="who"><h2 id="person" tabindex="-1"></h2><button id="clear" type="button">重新查询</button></div>
    <div id="content"></div>
  </section>
  <footer><svg width="15" height="17" viewBox="0 0 16 18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M8 1L15 4v5q0 5-7 8-7-3-7-8V4Z"/><path d="m5 9 2 2 4-5"/></svg><span id="notice">仅供本人查询，请妥善保管个人信息</span></footer>
</main>
<dialog aria-label="证件照片预览"><div class="tools"><button id="zoom">放大</button><button id="close">关闭</button></div><div class="viewer"><img id="full" alt=""></div></dialog>
</body></html>`, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "private, no-store",
      "Referrer-Policy": "same-origin",
      "X-Frame-Options": "DENY",
      "X-Robots-Tag": "noindex, noarchive",
      "Content-Security-Policy": "default-src 'none'; style-src 'self'; script-src 'self'; img-src data:; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
    },
  });
}
