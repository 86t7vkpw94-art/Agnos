// Sohbete eklenen fotoğraf, video ve dosyalar telefonda hazırlanır: küçültme, videonun kapağı ve kareleri, belgenin yazısı.
import { shrink } from "./foto.js";
export const EN_BUYUK = 80e6, boyutSoz = n => n < 1e6 ? Math.max(1, Math.round(n / 1e3)) + " KB" : (n / 1e6).toLocaleString("tr", { maximumFractionDigits: 1 }) + " MB", sureSoz = s => `${s / 60 | 0}:${String(Math.round(s) % 60).padStart(2, "0")}`, uzanti = ad => (/\.([a-z0-9]{1,5})$/i.exec(ad || "")?.[1] || "").toLowerCase();
const TIP = { pdf: "application/pdf", mov: "video/quicktime", mp4: "video/mp4", m4v: "video/mp4", webm: "video/webm", mp3: "audio/mpeg", m4a: "audio/mp4", wav: "audio/wav", csv: "text/csv", txt: "text/plain", md: "text/markdown", json: "application/json" };
const YAZI = /^(txt|md|csv|tsv|json|js|mjs|ts|py|html?|css|xml|ya?ml|ini|log|srt|vtt|c|h|cpp|cs|java|kt|swift|go|rs|php|rb|sql|sh|bat|ps1)$/;
async function zip(f, istenen) { // docx, pptx ve xlsx birer zip'tir; yalnız gereken parçalar açılır
  const b = await f.arrayBuffer(), v = new DataView(b), D = new TextDecoder(), C = {}; let e = v.byteLength - 22; while (e > 0 && v.getUint32(e, true) !== 0x06054b50) e--; let p = v.getUint32(e + 16, true);
  for (let n = v.getUint16(e + 10, true); n-- && v.getUint32(p, true) === 0x02014b50;) { const y = v.getUint16(p + 10, true), bo = v.getUint32(p + 20, true), an = v.getUint16(p + 28, true), yer = v.getUint32(p + 42, true), ad = D.decode(new Uint8Array(b, p + 46, an)); if (istenen.test(ad)) { const bas = yer + 30 + v.getUint16(yer + 26, true) + v.getUint16(yer + 28, true), ham = new Blob([new Uint8Array(b, bas, bo)]); C[ad] = y === 8 ? await new Response(ham.stream().pipeThrough(new DecompressionStream("deflate-raw"))).text() : await ham.text(); } p += 46 + an + v.getUint16(p + 30, true) + v.getUint16(p + 32, true); }
  return C;
}
const sirali = C => Object.keys(C).sort((a, b) => a.localeCompare(b, "en", { numeric: true })), xml = t => new DOMParser().parseFromString(t, "application/xml"), duz = t => t.replace(/<\/w:tc>/g, "\t").replace(/<\/(w|a):p>/g, "\n").replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&").replace(/\n{3,}/g, "\n\n").trim();
async function yazisi(f, u) { try {
  if (YAZI.test(u) || /^text\//.test(f.type)) return (await f.slice(0, 96000).text()).slice(0, 24000);
  if (u === "docx") return duz(Object.values(await zip(f, /^word\/document\.xml$/)).join("")).slice(0, 24000);
  if (u === "pptx") { const C = await zip(f, /^ppt\/slides\/slide\d+\.xml$/); return sirali(C).map((k, i) => `${i + 1}. slayt\n${duz(C[k])}`).join("\n\n").slice(0, 24000); }
  if (u === "xlsx") { const C = await zip(f, /^xl\/(sharedStrings|worksheets\/sheet\d+)\.xml$/), O = C["xl/sharedStrings.xml"] ? [...xml(C["xl/sharedStrings.xml"]).getElementsByTagName("si")].map(x => [...x.getElementsByTagName("t")].map(t => t.textContent).join("")) : []; return sirali(C).filter(k => /sheet\d/.test(k)).map((k, i) => `${i + 1}. sayfa\n` + [...xml(C[k]).getElementsByTagName("row")].map(r => [...r.getElementsByTagName("c")].map(c => { const d = c.getElementsByTagName("v")[0]?.textContent ?? c.getElementsByTagName("t")[0]?.textContent ?? ""; return c.getAttribute("t") === "s" ? O[+d] ?? "" : d; }).join("\t")).join("\n")).join("\n\n").slice(0, 24000); }
} catch {} return ""; }
const bekle = (n, olay, ms) => new Promise((o, x) => { const t = setTimeout(() => x(Error("süre")), ms); n.addEventListener(olay, () => { clearTimeout(t); o(); }, { once: true }); n.addEventListener("error", () => { clearTimeout(t); x(Error("açılmadı")); }, { once: true }); });
async function videoBilgi(url) { // kapak ve sesi okunamayacak kadar büyükse diye altı kare
  const v = document.createElement("video"), r = { sure: 0, en: 0, boy: 0, poster: "", kareler: [] }; v.muted = v.playsInline = true; v.preload = "auto"; v.src = url; v.style.cssText = "position:fixed;left:0;top:0;width:2px;height:2px;opacity:.01;pointer-events:none"; document.body.append(v); v.load(); // iPhone, sayfada durmayan videonun karesini çizmez
  const al = (en, k) => { const o = Math.min(1, en / Math.max(v.videoWidth, v.videoHeight)), c = document.createElement("canvas"); c.width = Math.max(1, v.videoWidth * o | 0); c.height = Math.max(1, v.videoHeight * o | 0); c.getContext("2d").drawImage(v, 0, 0, c.width, c.height); return c.toDataURL("image/jpeg", k); };
  const kare = () => new Promise(o => { const t = setTimeout(o, 350); v.requestVideoFrameCallback?.(() => { clearTimeout(t); setTimeout(o, 30); }); });
  try { await bekle(v, "loadedmetadata", 8000); r.sure = isFinite(v.duration) ? v.duration : 0; r.en = v.videoWidth; r.boy = v.videoHeight; await v.play().then(() => kare()).catch(() => {}); v.pause(); /* iPhone ilk kareyi ancak oynatınca çizer */ for (let i = 0; i < 6; i++) { const s = bekle(v, "seeked", 4000); const cizildi = kare(); v.currentTime = i ? r.sure * i / 6 : Math.min(.3, r.sure / 2); await s; await cizildi; if (!i) r.poster = al(900, .8); r.kareler.push(al(512, .55)); } } catch {} v.removeAttribute("src"); v.load(); v.remove(); return r;
}
export async function ekHazirla(f) {
  const u = uzanti(f.name), mime = f.type || TIP[u] || "application/octet-stream";
  if (/^image\//.test(mime) && !/svg/.test(mime)) return { tur: "foto", url: (await shrink(f, { maxSide: 1600, maxChars: 780000 })).dataUrl };
  if (f.size > EN_BUYUK) throw Error(`${f.name} çok büyük, en çok 80 MB gönderilebilir`); if (!f.size) throw Error("Dosya boş");
  const url = URL.createObjectURL(f), d = { tur: /^video\//.test(mime) ? "video" : "dosya", file: f, url, ad: f.name || "Dosya", mime, boyut: f.size };
  return d.tur === "video" ? { ...d, ...await videoBilgi(url) } : { ...d, metin: await yazisi(f, u) };
}
