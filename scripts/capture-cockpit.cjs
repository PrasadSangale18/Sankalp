const http = require('http');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

async function captureCockpit() {
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const proc = spawn(edgePath, [
    '--headless=new',
    '--remote-debugging-port=9227',
    '--disable-gpu',
    '--window-size=1440,960',
    'http://localhost:5173/Sankalp/'
  ]);

  let versionData = null;
  for (let i = 0; i < 30; i++) {
    await new Promise(r => setTimeout(r, 400));
    try {
      versionData = await new Promise((resolve, reject) => {
        http.get('http://127.0.0.1:9227/json/version', res => {
          let raw = ''; res.on('data', c => raw += c); res.on('end', () => resolve(JSON.parse(raw)));
        }).on('error', reject);
      });
      if (versionData) break;
    } catch (_e) {}
  }

  const targets = await new Promise(res => {
    http.get('http://127.0.0.1:9227/json/list', r => {
      let raw = ''; r.on('data', c => raw += c); r.on('end', () => res(JSON.parse(raw)));
    });
  });
  const page = targets.find(t => t.type === 'page');
  const ws = new globalThis.WebSocket(page.webSocketDebuggerUrl);

  let msgId = 1;
  const send = (method, params = {}) => {
    return new Promise((resolve) => {
      const id = msgId++;
      const handler = (event) => {
        const msg = JSON.parse(event.data);
        if (msg.id === id) {
          ws.removeEventListener('message', handler);
          resolve(msg.result);
        }
      };
      ws.addEventListener('message', handler);
      ws.send(JSON.stringify({ id, method, params }));
    });
  };

  await new Promise(r => ws.addEventListener('open', r));
  await send('Page.enable');
  await send('Runtime.enable');

  // Wait 3.5s for app to render and seed data to load
  await new Promise(r => setTimeout(r, 3500));

  // Capture 1: Full Executive Dashboard with Cockpit
  const snap1 = await send('Page.captureScreenshot', { format: 'png' });
  const outPath1 = path.join(__dirname, '..', 'dashboard_cockpit_live.png');
  fs.writeFileSync(outPath1, Buffer.from(snap1.data, 'base64'));
  console.log('Saved dashboard_cockpit_live.png');

  // Copy to artifacts directory
  const artifactDir = 'C:\\Users\\PRASAD\\.gemini\\antigravity\\brain\\0f009b56-08d2-4151-bd28-844262e0d4a9';
  fs.copyFileSync(outPath1, path.join(artifactDir, 'dashboard_cockpit_live.png'));

  // Capture 1B: Scrolled to Prahari Analytics Charts
  await send('Runtime.evaluate', {
    expression: `
      (() => {
        const els = Array.from(document.querySelectorAll('*'));
        const scrollable = els.find(el => el.scrollHeight > el.clientHeight && getComputedStyle(el).overflowY.includes('auto') || getComputedStyle(el).overflowY.includes('scroll'));
        if (scrollable) {
          scrollable.scrollTop = 480;
        } else {
          window.scrollBy(0, 480);
        }
      })()
    `
  });
  await new Promise(r => setTimeout(r, 600));

  const snap1b = await send('Page.captureScreenshot', { format: 'png' });
  const outPath1b = path.join(__dirname, '..', 'prahari_charts_live.png');
  fs.writeFileSync(outPath1b, Buffer.from(snap1b.data, 'base64'));
  fs.copyFileSync(outPath1b, path.join(artifactDir, 'prahari_charts_live.png'));
  console.log('Saved prahari_charts_live.png');

  // Scroll back to top
  await send('Runtime.evaluate', {
    expression: `
      (() => {
        const els = Array.from(document.querySelectorAll('*'));
        const scrollable = els.find(el => el.scrollHeight > el.clientHeight && getComputedStyle(el).overflowY.includes('auto') || getComputedStyle(el).overflowY.includes('scroll'));
        if (scrollable) scrollable.scrollTop = 0;
        else window.scrollTo(0, 0);
      })()
    `
  });
  await new Promise(r => setTimeout(r, 400));

  // Capture 2: Click Zen Focus
  await send('Runtime.evaluate', {
    expression: `
      const btns = Array.from(document.querySelectorAll('button'));
      const zenBtn = btns.find(b => b.textContent.includes('Zen Focus'));
      if (zenBtn) zenBtn.click();
    `
  });
  await new Promise(r => setTimeout(r, 600));

  const snap2 = await send('Page.captureScreenshot', { format: 'png' });
  const outPath2 = path.join(__dirname, '..', 'zen_focus_live.png');
  fs.writeFileSync(outPath2, Buffer.from(snap2.data, 'base64'));
  fs.copyFileSync(outPath2, path.join(artifactDir, 'zen_focus_live.png'));
  console.log('Saved zen_focus_live.png');

  // Capture 3: Mobile Viewport
  await send('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    mobile: true
  });
  await new Promise(r => setTimeout(r, 800));

  const snap3 = await send('Page.captureScreenshot', { format: 'png' });
  const outPath3 = path.join(__dirname, '..', 'mobile_cockpit_live.png');
  fs.writeFileSync(outPath3, Buffer.from(snap3.data, 'base64'));
  fs.copyFileSync(outPath3, path.join(artifactDir, 'mobile_cockpit_live.png'));
  console.log('Saved mobile_cockpit_live.png');

  ws.close();
  proc.kill();
  process.exit(0);
}

captureCockpit().catch(e => {
  console.error(e);
  process.exit(1);
});
