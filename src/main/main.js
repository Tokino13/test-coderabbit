const { app, BrowserWindow, dialog, ipcMain } = require("electron");
const path = require("path");
const fs = require("fs");
const puppeteer = require("puppeteer-extra");
const StealthPlugin = require("puppeteer-extra-plugin-stealth");
puppeteer.use(StealthPlugin());

app.disableHardwareAcceleration();
app.commandLine.appendSwitch("disable-gpu");
app.commandLine.appendSwitch("disable-software-rasterizer");
app.commandLine.appendSwitch("disable-features", "Vulkan");

function findChrome() {
  const candidates = [
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"
  ];
  for (const p of candidates) {
    try { if (fs.existsSync(p)) return p; } catch (e) {}
  }
  return null;
}

function createWindow() {
  const win = new BrowserWindow({
    width: 900, height: 650,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  win.setMenuBarVisibility(false);
  const htmlPath = path.join(__dirname, "..", "renderer", "index.html");
  if (!fs.existsSync(htmlPath)) { console.error("index.html not found:", htmlPath); app.quit(); return; }
  win.loadFile(htmlPath);
}

app.whenReady().then(() => {
  createWindow();
  app.on("activate", () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });

ipcMain.handle("choosePdfPath", async () => {
  const result = await dialog.showSaveDialog({ title: "Ulozit PDF", defaultPath: "output.pdf", filters: [{ name: "PDF", extensions: ["pdf"] }] });
  return result.canceled ? null : result.filePath;
});

ipcMain.handle("generatePdf", async (_, payload) => {
  try {
    const { html, pdfPath, options = {} } = payload || {};
    if (!html) throw new Error("HTML is empty");
    if (!pdfPath) throw new Error("Missing PDF path");
    const chrome = findChrome();
    if (!chrome) throw new Error("Chrome/Edge nebyl nalezen v Program Files");
    const browser = await puppeteer.launch({ executablePath: chrome, headless: "new", args: ["--no-sandbox", "--disable-setuid-sandbox"] });
    try {
      const htmlArray = Array.isArray(html) ? html : [html];
      const combined = "<!doctype html><html><head><meta charset='utf-8'/></head><body>" +
        htmlArray.map(h => "<div style='page-break-after:always'>" + h + "</div>").join("") +
        "</body></html>";
      const page = await browser.newPage();
      await page.setContent(combined, { waitUntil: "networkidle0" });
      await page.emulateMediaType("screen");
      await page.pdf({ path: pdfPath, format: "A4", printBackground: true, margin: { top: "15mm", right: "15mm", bottom: "15mm", left: "15mm" } });
      return pdfPath;
    } finally { await browser.close(); }
  } catch (err) { console.error("PDF ERROR:", err); throw err; }
});