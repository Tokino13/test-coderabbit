function setText(el, value) { if (el) el.textContent = value || ""; }

const chapters = [];

function updateChapterList() {
  const list = document.getElementById("chapterList");
  if (!list) return;
  list.innerHTML = "";
  chapters.forEach((ch, i) => {
    const div = document.createElement("div");
    div.className = "chapterItem";
    div.textContent = "Kapitola " + (i + 1);
    const btn = document.createElement("button");
    btn.textContent = "X";
    btn.onclick = () => { chapters.splice(i, 1); updateChapterList(); };
    div.appendChild(btn);
    list.appendChild(div);
  });
  setText(document.getElementById("chapterCount"), chapters.length + " kapitol pridano");
}

function normalizeHtml(raw) {
  const trimmed = (raw || "").trim();
  if (!trimmed) return "";
  if (/<html[\s>]/i.test(trimmed) || /<body[\s>]/i.test(trimmed) || /<!doctype\s+html>/i.test(trimmed)) return trimmed;
  return "<!doctype html><html><head><meta charset=\"utf-8\"/></head><body>" + trimmed + "</body></html>";
}

async function main() {
  const htmlInput = document.getElementById("htmlInput");
  const btnAdd = document.getElementById("btnAdd");
  const btnGenerate = document.getElementById("btnGenerate");
  const pdfPath = document.getElementById("pdfPath");
  const pageFormat = document.getElementById("pageFormat");
  const printBackground = document.getElementById("printBackground");
  const status = document.getElementById("status");
  const error = document.getElementById("error");

  btnAdd.addEventListener("click", () => {
    const html = normalizeHtml(htmlInput.value);
    if (!html) { setText(error, "Nejdrive vloz HTML."); return; }
    chapters.push(html);
    htmlInput.value = "";
    setText(error, "");
    updateChapterList();
  });

  btnGenerate.addEventListener("click", async () => {
    setText(error, ""); setText(status, "Vybiram cestu...");
    btnGenerate.disabled = true;
    try {
      if (chapters.length === 0) throw new Error("Nejdrive pridej alespon jednu kapitolu.");
      const out = await window.html2pdf.choosePdfPath();
      if (!out) { setText(status, "Zruseno."); return; }
      pdfPath.value = out;
      setText(status, "Generuji PDF z " + chapters.length + " kapitol...");
      await window.html2pdf.generatePdf({ html: chapters, pdfPath: out, options: { format: pageFormat.value, printBackground: !!printBackground.checked } });
      setText(status, "Hotovo: " + out);
      chapters.length = 0;
      updateChapterList();
    } catch (e) {
      setText(status, ""); setText(error, e && e.message ? e.message : String(e));
    } finally { btnGenerate.disabled = false; }
  });
}

main();