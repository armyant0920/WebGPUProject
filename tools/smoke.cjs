// 用 headless Chromium（SwiftShader 軟體 WebGPU）開啟場景，檢查錯誤並截圖。
// 用法：node tools/smoke.cjs <html 路徑> <輸出資料夾> [腳本.js]
// 腳本.js 可匯出 async (page, shot) => {}，用來操作場景並截圖。
// 注意：SwiftShader 是 CPU 模擬，FPS 數字不代表實機效能。
// 已知限制：這個 headless 環境中，WebGPU 畫到 canvas 會讓裝置被回報為 lost（reason: destroyed），
// 所以頁面以 ?offscreen 開啟，場景需提供 window.__capture()（離屏渲染後回傳 PNG dataURL），
// 截圖時把結果疊在 canvas 位置，HUD 等 DOM 元素照常顯示。
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

(async () => {
  const [file, outDir, scriptPath] = process.argv.slice(2);
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({
    args: ['--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-vulkan=swiftshader', '--use-webgpu-adapter=swiftshader'],
  });
  const page = await browser.newPage({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(`[${m.type()}] ${m.text()}`); });
  page.on('pageerror', e => errors.push(`[pageerror] ${e.message}`));
  await page.goto('file://' + path.resolve(file) + '?offscreen');
  await page.waitForTimeout(4000);
  let n = 0;
  const shot = async name => {
    await page.evaluate(async () => {
      if (!window.__capture) return;
      const url = await window.__capture();
      let im = document.getElementById('__cap');
      if (!im) { im = document.createElement('img'); im.id = '__cap'; im.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:1;pointer-events:none'; document.body.appendChild(im); }
      im.src = url; await im.decode();
    });
    const p = path.join(outDir, `${String(++n).padStart(2, '0')}-${name}.png`); await page.screenshot({ path: p }); console.log('screenshot', p); };
  await shot('initial');
  if (scriptPath) await require(path.resolve(scriptPath))(page, shot);
  console.log(errors.length ? 'ERRORS:\n' + errors.join('\n') : 'no console errors');
  await browser.close();
  process.exit(errors.length ? 1 : 0);
})();
