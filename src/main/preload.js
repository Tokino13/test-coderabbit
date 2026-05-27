const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("html2pdf", {
  choosePdfPath: () => ipcRenderer.invoke("choosePdfPath"),
  generatePdf: (payload) => ipcRenderer.invoke("generatePdf", payload),
  generatePdfFromUrl: (payload) => ipcRenderer.invoke("generatePdfFromUrl", payload),
});