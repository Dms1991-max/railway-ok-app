const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const loveTestPage = fs.readFileSync(path.join(__dirname, 'love-test.html'), 'utf8');
const innerTestPage = fs.readFileSync(path.join(__dirname, 'inner-test.html'), 'utf8');
const animalTestPage = fs.readFileSync(path.join(__dirname, 'animal-test.html'), 'utf8');
const npdTestPage = fs.readFileSync(path.join(__dirname, 'npd-test.html'), 'utf8');
const crushTestPage = fs.readFileSync(path.join(__dirname, 'crush-test.html'), 'utf8');
const workplaceTestPage = fs.readFileSync(path.join(__dirname, 'workplace-test.html'), 'utf8');
const hardToChaseTestPage = fs.readFileSync(path.join(__dirname, 'hard-to-chase-test.html'), 'utf8');

const port = Number(process.env.PORT) || 8080;

const page = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>小工具箱</title>
<style>
  :root { color-scheme: light dark; --bg:#f6f7f9; --card:#fff; --text:#17202a; --muted:#667085; --line:#e4e7ec; --accent:#175cd3; --accent-text:#fff; }
  @media (prefers-color-scheme: dark) { :root { --bg:#101418; --card:#1a2027; --text:#f2f4f7; --muted:#a6b0bd; --line:#2b333d; --accent:#4c8dff; } }
  * { box-sizing:border-box; }
  body { margin:0; font-family:system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif; background:var(--bg); color:var(--text); }
  main { max-width:760px; margin:0 auto; padding:24px 16px 48px; }
  h1 { font-size:28px; margin:8px 0 6px; }
  .sub { color:var(--muted); margin:0 0 20px; line-height:1.6; }
  .tabs { display:flex; gap:8px; flex-wrap:wrap; margin-bottom:14px; }
  button { font:inherit; border:1px solid var(--line); background:var(--card); color:var(--text); border-radius:999px; padding:9px 14px; cursor:pointer; }
  button.active, button.primary { background:var(--accent); border-color:var(--accent); color:var(--accent-text); }
  section { display:none; background:var(--card); border:1px solid var(--line); border-radius:16px; padding:18px; }
  section.active { display:block; }
  h2 { font-size:19px; margin:0 0 6px; }
  .hint { color:var(--muted); font-size:14px; line-height:1.6; margin:0 0 14px; }
  textarea, input { width:100%; font:inherit; color:var(--text); background:var(--bg); border:1px solid var(--line); border-radius:12px; padding:12px; }
  textarea { min-height:170px; resize:vertical; line-height:1.7; }
  .row { display:flex; gap:8px; flex-wrap:wrap; margin-top:12px; align-items:center; }
  .stats { display:grid; grid-template-columns:repeat(auto-fit,minmax(105px,1fr)); gap:10px; margin-top:14px; }
  .stat { border:1px solid var(--line); border-radius:12px; padding:12px; }
  .stat b { display:block; font-size:22px; margin-bottom:2px; }
  .stat span { color:var(--muted); font-size:13px; }
  .result { margin-top:14px; line-height:1.8; word-break:break-all; }
  label { display:block; margin:12px 0 6px; color:var(--muted); font-size:14px; }
  .toast { position:fixed; left:50%; bottom:24px; transform:translateX(-50%); background:var(--text); color:var(--bg); padding:10px 16px; border-radius:999px; opacity:0; pointer-events:none; transition:opacity .2s; }
  .toast.show { opacity:1; }
  footer { color:var(--muted); font-size:13px; margin-top:18px; line-height:1.6; }
</style>
</head>
<body>
<main>
  <h1>小工具箱</h1>
  <p class="sub">写稿、清理文案、算蛋白质、换算时间、生成密码，都在这一页。内容只在你的浏览器里处理，不上传服务器。</p>

  <nav class="tabs">
    <button class="active" data-tab="count">字数统计</button>
    <button data-tab="clean">文案清理</button>
    <button data-tab="protein">蛋白质计算</button>
    <button data-tab="time">时间转换</button>
    <button data-tab="password">密码生成</button>
  </nav>

  <section id="count" class="active">
    <h2>字数统计</h2>
    <p class="hint">把文章粘贴进来，边写边看字数。适合发公众号、百家号、头条前核对篇幅。</p>
    <textarea id="countText" placeholder="把文章粘贴到这里……"></textarea>
    <div class="stats">
      <div class="stat"><b id="totalChars">0</b><span>总字符</span></div>
      <div class="stat"><b id="noSpaceChars">0</b><span>不含空白</span></div>
      <div class="stat"><b id="chineseChars">0</b><span>汉字</span></div>
      <div class="stat"><b id="paragraphs">0</b><span>段落</span></div>
      <div class="stat"><b id="readMinutes">0</b><span>约阅读分钟</span></div>
    </div>
    <div class="row"><button id="clearCount">清空</button></div>
  </section>

  <section id="clean">
    <h2>文案清理</h2>
    <p class="hint">粘贴文案，点一个按钮处理，再复制结果。</p>
    <textarea id="cleanText" placeholder="把要清理的文案粘贴到这里……"></textarea>
    <div class="row">
      <button data-clean="blank">去掉多余空行</button>
      <button data-clean="spaces">去掉多余空格</button>
      <button data-clean="duplicate">去掉重复行</button>
      <button data-clean="trim">每行去首尾空格</button>
      <button class="primary" id="copyClean">复制结果</button>
    </div>
  </section>

  <section id="protein">
    <h2>蛋白质计算</h2>
    <p class="hint">按增肌常用的每公斤体重 1.6–2.2 克估算，只作日常参考。</p>
    <label for="weight">体重（公斤）</label>
    <input id="weight" type="number" min="20" max="300" step="0.1" value="60">
    <div class="result" id="proteinResult"></div>
  </section>

  <section id="time">
    <h2>时间转换</h2>
    <p class="hint">时间戳和日期互转，按你设备所在的时区显示。</p>
    <label for="timestamp">时间戳（秒或毫秒）</label>
    <input id="timestamp" type="number" placeholder="例如 1765680000">
    <div class="row"><button id="fromTimestamp">转成日期</button><button id="nowTimestamp">填入当前时间</button></div>
    <label for="dateInput">日期时间</label>
    <input id="dateInput" type="datetime-local">
    <div class="row"><button id="toTimestamp">转成时间戳</button></div>
    <div class="result" id="timeResult"></div>
  </section>

  <section id="password">
    <h2>密码生成</h2>
    <p class="hint">在浏览器本地随机生成，不上传。生成后请存到密码管理器里，不要发给别人。</p>
    <label for="passwordLength">长度：<span id="passwordLengthText">16</span> 位</label>
    <input id="passwordLength" type="range" min="8" max="40" value="16">
    <div class="row"><button class="primary" id="makePassword">生成密码</button><button id="copyPassword">复制密码</button></div>
    <div class="result" id="passwordResult"></div>
  </section>

  <footer>服务器状态检查：<a href="/health">/health</a>。这个页面没有账号、没有广告，也不会保存你输入的内容。</footer>
</main>
<div class="toast" id="toast">已复制</div>
<script>
  const $ = (id) => document.getElementById(id);
  document.querySelectorAll('[data-tab]').forEach((button) => {
    button.addEventListener('click', () => {
      document.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('active', b === button));
      document.querySelectorAll('section').forEach((s) => s.classList.toggle('active', s.id === button.dataset.tab));
    });
  });

  function showToast(text) {
    const toast = $('toast');
    toast.textContent = text;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 1600);
  }
  async function copyText(text) {
    if (!text) { showToast('没有可复制的内容'); return; }
    try { await navigator.clipboard.writeText(text); showToast('已复制'); }
    catch { showToast('复制失败，请长按手动复制'); }
  }

  function updateCount() {
    const text = $('countText').value;
    const noSpace = text.replace(/\\s/g, '');
    $('totalChars').textContent = text.length;
    $('noSpaceChars').textContent = noSpace.length;
    $('chineseChars').textContent = (text.match(/[\\u4e00-\\u9fff]/g) || []).length;
    $('paragraphs').textContent = text.trim() ? text.trim().split(/\\n\\s*\\n|\\n/).filter((p) => p.trim()).length : 0;
    $('readMinutes').textContent = noSpace.length ? Math.max(1, Math.round(noSpace.length / 400)) : 0;
  }
  $('countText').addEventListener('input', updateCount);
  $('clearCount').addEventListener('click', () => { $('countText').value = ''; updateCount(); });

  document.querySelectorAll('[data-clean]').forEach((button) => {
    button.addEventListener('click', () => {
      let text = $('cleanText').value;
      if (button.dataset.clean === 'blank') text = text.replace(/\\n{3,}/g, '\\n\\n').trim();
      if (button.dataset.clean === 'spaces') text = text.replace(/[ \\t]{2,}/g, ' ');
      if (button.dataset.clean === 'duplicate') text = [...new Set(text.split('\\n'))].join('\\n');
      if (button.dataset.clean === 'trim') text = text.split('\\n').map((line) => line.trim()).join('\\n');
      $('cleanText').value = text;
      showToast('处理好了');
    });
  });
  $('copyClean').addEventListener('click', () => copyText($('cleanText').value));

  function updateProtein() {
    const weight = Number($('weight').value);
    if (!weight || weight <= 0) { $('proteinResult').textContent = '请输入体重。'; return; }
    const low = Math.round(weight * 1.6);
    const high = Math.round(weight * 2.2);
    const perMeal = Math.round(low / 3);
    $('proteinResult').innerHTML = '每天蛋白质约 <b>' + low + '–' + high + ' 克</b>。<br>分三餐吃的话，每餐约 <b>' + perMeal + ' 克</b> 起。';
  }
  $('weight').addEventListener('input', updateProtein);
  updateProtein();

  $('nowTimestamp').addEventListener('click', () => { $('timestamp').value = Math.floor(Date.now() / 1000); });
  $('fromTimestamp').addEventListener('click', () => {
    let value = Number($('timestamp').value);
    if (!value) { $('timeResult').textContent = '请输入时间戳。'; return; }
    if (value < 100000000000) value *= 1000;
    $('timeResult').textContent = new Date(value).toLocaleString('zh-CN', { hour12: false });
  });
  $('toTimestamp').addEventListener('click', () => {
    const value = $('dateInput').value;
    if (!value) { $('timeResult').textContent = '请选择日期时间。'; return; }
    const ms = new Date(value).getTime();
    $('timeResult').innerHTML = '秒：<b>' + Math.floor(ms / 1000) + '</b><br>毫秒：<b>' + ms + '</b>';
  });

  $('passwordLength').addEventListener('input', () => { $('passwordLengthText').textContent = $('passwordLength').value; });
  $('makePassword').addEventListener('click', () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%^&*_-';
    const length = Number($('passwordLength').value);
    const values = new Uint32Array(length);
    crypto.getRandomValues(values);
    $('passwordResult').textContent = [...values].map((v) => chars[v % chars.length]).join('');
  });
  $('copyPassword').addEventListener('click', () => copyText($('passwordResult').textContent.trim()));
</script>
</body>
</html>`;

const server = http.createServer((req, res) => {
  const path = (req.url || '/').split('?')[0];

  if (path === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(page);
    return;
  }

  if (path === '/love-test' || path === '/love-test/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(loveTestPage);
    return;
  }

  if (path === '/inner-test' || path === '/inner-test/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(innerTestPage);
    return;
  }

  if (path === '/animal-test' || path === '/animal-test/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(animalTestPage);
    return;
  }

  if (path === '/npd-test' || path === '/npd-test/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(npdTestPage);
    return;
  }

  if (path === '/crush-test' || path === '/crush-test/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(crushTestPage);
    return;
  }

  if (path === '/workplace-test' || path === '/workplace-test/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(workplaceTestPage);
    return;
  }

  if (path === '/hard-to-chase-test' || path === '/hard-to-chase-test/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(hardToChaseTestPage);
    return;
  }

  if (path === '/health') {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('ok\n');
    return;
  }

  if (path === '/api/time') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ now: new Date().toISOString() }) + '\n');
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('not found\n');
});

server.listen(port, '0.0.0.0', () => {
  console.log(`Listening on ${port}`);
});
