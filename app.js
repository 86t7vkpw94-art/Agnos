// AGNOS mobil kabuğu. Veri: veri.js (gizli depo, kullanıcının anahtarıyla). Burada anahtar ya da kişisel veri yok.
import { veriKur } from "./veri.js";
import { createModuleStore } from "./modules.js";
import { mountCharacter } from "./character/agnos-char.js";
import { shrink, split } from "./foto.js";
import { alisverisKur } from "./alisveris.js?v=24"; import { menuKur } from "./menu.js?v=24"; import { flortKur } from "./flort.js?v=24"; import { sohbetKur } from "./sohbet.js?v=24"; import { ekHazirla, boyutSoz, sureSoz, uzanti } from "./ekler.js?v=24";

const $ = i => document.getElementById(i);
const e = (tag, ayar = {}, ...ic) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(ayar)) k === "cls" ? n.className = v : k in n && k !== "list" ? n[k] = v : n.setAttribute(k, v);
  n.append(...ic.filter(x => x != null)); return n;
};
const depo = { al(k) { try { return localStorage.getItem("agnos." + k); } catch { return null; } }, koy(k, v) { try { v == null ? localStorage.removeItem("agnos." + k) : localStorage.setItem("agnos." + k, v); } catch {} } };
const json = (k, y) => { try { return JSON.parse(depo.al(k)) ?? y; } catch { return y; } };

/* ---------- simgeler ---------- */
const CIZIM = {
  core: '<path d="M12 2.8 20 7.4v9.2l-8 4.6-8-4.6V7.4z"/><circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v6M4 16.6l5.2-3M20 16.6l-5.2-3"/>',
  gorev: '<path d="M4 6.5 5.6 8 8.5 5M4 12.5 5.6 14 8.5 11M4 18.5 5.6 20 8.5 17M12 6.8h8M12 12.8h8M12 18.8h8"/>',
  beyin: '<rect x="7" y="7" width="10" height="10" rx="3"/><path d="M10 3.5V7M14 3.5V7M10 17v3.5M14 17v3.5M3.5 10H7M3.5 14H7M17 10h3.5M17 14h3.5"/><circle cx="12" cy="12" r="1.4"/>',
  lab: '<path d="M9.5 3h5M10.5 3v6L5 18.3A1.9 1.9 0 0 0 6.7 21h10.6a1.9 1.9 0 0 0 1.7-2.7L13.5 9V3M7.6 14.5h8.8"/>',
  ucak: '<path d="M21 3 10.5 13.5M21 3l-6.8 18-3.7-7.5L3 9.8z"/>', motor: '<path d="M13 2.5 5 13.5h6l-1 8 8-11h-6z"/>',
  foto: '<rect x="3.5" y="5" width="17" height="14" rx="3"/><circle cx="9" cy="10" r="1.7"/><path d="m4 17 4.8-4.4 3.4 3 3.3-3.6 4.7 4.6"/>', pil: '<rect x="3" y="8" width="15.5" height="8.5" rx="2.6"/><path d="M21 11v2.6M6.3 11v2.6M9.4 11v2.6M12.5 11v2.6"/>', nabiz: '<path d="M3 12.5h4l2.2-6 4 12 2.6-8.5 1.3 2.5H21"/>', kapa: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  arti: '<path d="M12 5v14M5 12h14"/>', ileri: '<path d="m9 5.5 6.5 6.5L9 18.5"/>', yukari: '<path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/>', asagi: '<path d="M12 5v14M5.5 12.5 12 19l6.5-6.5"/>',
  kamera: '<path d="M4 8.500A2 2 0 0 1 6 6.500h2l1.500-2.300h5L16 6.500h2a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><circle cx="12" cy="12.600" r="3.400"/>', dosya: '<path d="M13.500 3.500H7.500a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V8.500zM13.500 3.500v5h5"/>', oynat: '<path d="M8 5.500v13l11-6.500z" fill="currentColor"/>', yenis: '<path d="M12.500 5H7a2.500 2.500 0 0 0-2.500 2.500V17A2.500 2.500 0 0 0 7 19.500h9.500A2.500 2.500 0 0 0 19 17v-5.500M10 14l.6-2.800L18.200 3.600l2.200 2.200-7.600 7.600z"/>', menu: '<path d="M4 7h16M4 12h11M4 17h16"/>', ev: '<path d="M4 11.500 12 5l8 6.500V19a1 1 0 0 1-1 1h-4.500v-5h-5v5H5a1 1 0 0 1-1-1z"/>', nokta: '<path d="M12 5.500v.01M12 12v.01M12 18.500v.01" stroke-width="2.600"/>', igne: '<path d="M9 4h6l-1 6 3.500 3.500h-11L10 10zM12 13.500V20"/>', kalem: '<path d="M5 19l1-4L16.500 4.500l3 3L9 18z"/>',
  geri: '<path d="M14.500 5 7.500 12l7 7"/>', kisi: '<circle cx="12" cy="8.200" r="3.700"/><path d="M4.800 20c.6-4 3.400-6 7.200-6s6.600 2 7.200 6"/>', balon: '<path d="M4 6.500A2.500 2.500 0 0 1 6.500 4h11A2.500 2.500 0 0 1 20 6.500v7a2.500 2.500 0 0 1-2.500 2.500H11l-4.500 4v-4A2.500 2.500 0 0 1 4 13.500z"/>',
  alinti: '<path d="M10 6L4.500 11.500 10 17M5 11.500h8.500a6 6 0 0 1 6 6V19"/>', goz: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>', kopya: '<rect x="8.500" y="8.500" width="11.500" height="11.500" rx="2.800"/><path d="M15.500 8.500V6.300A2.300 2.300 0 0 0 13.200 4H6.300A2.300 2.300 0 0 0 4 6.300v6.900a2.300 2.300 0 0 0 2.300 2.300h2.200"/>', tamam: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', kalp: '<path d="M12 19.800S4 15 4 9.300A4.300 4.300 0 0 1 12 7.200a4.300 4.300 0 0 1 8 2.100c0 5.700-8 10.500-8 10.500z"/>', metin: '<path d="M9 4.500h6M9 19.500h6M12 4.500v15M4 8v8M20 8v8"/>', ses: '<path d="M4.500 9.500v5h3.200l4.300 3.700V5.800L7.700 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/>', paylas: '<path d="M12 15V4M8 7.500L12 3.500l4 4M6 11.500v7a1.500 1.500 0 0 0 1.500 1.500h9a1.500 1.500 0 0 0 1.500-1.500v-7"/>',
  sil: '<path d="M5 7h14M10 7V4.5h4V7M7 7l.8 12.5h8.4L17 7"/>', ayar: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>', sepet: '<path d="M4 9.500h16l-1.600 9a1.800 1.800 0 0 1-1.800 1.500H7.400a1.800 1.800 0 0 1-1.800-1.500zM8 9.500l3-6M16 9.500l-3-6M9.500 13v3.500M14.500 13v3.500"/>', bulut: '<path d="M7 18.5h10a4 4 0 0 0 .6-8A6 6 0 0 0 6.2 9.8 4.4 4.4 0 0 0 7 18.5z"/>',
};
const ciz = ad => { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("class", "ik"); s.setAttribute("aria-hidden", "true"); s.innerHTML = CIZIM[ad]; return s; };
// Markalar kendi renkleriyle; tek renkli olanlar maskeyle boyanır
const logo = ad => { const tek = ["openai", "github", "groq"].includes(ad), s = e("span", { cls: "logo " + (tek ? "tek" : "renk") }); s.style.setProperty("--l", `url("${new URL(`logolar/${ad}.svg`, location.href)}")`); if (ad === "groq") s.style.color = "#f55036"; return s; };
const AI = { // ad, simge, şekil, taraf
  claude: ["Claude", () => logo("claude"), "daire"], chatgpt: ["ChatGPT", () => logo("openai"), "daire"], jetpost: ["Jetpost", () => ciz("ucak"), "kare"], github: ["GitHub", () => logo("github"), "kare"], obsidian: ["Obsidian", () => logo("obsidian"), "kare"],
  deepseek: ["DeepSeek", () => logo("deepseek"), "daire"],
  fable: ["Fable", () => ciz("motor"), "kare"], groq: ["Groq", () => logo("groq"), "daire"], gemini: ["Gemini", () => logo("gemini"), "daire"], cloudflare: ["Cloudflare", () => logo("cloudflare"), "daire"], puter: ["Puter", () => ciz("bulut"), "daire"],
};
// Üç rol: ana (kullanıcının kendi hesabı), yardimci (ücretsiz), gecis (işi taşıyan köprü)
const ROL = { claude: "ana", chatgpt: "ana", groq: "yardimci", gemini: "yardimci", cloudflare: "yardimci", deepseek: "yardimci", puter: "yardimci", fable: "gecis", jetpost: "gecis", github: "gecis", obsidian: "gecis" };
const ROLSOZ = { ana: "Ana yapay zekâ, kendi hesabın", yardimci: "Ücretsiz yardımcı", gecis: "Geçiş" };
const NE = { claude: "Planlar, kodlar ve son kontrolü yapar.", chatgpt: "Tasarlar, çizer ve Claude ile birlikte çalışır.", groq: "Kısa işleri çok hızlı yapar.", gemini: "Yazı ve kontrol işlerine bakar.", cloudflare: "Diğerlerinin hakkı dolunca devreye girer.", deepseek: "Kod ve dosya işlerinin çoğunu yapar.", puter: "Kredisi korunsun diye kapalı.", fable: "Gelen işi uygun ücretsiz yardımcıya dağıtır.", jetpost: "Claude ile ChatGPT burada yazışır.", github: "İşlerin ve dosyaların durduğu yer.", obsidian: "Notların durduğu yer." };
const YARDIMCI = ["groq", "gemini", "deepseek", "cloudflare", "puter"], GECIS = ["fable", "github", "jetpost", "obsidian"], ANA = ["claude", "chatgpt"];
const RENK = { iyi: "iyi", zor: "zor", bozuk: "bozuk" };
const SOZ = { iyi: "Çalışıyor", zor: "Zorlanıyor", bozuk: "Çalışmıyor", kapali: "Bilerek kapatıldı", bilinmiyor: "Ölçülmüyor" };
const model = m => (m || "").split(/[/:]/).pop().replace(/-(ana|son|yedek)$/, "");
const modelSimge = m => { const t = (m || "").toLowerCase(); for (const k of ["deepseek", "groq", "gemini", "cloudflare", "claude"]) if (t.includes(k)) return logo(k); if (/gpt|openai/.test(t)) return logo("openai"); if (t.includes("puter")) return ciz("bulut"); return ciz("motor"); };

const ray = $("ekranlar"), rulet = $("rulet");
/* ---------- durum ---------- */
let anahtar = depo.al("anahtar") || "", veri = anahtar ? json("durum", null) : null, hata = null, yukleniyor = false;
let gonderilen = json("gonderilen", []);
const api = veriKur({ anahtar: () => anahtar });
const moduller = createModuleStore({ getItem: k => depo.al(k), setItem: (k, v) => localStorage.setItem("agnos." + k, v) }, {
  lab: ["Sistem", "Ders", "Ekstra"].map((title, order) => ({ id: ["room-system", "room-study", "room-extra"][order], title, order, core: true, deletable: false })), command: [] });
const dugum = id => veri?.dugumler?.find(d => d.id === id) || { id, saglik: "bilinmiyor", neden: "" };
const tarih = t => { const d = (Date.now() - new Date(t)) / 6e4; return !isFinite(d) ? "" : d < 1 ? "şimdi" : d < 60 ? `${d | 0} dk` : d < 1440 ? `${d / 60 | 0} sa` : `${d / 1440 | 0} g`; };
let bz; const bildir = m => { $("bildirim").textContent = m; $("bildirim").className = "ac"; clearTimeout(bz); bz = setTimeout(() => $("bildirim").className = "", 3600); };

async function yenile(sessiz) {
  if (!anahtar || yukleniyor) return;
  yukleniyor = true;
  try { const d = await api.durum(); if (!Array.isArray(d?.dugumler)) throw new Error("Durum dosyası okunamadı"); veri = d; hata = null; depo.koy("durum", JSON.stringify(d)); }
  catch (x) { hata = x.message; if (!sessiz) bildir(hata); if (x.tur === "anahtar" || x.tur === "yetki") { if (!sayfa.open) baglan(hata); } }
  yukleniyor = false; hepsi();
}

/* ---------- alttan açılan sayfa ---------- */
const sayfa = $("sayfa");
function ac(...ic) { if (Math.abs(P - Math.round(P)) > .02) don(Math.round(P)); $("sayfaIc").replaceChildren(...ic.filter(x => x != null)); if (!sayfa.open) { sayfa.showModal(); $("sayfaIc").tabIndex = -1; $("sayfaIc").focus({ preventScroll: true }); } duzen(); sayfa.scrollTop = 0; setTimeout(cekNobet, 900); }
const kapat = () => sayfa.close();
sayfa.addEventListener("click", x => { if (x.target === sayfa) kapat(); });
{ let y0 = null; const t = sayfa; t.addEventListener("touchstart", x => y0 = t.scrollTop <= 0 ? x.touches[0].clientY : null, { passive: true });
  t.addEventListener("touchmove", x => { if (y0 !== null) t.style.transform = `translateY(${Math.max(0, x.touches[0].clientY - y0)}px)`; }, { passive: true });
  t.addEventListener("touchend", x => { const d = y0 === null ? 0 : x.changedTouches[0].clientY - y0; t.style.transform = ""; y0 = null; if (d > 90) kapat(); }); }
const baslik = (simge, ad, alt, sinif = "") => e("div", { cls: "bas " + sinif }, simge, e("div", {}, e("h2", { textContent: ad }), alt ? e("small", { textContent: alt }) : null));
const link = (yazi, url, ikinci) => e("a", { cls: "dugme" + (ikinci ? " ikinci" : ""), href: url, ...(new URL(url, location.href).origin === location.origin ? {} : { target: "_blank", rel: "noopener" }), textContent: yazi });

function baglan(mesaj) {
  const g = e("input", { id: "anahtar", type: "password", autocomplete: "off", required: true, placeholder: "github_pat_…" });
  const f = e("form", {}, baslik(logo("github"), "GitHub'a bağlan", "Bir kere girilir, sadece bu telefonda durur"), mesaj ? e("p", { cls: "soluk", textContent: mesaj }) : null,
    e("label", { htmlFor: "anahtar", textContent: "Erişim anahtarı" }), g, e("button", { cls: "dugme", textContent: "Bağlan" }),
    link("Anahtar oluştur", "https://github.com/settings/personal-access-tokens/new?name=agnos&description=AGNOS&expires_in=365&contents=read&issues=write", true),
    e("p", { cls: "soluk", textContent: "İzinler hazır gelir. Only select repositories deyip aliabi-beyin deposunu seç, gerisine dokunma." }),
    anahtar ? e("button", { type: "button", cls: "dugme ikinci", textContent: "Aynı anahtarla tekrar dene", onclick() { kapat(); yenile(); } }) : null,
    anahtar ? link("Anahtarın izinlerini düzelt", "https://github.com/settings/personal-access-tokens", true) : null,
    anahtar ? e("button", { type: "button", cls: "dugme ikinci", textContent: "Anahtarı sil", onclick() { anahtar = ""; veri = null; hata = null; gonderilen = []; ["anahtar", "durum", "gonderilen"].forEach(k => depo.koy(k, null)); kapat(); hepsi(); } }) : null);
  f.onsubmit = x => { x.preventDefault(); anahtar = g.value.replace(/\s/g, ""); if (!anahtar) return; hata = null; depo.koy("anahtar", anahtar); kapat(); hepsi(); yenile(); };
  ac(f);
}

/* ---------- ana ekran: 3D çekirdek ---------- */
let sonlar = json("sonlar", []), cek = null, cekHazir = false, atolye = null;
const ISCI = ["fable", "groq", "gemini", "deepseek", "cloudflare"];
const model2id = m => { const t = (m || "").toLowerCase(); return ["deepseek", "groq", "gemini", "cloudflare", "puter"].find(k => t.includes(k)) || (/gemma/.test(t) ? "gemini" : null); };
const DOSYA = { claude: "claude", chatgpt: "openai", github: "github", obsidian: "obsidian", groq: "groq", gemini: "gemini", cloudflare: "cloudflare", deepseek: "deepseek" };
async function logoResim(id) {
  let t = DOSYA[id] ? await (await fetch(`logolar/${DOSYA[id]}.svg`)).text() : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#e8f6ff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${CIZIM[id === "jetpost" ? "ucak" : id === "fable" ? "motor" : "bulut"]}</svg>`;
  t = t.replace(/<svg[^>]*>/, m => m.replace(/ (width|height|style)="[^"]*"/g, "").replace("<svg", '<svg width="164" height="164" style="color:#fff"'));
  return new Promise((o, x) => { const i = new Image(), u = URL.createObjectURL(new Blob([t], { type: "image/svg+xml" })); i.onload = () => { o(i); setTimeout(() => URL.revokeObjectURL(u), 500); }; i.onerror = x; i.src = u; });
}
async function cekirdekAc() {
  try { const m = await import("./cekirdek.js?v=24"); atolyeAc(m); cek = m.cekirdekKur($("cekirdek"), { yardimci: YARDIMCI, gecis: GECIS, ana: ANA, logo: logoResim }); cekBoy(); anaEkran(); cekHazir = true; cek.uyandir(); cekNobet(); }
  catch (x) { console.warn(x); $("home").classList.add("duz"); anaEkran(); }
  $("cekirdek").classList.add("hazir");
}
const px = v => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(v)) || 0;
function cekBoy() { if (!cek || document.body.classList.contains("yaziyor")) return; const h = $("home"), yaz = document.body.classList.contains("yaziyor"); cek.boyut(h.clientWidth, h.clientHeight, $("olcu").offsetHeight + (yaz ? 0 : 50), yaz ? document.querySelector("footer").offsetHeight : 66 + $("rulet").offsetHeight + $("olcu2").offsetHeight); yerlestir(); cekUyan(); }
function atolyeAc(m) {
  try { atolye = m.iscilerKur($("atolye"), { kimler: ISCI, logo: logoResim }); } catch { return $("atolyeKutu").remove(); }
  new ResizeObserver(() => { const k = $("atolyeKutu"); atolye.boyut(k.clientWidth, k.clientHeight); $("atolyeDokun").replaceChildren(...atolye.yerler().map(([id, x, y]) => { const b = e("button", { type: "button", "aria-label": AI[id][0], onclick: () => dugumAc(id) }); b.style.cssText = `left:${x}px;top:${y}px`; return b; })); }).observe($("atolyeKutu")); atolyeCiz();
}
// Telefondan verilen iş önce Groq'a, fotoğraf Gemini'ye gider; başkası bitirirse kutuyu o kaldırır
function atolyeCiz() {
  if (!atolye) return; const suren = gonderilen.filter(g => !g.bitti), d = {}; for (const id of ISCI) d[id] = (veri?.kullanim?.find(k => k.id === id)?.today || 0) > 0 || (id === "fable" && dugum(id).saglik === "iyi") ? "bekle" : "uyu";
  if (suren.length) { d.fable = "isle"; for (const g of suren) d[g.foto ? "gemini" : "groq"] = "isle"; } atolye.ayarla(d);
}
const atolyeNobet = () => atolye?.ac(!document.hidden && sayfaNo === 1 && !sayfa.open && $("tasks").scrollTop < 260);
$("tasks").addEventListener("scroll", () => atolyeNobet(), { passive: true });
const cekNobet = () => { atolyeNobet(); dukkan?.ac(!document.hidden && sayfaNo === 5 && !sayfa.open); cekAc(); }, cekAc = () => cek?.ac(!document.hidden && sayfaNo === 0 && !sayfa.open && (!masa.acikMi() || !!canli?.yazan || performance.now() < cekSon)); let cekSon = 0, cekT; const cekUyan = () => { cekSon = performance.now() + 900; clearTimeout(cekT); cekT = setTimeout(cekAc, 950); cekAc(); }; // sohbette masa çalışırken döner, okurken durur
function yerlestir() { const y = cek.yerler(); $("dugumler").childNodes.forEach(b => { const p = y[b.dataset.id]; if (p) b.style.cssText = `left:${p[0]}px;top:${p[1]}px;width:${p[2] * 2}px;height:${p[2] * 2}px`; b.hidden = !p; }); }
function anaEkran() {
  const kutu = $("dugumler"), duz = !cek;
  kutu.replaceChildren(...["kure", ...ANA, ...YARDIMCI, ...GECIS].map(id => { const kure = id === "kure", d = dugum(id); const b = e("button", { type: "button", cls: "dokunma " + (kure ? "kure" : RENK[d.saglik] || "yok"), "aria-label": kure ? "Sistem sayfasını aç" : `${AI[id][0]}, ${ROLSOZ[ROL[id]]}: ${SOZ[d.saglik]}`, onclick: () => kure ? git(4) : dugumAc(id) }, duz && !kure ? AI[id][1]() : null); b.dataset.id = id; return b; }));
  const calisan = gonderilen.some(g => !g.bitti) ? ["fable"] : [], durum = {}; [...YARDIMCI, ...GECIS].forEach(id => durum[id] = RENK[dugum(id).saglik] || "yok");
  // Kürenin içinde: bugün gerçekten iş yapan yardımcılar ve çalışan köprüler
  const bugun = (veri?.kullanim || []).filter(k => k.today > 0).map(k => k.id), ici = [...new Set([...bugun, ...GECIS.filter(i => durum[i] !== "yok"), ...(veri?.notlar?.length ? ["obsidian"] : []), ...ANA])].slice(0, 7);
  if (cek) { cek.ayarla(durum, calisan, veri ? ici : []); yerlestir(); }
  const sorun = (veri?.dugumler || []).filter(d => d.saglik === "bozuk"), dg = saat => saat < 5 ? "İyi geceler" : saat < 11 ? "Günaydın" : saat < 18 ? "İyi günler" : "İyi akşamlar";
  const [a, git1] = !anahtar ? ["Bağlan", () => baglan()] : hata && /anahtar/i.test(hata) ? [hata, () => baglan(hata)] : hata && !veri ? [hata, () => yenile()] : sorun.length ? [sorun.map(d => AI[d.id][0]).join(", ") + " çalışmıyor", () => git(4)] : ["", null];
  $("karsila").replaceChildren(e("h2", { textContent: dg(new Date().getHours()) + (anahtar ? " Ali" : "") }), a ? e("button", { type: "button", cls: "kDurum", onclick: git1 }, e("i"), a) : e("p", { textContent: "Masa hazır, yaz ya da fotoğraf at." }),
    sonlar.length ? e("div", { cls: "kSon" }, ...sonlar.slice(0, 3).map(x => e("button", { type: "button", onclick: () => masa.sec(x.id) }, e("span", { textContent: x.baslik }), e("time", { textContent: x.yazan ? "yazıyor" : tarih(x.t) })))) : "");
}
function dugumAc(id) {
  if (cekHazir) cek.yokla(id);
  const d = dugum(id), ic = [baslik(AI[id][1](), AI[id][0], ROLSOZ[ROL[id]]), e("p", { textContent: NE[id] })];
  const acik = ["bozuk", "zor"].includes(d.saglik) ? d.neden || SOZ[d.saglik] : "";
  if (acik) ic.push(e("p", { cls: "metin", textContent: acik[0].toUpperCase() + acik.slice(1) }));
  if (d.modeller?.length) ic.push(e("p", { cls: "soluk", textContent: "Açık modeller" }), e("p", { cls: "metin", textContent: d.modeller.map(model).join("\n") }));
  if (id === "obsidian") ic.push(...(veri?.notlar || []).map(n => e("a", { cls: "satir", href: `obsidian://open?vault=Aliabi&file=${encodeURIComponent(n.yol)}` }, e("div", {}, e("strong", { textContent: n.ad }), e("small", { textContent: n.klasor })), e("time", { textContent: tarih(n.zaman) }))));
  if (d.kredi != null) ic.push(e("p", { cls: "metin", textContent: `Kalan kredi: ${d.kredi}` }));
  const l = { claude: "https://claude.ai", chatgpt: "https://chatgpt.com", jetpost: "https://www.jetpost.com", github: "https://github.com/86t7vkpw94-art/aliabi-beyin", obsidian: "obsidian://open?vault=Aliabi" }[id];
  if (l) ic.push(link(`${AI[id][0]} aç`, l));
  if (id === "github") ic.push(e("button", { type: "button", cls: "dugme ikinci", textContent: "Anahtarı değiştir", onclick: () => baglan() }));
  ac(...ic);
}

/* ---------- görevler ---------- */
const bosluk = m => e("div", { cls: "bos" }, e("img", { src: "character/start.webp", alt: "" }), m, !anahtar || hata ? e("button", { cls: "dugme dar", textContent: anahtar ? "Anahtarı düzelt" : "Bağlan", onclick: () => baglan(hata) }) : null);
const iskelet = () => Array.from({ length: 6 }, () => e("div", { cls: "isk" }));
function satir(simge, renk, ad, alt, sag, tik) { return e("button", { type: "button", cls: "satir", onclick: tik }, e("span", { cls: "rozet " + renk }, simge, renk ? e("b") : null), e("div", {}, e("strong", { textContent: ad }), e("small", { textContent: alt })), sag ? e("time", { textContent: sag }) : null); }
function gorevEkrani() {
  const k = $("gorevler"); if (!veri) return k.replaceChildren(...(anahtar && !hata ? iskelet() : [bosluk(hata || "Görevleri görmek için bağlan.")]));
  const ic = [];
  if (gonderilen.length) ic.push(e("div", { cls: "grup", textContent: "Senin verdiklerin" }), ...gonderilen.map(g => satir(g.cevap ? modelSimge(g.model) : ciz("ucak"), g.bitti ? "iyi" : "zor", g.baslik, g.bitti ? (g.cevap || "Kapandı").replace(/\s+/g, " ") : "Yardımcılar çalışıyor", tarih(g.zaman), () => gonderilenAc(g))));
  let grup = null;
  for (const g of veri.gorevler || []) { if (g.proje !== grup) ic.push(e("div", { cls: "grup", textContent: grup = g.proje }));
    const bitti = /tamam|hazır/i.test(g.durum); ic.push(satir(modelSimge(g.model), bitti ? "iyi" : /hata|başarısız/i.test(g.durum) ? "bozuk" : "zor", g.baslik, g.durum[0].toUpperCase() + g.durum.slice(1), g.id, () => gorevAc(g))); }
  k.replaceChildren(...(ic.length ? ic : [bosluk("Henüz görev yok.")]));
}
async function gorevAc(g) {
  const m = e("p", { cls: "metin", textContent: "Cevap getiriliyor…" });
  ac(baslik(modelSimge(g.model), g.baslik, `${g.id}, ${g.durum}`), m, g.model && g.model !== "-" ? e("p", { cls: "soluk", textContent: `Yapan: ${model(g.model)}, ücretsiz yardımcı` }) : null);
  try { m.textContent = (await api.cevapOku(g)) || "Bu görevin cevabı henüz yok."; } catch (x) { m.textContent = x.message; }
}
function gonderilenAc(g) { ac(baslik(g.cevap ? modelSimge(g.model) : ciz("ucak"), g.baslik, g.bitti ? "Tamamlandı" : "Yardımcılar çalışıyor"), e("p", { cls: "metin", textContent: g.cevap || "Cevap gelince burada görünecek. Uygulamayı kapatabilirsin, iş durmaz." }), g.model ? e("p", { cls: "soluk", textContent: `Yapan: ${model(g.model)}, ücretsiz yardımcı` }) : null, g.url ? link("GitHub'da gör", g.url, true) : null); }

/* ---------- GitHub ---------- */
const KOSU = { "AGNOS canlı veri": "Durum bilgisi yenilendi", "Motor (Fable)": "Fable çalıştı", "Yardımcı (ücretsiz modeller)": "Yardımcılar çalıştı", "Telefondan görev (issue -> kart)": "Telefondan görev alındı", "Motor (Fable) canlı test": "Fable testi" };
const kosuRenk = d => d === "success" ? "iyi" : /failure|timed_out/.test(d) ? "bozuk" : /progress|queued/.test(d) ? "zor" : "yok";
const kosuSoz = d => ({ success: "Başarılı", failure: "Hata verdi", timed_out: "Zaman aşımı", cancelled: "Yenisi geldiği için iptal", in_progress: "Şu an çalışıyor", queued: "Sırada" })[d] || d;
function githubEkrani() {
  const k = $("kosular"); if (!veri) return k.replaceChildren(...(anahtar && !hata ? iskelet() : [bosluk(hata || "Çalışmaları görmek için bağlan.")]));
  const r = veri.kosular || []; if (!r.length) return k.replaceChildren(bosluk("Çalışma kaydı yok."));
  const git = x => window.open(x.url, "_blank", "noopener"), kotu = r.filter(x => kosuRenk(x.durum) === "bozuk").length;
  k.replaceChildren(e("div", { cls: "cubuklar" }, ...[...r].reverse().map(x => e("button", { type: "button", cls: kosuRenk(x.durum), "aria-label": `${KOSU[x.ad] || x.ad}: ${kosuSoz(x.durum)}`, onclick: () => git(x) }))),
    e("p", { cls: "ipucu", textContent: `Son ${r.length} çalışma` + (kotu ? `, ${kotu} tanesi hata verdi` : ", hata yok") }), ...r.reduce((a, x) => { const o = a.at(-1); o && o.ad === x.ad && o.durum === x.durum ? o.kez++ : a.push({ ...x, kez: 1 }); return a; }, []).map(x => satir(ciz(/Fable/.test(x.ad) ? "motor" : /Yardımcı/.test(x.ad) ? "beyin" : /Telefon/.test(x.ad) ? "ucak" : "core"), kosuRenk(x.durum), KOSU[x.ad] || x.ad, kosuSoz(x.durum) + (x.kez > 1 ? `, art arda ${x.kez} kez` : ""), tarih(x.zaman), () => git(x))));
}

/* ---------- kullanım ---------- */
const kalanSure = t => { const d = Math.max(0, (new Date(t) - Date.now()) / 6e4) | 0; return d >= 60 ? `${d / 60 | 0} sa ${d % 60} dk` : `${d} dk`; };
function kullanimEkrani() {
  const k = $("hucreler"); if (!veri) return k.replaceChildren(...(anahtar && !hata ? iskelet() : [bosluk(hata || "Kullanımı görmek için bağlan.")]));
  const L = veri.kullanim || [], top = L.reduce((t, x) => t + (x.week?.at(-1) || 0), 0), gun = Array.from({ length: 7 }, (_, i) => new Date(Date.now() - (6 - i) * 864e5).toLocaleDateString("tr", { weekday: "narrow" }));
  const haftalik = gun.map((_, i) => L.reduce((t, x) => t + (x.week?.[i] || 0), 0)), en = Math.max(1, ...haftalik);
  const ana = ANA.map(id => e("a", { cls: "anahucre", href: id === "claude" ? "https://claude.ai/settings/usage" : "https://chatgpt.com", target: "_blank", rel: "noopener" }, AI[id][1](), e("div", {}, e("strong", { textContent: AI[id][0] }), e("small", { textContent: "Hakkına kendi sayfasında bak" })), ciz("ileri")));
  const hucre = x => { const kapali = dugum(x.id).saglik === "kapali", kalan = x.limit ? Math.max(0, 1 - x.today / x.limit) : null, az = kalan != null && kalan < .2;
    const pil = e("div", { cls: "pil" + (kapali ? " kapali" : az ? " az" : "") }, ...Array.from({ length: 20 }, (_, i) => e("i", { cls: kalan == null || kapali ? "" : i < Math.ceil(kalan * 20) ? "dolu" : "" })));
    return e("button", { type: "button", cls: "hucre", onclick: () => dugumAc(x.id) }, e("div", { cls: "ust" }, AI[x.id][1](), e("strong", { textContent: AI[x.id][0] }), e("b", { textContent: kapali ? "Kapalı" : `${x.today} iş` })), kalan == null || kapali ? null : pil,
      e("small", { textContent: kapali ? `Kalan kredi ${dugum("puter").kredi ?? "bilinmiyor"}, bilerek kullanılmıyor` : x.limit ? `Yaklaşık ${x.limit - x.today} iş hakkı kaldı, ${kalanSure(x.reset)} sonra yenilenir` : "Sınırı açıklanmıyor, yapılan iş sayılıyor" })); };
  k.replaceChildren(e("div", { cls: "hafta" }, e("div", {}, e("strong", { textContent: top }), e("small", { textContent: "iş bugün ücretsiz yapıldı" })), e("div", { cls: "sutun" }, ...haftalik.map((v, i) => { const s = e("i", { "aria-label": `${v} iş` }, e("u"), e("em", { textContent: gun[i] })); s.firstChild.style.height = Math.max(4, v / en * 100) + "%"; if (i === 6) s.className = "bugun"; return s; }))),
    e("div", { cls: "grup", textContent: "Ana yapay zekâlar" }), ...ana, e("div", { cls: "grup", textContent: "Ücretsiz yardımcılar" }), ...L.map(hucre));
}

/* ---------- sistem sağlığı: devre kartı ---------- */
const KART = { claude: [27, 13], chatgpt: [73, 13], groq: [11, 33], gemini: [11, 51], deepseek: [11, 69], cloudflare: [11, 87], puter: [50, 90], fable: [89, 33], github: [89, 51], jetpost: [89, 69], obsidian: [89, 87] };
let kontrolde = false, kartAnim = 0, yanan = new Map();
function sistemEkrani() {
  const k = $("kartlar"), D = veri?.dugumler || [], sorun = D.filter(d => ["zor", "bozuk"].includes(d.saglik)), sag = D.filter(d => d.saglik === "iyi").length;
  $("sagBaslik").textContent = !veri ? "Bağlı değil" : sorun.length ? `${sorun.length} yerde sorun var` : "Hepsi sağlam"; $("sagAlt").textContent = !veri ? "Bağlanınca ölçülür" : `${sag} parça ölçüldü, ${tarih(veri.guncel)}${tarih(veri.guncel) === "şimdi" ? "" : " önce"}`;
  $("sagIsik").className = !veri ? "yok" : sorun.some(d => d.saglik === "bozuk") ? "bozuk" : sorun.length ? "zor" : "iyi";
  k.replaceChildren(e("div", { cls: "yonga ortaY" }, ciz("core")), ...Object.entries(KART).map(([id, [x, y]]) => { const d = dugum(id), r = RENK[d.saglik] || "yok", b = e("button", { type: "button", cls: `yonga ${r} ${ROL[id]}`, "aria-label": `${AI[id][0]}: ${SOZ[d.saglik]}`, onclick: () => dugumAc(id) }, AI[id][1](), e("b"), d.ms ? e("small", { textContent: d.ms + " ms" }) : null); b.style.left = x + "%"; b.style.top = y + "%"; b.dataset.id = id; return b; }));
  $("uyarilar").replaceChildren(...sorun.map(d => satir(AI[d.id][1](), RENK[d.saglik], AI[d.id][0], d.neden ? d.neden[0].toLocaleUpperCase("tr") + d.neden.slice(1) : SOZ[d.saglik], "", () => dugumAc(d.id))));
  yollar();
}
let yolList = [];
function yollar() { // bakır yollar bir kez çizilir; akım ayrı katmanda oynar
  const c = $("yolZemin"), w = $("devreKart").clientWidth, h = $("devreKart").clientHeight, q = Math.min(devicePixelRatio || 1, 2); if (!w) return;
  for (const x of [c, $("yolAkim")]) { x.width = w * q; x.height = h * q; } const g = c.getContext("2d"); g.scale(q, q); let t = 11; const rn = () => (t = t * 16807 % 2147483647) / 2147483647;
  const cx = w / 2, cy = h * .51; yolList = [];
  g.strokeStyle = "#17323a"; g.lineWidth = 1.1; for (let i = 0; i < 46; i++) { let x = rn() * w, y = rn() * h; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 3; j++) { const u = 14 + rn() * 46, a = [0, 45, 90, 135, 180, 225, 270, 315][rn() * 8 | 0] * Math.PI / 180; x += Math.cos(a) * u; y += Math.sin(a) * u; g.lineTo(x, y); } g.stroke(); g.beginPath(); g.arc(x, y, 2.3, 0, 7); g.stroke(); }
  for (const [id, [px1, py]] of Object.entries(KART)) { const x0 = w * px1 / 100, y0 = h * py / 100, r = RENK[dugum(id).saglik] || "yok", kapali = r === "yok"; const dikey = Math.abs(px1 - 50) < 30;
    for (let j = -1; j <= 1; j++) { const o = j * 5, P = []; if (dikey) { const s = Math.sign(cy - y0), ex = cx + (px1 - 50) * .6 + o, ey = cy - s * 40, m = Math.abs(ex - (x0 + o)); P.push([x0 + o, y0 + s * 20], [x0 + o, ey - s * (m + 6)], [ex, ey - s * 6], [ex, ey]); } else { const s = Math.sign(cx - x0), ey = cy + (py - 60) * .95 + o, ex = cx - s * 40, m = Math.min(Math.abs(ey - (y0 + o)), Math.abs(ex - x0) - 46); P.push([x0 + s * 20, y0 + o], [x0 + s * (34 + (1 - Math.abs(py - 60) / 27) * 8), y0 + o]); const a = P[1][0]; P.push([a + s * m * .55, ey]); P.push([ex, ey]); }
      g.lineJoin = "round"; g.strokeStyle = "#000a"; g.lineWidth = 4; const ciz2 = () => { g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }; ciz2(); g.strokeStyle = r === "bozuk" ? "#7a2f2b" : kapali ? "#3b4a50" : "#a5763f"; g.lineWidth = 2; ciz2(); g.strokeStyle = "#ffffff1c"; g.lineWidth = .7; ciz2();
      let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); yolList.push({ id, P, L, r, j, f: rn() }); }
    }
  if (!kartAnim) kartAnim = requestAnimationFrame(akim);
}
function akim(n) {
  kartAnim = 0; const c = $("yolAkim"), g = c.getContext("2d"), q = Math.min(devicePixelRatio || 1, 2); g.setTransform(q, 0, 0, q, 0, 0); g.clearRect(0, 0, c.width, c.height); g.lineCap = "round"; g.lineJoin = "round"; g.globalCompositeOperation = "lighter";
  const RK = { iyi: "111,227,255", zor: "255,176,58", bozuk: "255,74,61" };
  for (const y of yolList) { const s = yanan.get(y.id), guc = s ? 1 : y.r === "iyi" ? .75 : y.r === "zor" ? .8 : 0; if (!guc && y.r !== "bozuk") continue; if (y.r === "bozuk" && !s && Math.sin(n / 90 + y.f * 9) < .2) continue; const u = 26 * (s ? 2 : 1), hiz = s ? .32 : y.r === "zor" ? .03 : .055, d = (n * hiz + y.f * y.L * 2) % (y.L + u + 60);
    for (const [kal, op] of [[7, .1], [4, .22], [1.7, .95]]) { g.strokeStyle = `rgba(${RK[y.r] || RK.iyi},${op * (guc || .7)})`; g.lineWidth = kal; g.setLineDash([u, y.L + 200]); g.lineDashOffset = u - d; g.beginPath(); y.P.forEach(([x, z], i) => i ? g.lineTo(x, z) : g.moveTo(x, z)); g.stroke(); } }
  if (!document.hidden && sayfaNo === 4 && !matchMedia("(prefers-reduced-motion:reduce)").matches) kartAnim = requestAnimationFrame(akim);
}
async function kontrol() {
  if (kontrolde) return; if (!anahtar) return baglan(); kontrolde = true; const b = $("kontrolEt"), eski = veri?.guncel, son = Date.now() + 120000; b.disabled = true; b.textContent = "Kontrol ediliyor"; $("devreKart").classList.add("tara");
  let i = 0; const ids = Object.keys(KART), tur = setInterval(() => { yanan.clear(); yanan.set(ids[i++ % ids.length], 1); }, 420);
  try { await api.kontrolIste(); while (Date.now() < son) { await new Promise(r => setTimeout(r, 6000)); const d = await api.durum(); if (d.guncel !== eski) { veri = d; hata = null; depo.koy("durum", JSON.stringify(d)); break; } } bildir(veri?.guncel === eski ? "Kontrol uzun sürdü, sonuç gelince burada yenilenir" : (veri.dugumler.some(d => d.saglik === "bozuk") ? "Kontrol bitti, sorun var" : "Kontrol bitti, hepsi cevap verdi")); }
  catch (x) { bildir(x.message); }
  clearInterval(tur); yanan.clear(); $("devreKart").classList.remove("tara"); kontrolde = false; b.disabled = false; b.textContent = "Kontrol et"; hepsi();
}

/* ---------- AGNOS figürü: yalnız laboratuvarların içinde ---------- */
const figurler = [], agnos = { setState: h => figurler.forEach(f => f.setState(h)) };
let gecici = null;
function hal(h, sure) { gecici = h; agnos.setState(h); clearTimeout(hal.t); hal.t = setTimeout(() => { gecici = null; halAyarla(); }, sure); }
function halAyarla() { if (!gecici) agnos.setState(document.activeElement === $("mesaj") ? "listen" : gonderilen.some(g => !g.bitti) ? "think" : "idle"); }
$("mesaj").addEventListener("focus", halAyarla); $("mesaj").addEventListener("blur", () => setTimeout(halAyarla, 60));

/* ---------- laboratuvar ---------- */
const SAHNE = { "room-system": "system", "room-study": "study", "room-extra": "extra" };
let oda = 0;
const odalar = () => moduller.list("lab");
/* Oda her açılışta parçalardan kurulur: boş masa + işe göre seçilen eşyalar + kâğıtlardaki çizimler.
   Seçim işin sözlerine ve güne bakar; yapay zekâ kullanmaz, hak harcamaz. */
let cizimler = null; fetch("lab/cizimler.json").then(x => x.json()).then(x => { cizimler = x; labEkrani(); }).catch(() => {});
const ESYA = { // genişlik (% resim), en/boy, yatık mı, sözler
  projector: [14, 2.73], "crt-tv": [16, 1.03], castle: [18, 1.15], "tape-recorder": [12, 1.19], webcam: [8.5, .77], "hand-glove": [9, .67, 1, "el hareket eldiven"], "circuit-board": [12, 1.4, 1, "devre sistem çip motor agnos kod"], "core-sphere-model": [9.5, .74, 0, "küre çekirdek agnos mobil arayüz"],
  prism: [11, 1.16, 0, "ışık optik prizma kırılma fizik"], pulley: [10, .68, 0, "kuvvet makara iş enerji fizik vektör tork"], "open-book": [16, 1.58, 0, "ders konu kitap tyt ayt"], flask: [7.5, .66, 0, "kimya çözelti asit mol gaz"], globe: [9.5, .72, 0, "coğrafya harita dünya"], calculator: [7, .56, 1, "matematik türev integral hesap fonksiyon"],
  polaroids: [12, 1.11, 1, "fotoğraf dosya delil büro"], dice: [7, 1.35, 0, "oyun savaş zar"], "game-controller": [11, 1.47, 0, "oyun"], phone: [6, .61, 1, "telefon uygulama mobil fotoğraf"], "film-camera": [10, 1.49, 0, "kamera sahne çekim"], "toy-car": [11, 1.58, 0, "araba audi egea escort"], notebook: [10, 1.09, 0, "not plan yazı"] };
const TUR = { holo: "projector", kamera: "webcam", dosya: "crt-tv", kale: "castle", defter: "tape-recorder", kitap: "open-book" };
const MASA = { system: { on: 55, arka: 52.4, sabit: ["projector"], dolgu: ["circuit-board", "hand-glove", "core-sphere-model", "phone", "notebook", "film-camera"] }, study: { on: 56.6, arka: 53, sabit: ["open-book"], dolgu: ["prism", "flask", "globe", "pulley", "calculator", "notebook"] }, extra: { on: 57.6, arka: 53.4, sabit: [], dolgu: ["dice", "toy-car", "film-camera", "polaroids", "game-controller", "notebook"] } };
const KAGIT = [[25.5, 32.5, 12.5], [39.5, 30.6, 10.5], [52.5, 32.8, 11.5], [39.8, 40.4, 9]], BEYAZ = { system: [[69, 32, 9.5], [79.5, 30.2, 8], [77.8, 39.6, 9]], study: [[69, 32, 9.5], [78.5, 30.2, 7.5], [76.6, 40, 9]], extra: [[70.5, 32, 9.5], [80.5, 30.5, 7.5], [77, 38.6, 7.5]] };
const TAKIM = { system: ["chip", "sphere-cables", "phone-ui", "hand", "flowchart", "gear", "sound-wave", "key"], study: ["forces", "lens", "graph", "cell", "atom", "sound-wave", "clock", "map"], extra: ["castle", "clue-web", "camera-angles", "eye", "map", "car", "key", "clock"] };
const EKSOZ = { "sphere-cables": ["agnos", "mobil"], "camera-angles": ["yarık", "sahne"], "clue-web": ["dosya", "büro", "dedektif"], castle: ["savaş"], graph: ["türev", "fonksiyon", "matematik", "integral"], forces: ["dinamik", "vektör", "tork"], atom: ["mol", "periyodik"], cell: ["mitoz", "dna", "canlı"], "phone-ui": ["uygulama"], lens: ["prizma", "ışık"], flowchart: ["test", "plan"] };
const zar = t => { let h = 7; for (const c of t) h = (h * 31 + c.charCodeAt(0)) >>> 0; return () => (h = (h * 1103515245 + 12345) >>> 0) / 4294967296; };
const sirala = (ids, sozler, puan, r) => { const m = sozler.join(" ").toLocaleLowerCase("tr"); return ids.map(k => [k, puan(k).filter(t => t.length > 2 && m.includes(t)).length * 3 + r()]).sort((a, b) => b[1] - a[1]).map(x => x[0]); };
function odaKur(kat, sh, isler, sozler, ekle) {
  const M = MASA[sh], r = zar(new Date().toDateString() + sh + sozler.length), kullan = new Set(), yer = {};
  if (cizimler) { const sira = sirala(TAKIM[sh], sozler, k => [...cizimler[k].t, ...(EKSOZ[k] || [])], r), hepsiC = [...sira, ...Object.keys(cizimler).filter(k => !sira.includes(k))], svg = k => `<svg viewBox="0 0 100 100" aria-hidden="true">${cizimler[k].i}</svg>`;
    const adet = 2 + (r() * 2.99 | 0); KAGIT.slice(0, adet).forEach(([x, y, w], i) => { const d = e("div", { cls: "kagitC" }); d.innerHTML = svg(hepsiC[i + 3]); d.style.cssText = `left:${x}%;top:${y}%;width:${w}%;rotate:${(r() * 6 - 3).toFixed(1)}deg`; kat.append(d); });
    BEYAZ[sh].forEach(([x, y, w], i) => { const d = e("div", { cls: "cizim" }); d.innerHTML = svg(hepsiC[i]); d.style.cssText = `left:${x}%;top:${y}%;width:${w}%;rotate:${(r() * 8 - 4).toFixed(1)}deg`; kat.append(d); }); }
  const koy = (ad, x, y, z) => { const [w, o, yatik] = ESYA[ad], d = e("div", { cls: "esyaR" + (yatik ? " yatik" : "") + (ad === "projector" ? " proj" : "") }, e("img", { src: `lab/esya/${ad}.webp`, alt: "", draggable: false, decoding: "async" })); d.style.cssText = `left:${x}%;top:${y}%;width:${w}%;z-index:${z}`; if (ad === "crt-tv") d.append(e("div", { cls: "tvEkran" })); kat.append(d); kullan.add(ad); const h = w / o * (1170 / 1700) * (yatik ? .55 : 1); return yer[ad] = { x: x - w / 2, y: y - h, w, h }; };
  // Önce gerçek işlerin eşyaları, sonra boş kalan yerlere günün eşyaları
  const xler = sh === "system" ? [50.4, 71, 29, 81, 19] : sh === "study" ? [28, 48, 64, 78] : [30, 71, 49, 82, 19], dolu = [];
  const eslesen = isler.map(x => [x, TUR[x.tur] && !kullan.has(TUR[x.tur]) ? TUR[x.tur] : sirala(Object.keys(ESYA), [x.ad, x.aciklama || ""], k => (ESYA[k][3] || "").split(" "), r).find(k => !kullan.has(k) && k !== "projector")]);
  if (!eslesen.some(([, p]) => p === M.sabit[0]) && M.sabit[0]) eslesen.unshift([null, M.sabit[0]]);
  eslesen.sort((a, b) => (b[1] === M.sabit[0]) - (a[1] === M.sabit[0]));
  eslesen.slice(0, xler.length).forEach(([x, p], i) => { const n = koy(p, xler[i], M.arka + (i % 2 ? .5 : 0), 2); dolu.push(i); if (x) ekle(n, x); });
  const kalan = sirala(M.dolgu.filter(k => !kullan.has(k)), sozler, k => (ESYA[k][3] || "").split(" "), r); let j = 0;
  xler.forEach((x, i) => { if (!dolu.includes(i) && kalan[j]) koy(kalan[j++], x, M.arka, 2); });
  if (isler.length < 3) for (const x of sh === "study" ? [40, 70] : [38, 61]) if (kalan[j]) koy(kalan[j++], x + (r() * 3 - 1.5), M.on, 3);
  return yer;
}
// AGNOS her odada başka yerde: projektörün üstünde, açık kitabın sayfasında, kalenin kulesinde
const holoVar = new Map(), HOLO = { system: ["projector", .5, .35, 29], study: ["open-book", .5, .3, 19], extra: ["castle", .74, .06, 13] };
function holoKur(id, sh, yer) {
  if (!holoVar.has(id)) { const b = e("button", { type: "button", cls: "holo " + sh, "aria-label": "AGNOS'a iş ver", onclick: () => odakla($("mesaj")) }), k = e("div"); b.append(k); holoVar.set(id, b); figurler.push(mountCharacter(k, { size: 360 })); }
  const b = holoVar.get(id), [ad, ox, oy, w] = HOLO[sh], n = yer[ad] || Object.values(yer)[0]; if (n) b.style.cssText = `left:${n.x + n.w * ox}%;top:${n.y + n.h * oy}%;width:${w}%`; return b;
}
// Kamera nesneye yaklaşır, sonra bilgisi açılır; kapanınca geri çekilir
function yaklas(kat, n, sonra) {
  const o = kat.parentElement, W = o.clientWidth, H = o.clientHeight, k = 2.1, x = kat.offsetWidth * (n.x + n.w / 2) / 100 - kat.offsetWidth / 2, y = kat.offsetHeight * (n.y + n.h / 2) / 100 - kat.offsetHeight / 2;
  const sx = Math.max(-(kat.offsetWidth * k - W) / 2, Math.min((kat.offsetWidth * k - W) / 2, -x * k)), sy = Math.max(-(kat.offsetHeight * k - H) / 2, Math.min((kat.offsetHeight * k - H) / 2, -y * k - H * .22));
  kat.style.transition = "transform .5s cubic-bezier(.3,.8,.3,1)"; kat.style.transform = `translate(calc(-50% + ${sx}px),calc(-50% + ${sy}px)) scale(${k})`; o.classList.add("yakin");
  setTimeout(sonra, 300); sayfa.addEventListener("close", () => { kat.style.transform = ""; o.classList.remove("yakin"); setTimeout(() => kat.style.transition = "", 520); }, { once: true });
}
function labEkrani() {
  const k = $("odalar"); if (sayfa.open && k.querySelector(".yakin")) return;
  const kayma = k.scrollLeft, L = odalar();
  k.replaceChildren(...L.map((o, i) => {
    const sh = SAHNE[o.id] || ["system", "study", "extra"][i % 3], isler = (veri?.lab || []).filter(x => x.oda === o.id), acikta = [];
    const kat = e("div", { cls: "kat" }, e("img", { src: `lab/${sh}.webp`, alt: "", draggable: false, decoding: "async" }));
    const koy = (n, ad, tik) => { const b = e("button", { type: "button", cls: "nokta", onclick: tik, "aria-label": ad }, e("i"), e("span", { textContent: ad })); b.style.cssText = `left:${n.x + n.w / 2}%;top:${n.y + n.h * .62}%;width:${n.w}%;height:${n.h}%`; kat.append(b); };
    const sozler = [o.title, ...isler.map(x => x.ad + " " + (x.aciklama || "")), ...gonderilen.filter(g => g.oda === o.id).map(g => g.baslik), ...(sh === "system" ? (veri?.gorevler || []).slice(0, 5).map(g => g.baslik) : [])];
    const yer = odaKur(kat, sh, isler, sozler, (n, x) => koy(n, x.ad, () => yaklas(kat, n, () => isAc(x)))); kat.append(holoKur(o.id, sh, yer));
    const kagitlar = [...gonderilen.filter(g => g.oda === o.id).map(g => [g.baslik.slice(0, 48), g.bitti ? "Bitti" : "Sürüyor", () => gonderilenAc(g)]), ...acikta.map(x => [x.ad, x.durum, () => isAc(x)])].slice(0, 3);
    return e("div", { cls: "oda" }, kat, kagitlar.length ? e("div", { cls: "pano" }, ...kagitlar.map(([a, b, t], j) => { const n = e("button", { type: "button", cls: "kagit", onclick: t }, a, e("small", { textContent: b })); n.style.setProperty("--r", [-2, 1.6, -1][j] + "deg"); return n; })) : null);
  }));
  k.scrollLeft = kayma; oda = Math.min(oda, L.length - 1); nokta(); paralaks();
}
function isAc(x) { ac(baslik(x.tur === "holo" ? ciz("core") : ciz("lab"), x.ad, x.durum), x.aciklama ? e("p", { cls: "metin", textContent: x.aciklama }) : null, x.url?.startsWith("https://") ? link(x.dugme || "Aç", x.url) : null); }
const nokta = () => { $("odanokta").replaceChildren(...odalar().map((_, i) => e("i", { cls: i === oda ? "on" : "" }))); yerTut(); };
function paralaks() { const k = $("odalar"), w = k.clientWidth || 1; [...k.children].forEach((s, i) => s.style.setProperty("--p", Math.max(-1, Math.min(1, k.scrollLeft / w - i)))); }
$("odalar").addEventListener("scroll", () => { paralaks(); const y = Math.round($("odalar").scrollLeft / $("odalar").clientWidth); if (y !== oda) { oda = y; nokta(); } }, { passive: true });

/* ---------- düzenleyici ---------- */
function duzenle(tur) {
  const lab = tur === "lab", L = moduller.list(tur), yap = r => { if (!r.ok) return bildir("Kaydedilemedi"); lab ? labEkrani() : hazirCiz(); duzenle(tur); };
  const ad = e("input", { maxLength: 40, required: true, placeholder: lab ? "Yeni laboratuvar adı" : "Kısa ad", "aria-label": "Ad" }), metin = lab ? null : e("input", { maxLength: 500, required: true, placeholder: "Gönderilecek komut", "aria-label": "Komut" });
  const f = e("form", {}, e("label", { textContent: "Yeni ekle" }), ad, metin && (metin.style.marginTop = "8px", metin), e("button", { cls: "dugme", textContent: "Ekle" }));
  f.onsubmit = x => { x.preventDefault(); if (ad.value.trim()) yap(moduller.add({ title: ad.value.trim(), category: tur, meta: lab ? {} : { text: metin.value.trim() } })); };
  ac(baslik(ciz(lab ? "lab" : "ayar"), lab ? "Laboratuvarlar" : "Hazır komutlar"), ...L.map((o, i) => { const g = e("input", { value: o.title, "aria-label": o.title + " adı" }); g.onchange = () => g.value.trim() && yap(moduller.update(o.id, { title: g.value.trim() }));
    const d = (s, a, f, kapali) => e("button", { type: "button", "aria-label": a, disabled: !!kapali, onclick: f }, ciz(s));
    return e("div", { cls: "duz" }, g, d("yukari", "Yukarı taşı", () => yap(moduller.move(o.id, "up")), i === 0), d("asagi", "Aşağı taşı", () => yap(moduller.move(o.id, "down")), i === L.length - 1), o.deletable ? d("sil", "Sil", () => yap(moduller.remove(o.id))) : null); }), f);
}


/* ---------- komut çubuğu ---------- */
const SAYFALAR = [["home", "Sohbet", () => ciz("core")], ["tasks", "Görevler", () => ciz("gorev")], ["lab", "Lab", () => ciz("lab")], ["usage", "Kullanım", () => ciz("pil")], ["system", "Sistem", () => ciz("nabiz")], ["shop", "Alışveriş", () => ciz("sepet")], ["flort", "Flört", () => ciz("kalp")]], YAZILIR = [1, 0, 1, 0, 0, 0, 1];
// Tek üst çubuk: bölüm değişse de yerinde durur, yalnız adı ve sağdaki düğmesi değişir
const ustAdi = i => i === 0 ? (masa.acikMi() ? masa.ad() : "AGNOS") : i === 2 ? (odalar()[oda]?.title || "Lab") + " odası" : SAYFALAR[i][1];
let ustI = -1; function ustYaz(i = ustI < 0 ? 0 : ustI) { const t = ustAdi(i); if ($("ustAd").textContent !== t) $("ustAd").textContent = t; if (i === ustI) return; ustI = i; const b = $("ustSag"), [ik, ad, f] = i === 0 ? ["yenis", "Yeni sohbet", () => anahtar ? masa.yeni() : baglan()] : i === 2 ? ["ayar", "Odaları düzenle", () => duzenle("lab")] : [null]; b.style.visibility = ik ? "" : "hidden"; if (ik) { b.replaceChildren(ciz(ik)); b.setAttribute("aria-label", ad); b.onclick = f; } }
let sayfaNo = 0, foto = [], fotoKisi = new Set();
function fotoCiz() { const k = $("fotoOn"); k.hidden = !foto.length; const L = foto.some(x => x.tur === "foto") ? masa.kisiler() : []; k.replaceChildren(e("div", { cls: "fSira" }, ...foto.map(x => e("span", { cls: "f-" + x.tur }, x.tur === "dosya" ? e("div", { cls: "fDosya" }, ciz("dosya"), e("div", {}, e("strong", { textContent: x.ad }), e("small", { textContent: boyutSoz(x.boyut) }))) : x.url && (x.tur === "foto" || x.poster) ? e("img", { src: x.tur === "foto" ? x.url : x.poster, alt: "" }) : e("div", { cls: "fBekle" }), x.tur === "video" ? e("em", {}, ciz("oynat"), x.sure ? sureSoz(x.sure) : "") : null, x.bekle ? null : e("button", { type: "button", "aria-label": "Çıkar", onclick() { foto.splice(foto.indexOf(x), 1); fotoCiz(); } }, ciz("kapa"))))), L.length ? e("div", { cls: "fKim" }, "Kim var?", ...L.map(p => e("button", { type: "button", "aria-pressed": String(fotoKisi.has(p.ad)), textContent: p.ad, onclick(x) { fotoKisi.has(p.ad) ? fotoKisi.delete(p.ad) : fotoKisi.add(p.ad); x.currentTarget.setAttribute("aria-pressed", String(fotoKisi.has(p.ad))); } }))) : ""); boy(); sarj(); }
function fotoSil() { foto = []; fotoKisi.clear(); fotoCiz(); }
async function ekAl(D) { D = [...D]; if (!D.length) return; if (foto.length + D.length > 10) bildir("Bir mesajda en çok 10 ek"); D = D.slice(0, 10 - foto.length); const yer = D.map(f => ({ tur: /^image\//.test(f.type) ? "foto" : /^video\//.test(f.type) ? "video" : "dosya", ad: f.name, boyut: f.size, bekle: true })); foto.push(...yer); fotoCiz(); for (const [i, f] of D.entries()) { try { const x = await ekHazirla(f), n = foto.indexOf(yer[i]); if (n >= 0) foto[n] = x; } catch (x) { foto = foto.filter(y => y !== yer[i]); bildir(x.message); } fotoCiz(); } }
for (const i of ["secKamera", "secFoto", "secDosya"]) $(i).onchange = () => { const D = [...$(i).files]; $(i).value = ""; kapat(); ekAl(D); };
$("mesaj").addEventListener("paste", x => { const D = [...(x.clipboardData?.files || [])]; if (D.length) { x.preventDefault(); ekAl(D); } });
// Artı: kamera, fotoğraf, dosya ve hazır komutlar tek yerde
function ekAc() { const L = moduller.list("command"), kare = (ik, ad, id) => e("button", { type: "button", onclick: () => $(id).click() }, ciz(ik), ad); ac(e("div", { cls: "ekUc" }, kare("kamera", "Kamera", "secKamera"), kare("foto", "Fotoğraf", "secFoto"), kare("dosya", "Dosya", "secDosya")), L.length ? e("div", { cls: "grup", textContent: "Hazır komutlar" }) : null, ...L.map(c => e("button", { type: "button", cls: "ekSatir", onclick() { kapat(); $("mesaj").value = c.meta?.text || ""; boy(); sarj(); odakla($("mesaj")); } }, ciz("motor"), c.title)), e("button", { type: "button", cls: "ekSatir", onclick: () => duzenle("command") }, ciz(L.length ? "ayar" : "arti"), L.length ? "Hazır komutları düzenle" : "Hazır komut ekle"), e("button", { type: "button", cls: "ekSatir", onclick: () => { if (!anahtar) return baglan(); masa.kisiSayfa(); } }, ciz("kisi"), "Tanıttığın kişiler")); }
const baglam = () => SAYFALAR[sayfaNo][0] === "lab" ? odalar()[oda]?.title + " laboratuvarı" : SAYFALAR[sayfaNo][1];
const yerTut = () => { ustYaz(sayfaNo); $("mesaj").placeholder = SAYFALAR[sayfaNo][0] === "lab" ? `${odalar()[oda]?.title} için yaz` : SAYFALAR[sayfaNo][0] === "flort" ? "Ne yazmış, ne diyeyim?" : "AGNOS'a yaz"; if (sayfaNo === 6) flort?.ac(); if (kip && sayfaNo !== 0) kipKur(null); };
/* Alıntı ve düzenleme: yazı kutusunun üstünde tek satır */
let kip = null, flort = null; function kipKur(k) { const y = $("kip"), once = kip; kip = k; y.hidden = !k; if (!k) { if (once?.tur === "duzen") { $("mesaj").value = ""; boy(); } return y.replaceChildren(); } y.replaceChildren(ciz(k.tur === "duzen" ? "kalem" : "alinti"), e("span", { textContent: k.tur === "duzen" ? "Mesajını düzenliyorsun" : k.metin }), e("button", { type: "button", "aria-label": "Vazgeç", onclick: () => kipKur(null) }, ciz("kapa"))); if (k.tur === "duzen") { $("mesaj").value = k.metin; boy(); } odakla($("mesaj")); }
async function kopya(t) { try { await navigator.clipboard.writeText(t); } catch { const a = e("textarea", { value: t }); a.style.cssText = "position:fixed;top:0;opacity:0"; document.body.append(a); a.select(); const o = document.execCommand("copy"); a.remove(); if (!o) { bildir("Kopyalanamadı"); return false; } } bildir("Kopyalandı"); navigator.vibrate?.(6); return true; }
const menu = menuKur({ e, ciz });
function boy() { const m = $("mesaj"); m.style.height = "auto"; m.style.height = Math.min(m.scrollHeight, 120) + "px"; $("gonder").disabled = foto.some(x => x.bekle) || !m.value.trim() && !foto.length; }
$("hazirAc").append(ciz("arti")); $("gonder").append(ciz("yukari")); $("mesaj").addEventListener("input", boy);
$("mesaj").addEventListener("keydown", x => { if (x.key === "Enter" && !x.shiftKey) { x.preventDefault(); $("komut").requestSubmit(); } });
const hazirCiz = () => {}; $("hazirAc").onclick = ekAc;
const kaydet = () => depo.koy("gonderilen", JSON.stringify(gonderilen.filter(g => g.no).slice(0, 30)));
const sekmeIsik = () => rulet.firstChild && (rulet.firstChild.dataset.is = canli?.yazan ? "yaziyor" : canli?.yeni && !masa.acikMi() ? "yeni" : "");
/* Süren iş: komut çubuğunun üstünde her odada görünür, cevap gelince cevaba döner */
let cevapli = null, sayac, canli = json("sonSohbet", null);
const ISDURUM = { hafiza: "AGNOS hafızasına bakıyor", izle: "Link açılıyor", video: "Video hazırlanıyor" }, KIM = { groq: "Groq", gemini: "Gemini", cloudflare: "Cloudflare", agnos: "AGNOS", claude: "Claude", chatgpt: "ChatGPT", ali: "Sen" };
function serit() { // tek satır: masada ne oluyor; dokununca sohbet açılır
  const s = $("serit"), g = cevapli || gonderilen.find(x => !x.bitti); clearInterval(sayac); masa.isler(); if (masa.acikMi()) { sekmeIsik(); return s.hidden = true; }
  if (canli?.yazan || !g) { sekmeIsik(); s.hidden = !anahtar || masa.acikMi() || !(canli?.yazan || canli?.yeni); s.className = canli?.yazan ? "" : canli?.yeni ? "geldi" : "bos"; s.children[1].textContent = canli?.yazan ? ISDURUM[canli.yazan] || `${KIM[canli.yazan]} ${canli.yazan === "agnos" ? "topluyor" : "yazıyor"}` : canli?.metin ? `${KIM[canli.kim] || "AGNOS"}: ${canli.metin}` : "Sohbetler"; s.children[2].textContent = "Aç"; s.onclick = () => { if (canli) canli.yeni = false; masa.ac(); serit(); }; return; }
  s.hidden = false; s.className = g.bitti ? "geldi" : ""; s.children[1].textContent = g.bitti ? (g.cevap || "İş kapandı").replace(/\s+/g, " ") : g.baslik;
  const yaz = () => { const d = Math.max(0, (Date.now() - new Date(g.zaman)) / 1000 | 0); s.children[2].textContent = g.bitti ? "Aç" : d < 3600 ? `${d / 60 | 0}:${String(d % 60).padStart(2, "0")}` : tarih(g.zaman); };
  yaz(); if (!g.bitti) sayac = setInterval(yaz, 1000);
  s.onclick = () => { cevapli = null; gonderilenAc(g); serit(); };
}
function izle(g) { api.cevapBekle(g.no).then(d => { if (!d) return; Object.assign(g, { bitti: true, cevap: d.cevap, model: d.model }); if (g.sohbet) masa.ekle(g.sohbet, d.cevap || "İş kapandı, cevap boş geldi."); else cevapli = g; kaydet(); hepsi(); gelen(); cek?.cevap(model2id(d.model)); atolye?.kutla(model2id(d.model) || "fable"); hal("done", 2600); }).catch(() => {}); }
// Yardımcılara iş: GitHub kartı açılır, cevap Görevler'e düşer
async function isVer(m, sohbet) { const lab = SAYFALAR[sayfaNo][0] === "lab", oid = lab ? odalar()[oda]?.id : null, g = { no: 0, baslik: m.split("\n")[0].slice(0, 80), url: "", zaman: new Date().toISOString(), oda: oid, sohbet }; gonderilen.unshift(g); cevapli = null; hepsi(); try { Object.assign(g, await api.gorevVer(m, baglam())); kaydet(); hepsi(); izle(g); } catch (h) { gonderilen = gonderilen.filter(y => y !== g); hepsi(); bildir(h.message); } }
async function masaAl() { const k = json("masa", null); if (k?.k) return k; if (!anahtar) { baglan(); throw Error("Önce GitHub anahtarını gir"); } const m = await api.masa(); if (!m?.url?.startsWith("https://") || !m.k) throw Error("Masa henüz kurulmamış"); depo.koy("masa", JSON.stringify(m)); return m; }
const masa = sohbetKur($("sohbet"), { e, ciz, logo, ac, kapat, baslik, bildir, depo, masaAl, kucult: shrink, isVer, eskiler: () => gonderilen.slice(0, 20), suren: i => gonderilen.find(g => !g.bitti && g.sohbet === i), eskiAc: gonderilenAc, cekK: $("cekK"), menu, kopya, ozelIs: (a, b) => api.ozelIs(a, b), yazma: { kip: kipKur }, adla: () => ustYaz(), one: () => { if (Math.round(P) !== 0 || sayfaNo !== 0) git(0); camKapat(); }, listeDegisti: x => { sonlar = x.slice(0, 3).map(({ id, baslik, t, yazan }) => ({ id, baslik, t, yazan })); depo.koy("sonlar", JSON.stringify(sonlar)); anaEkran(); }, boyutSoz, sureSoz, uzanti, duzen: () => { duzen(); cekNobet(); cekUyan(); serit(); },
  degisti({ yazan, son, bitti }) { const y = canli?.yazan; canli = { yazan, kim: son?.kim, metin: (son?.metin || (son?.dosya?.length ? son.dosya[0].ad : "Fotoğraf")).replace(/\s+/g, " ").slice(0, 120), yeni: bitti ? !masa.acikMi() : canli?.yeni }; depo.koy("sonSohbet", JSON.stringify({ ...canli, yazan: null })); if (y !== yazan && y && y !== "agnos") cek?.cevap(y); if (bitti) { gelen(); hal("done", 2600); } serit(); document.body.classList.toggle("calisiyor", !!yazan); cekAc(); } });
$("kayitAc").append(ciz("menu")); $("kayitAc").onclick = () => anahtar ? masa.liste() : baglan();
/* ---------- filmli cam: çekirdek hep arkada çalışır. Art arda üç dokununca film o noktadan açılır, basılı tutunca yalnız parmağın altı ---------- */
let camAcik = false, camTut = false; const film = $("film").style, camYer = (x, y) => { film.setProperty("--x", x + "px"); film.setProperty("--y", y + "px"); }, camKur = v => { camAcik = v; document.body.classList.toggle("cam", v); film.setProperty("--r", v ? "160vmax" : "0px"); }, camKapat = () => { if (camAcik) camKur(false); };
{ const h = $("home"); let b = null, z, say = 0, sonD = 0, klavye = false; addEventListener("pointerdown", () => klavye = document.activeElement === $("mesaj"), true); const birak = () => { clearTimeout(z); if (camTut) { camTut = false; document.body.classList.remove("camTut"); film.setProperty("--r", camAcik ? "160vmax" : "0px"); } b = null; };
  h.addEventListener("pointerdown", x => { if (masa.acikMi() || klavye || document.body.classList.contains("yaziyor") || x.target.closest("button")) { say = 0; return; } b = { x: x.clientX, y: x.clientY }; clearTimeout(z); if (camAcik) return; z = setTimeout(() => { if (!b) return; camTut = true; document.body.classList.add("camTut"); camYer(b.x, b.y); film.setProperty("--r", "150px"); }, 260); });
  h.addEventListener("pointermove", x => { if (!b) return; if (camTut) return camYer(x.clientX, x.clientY); if (Math.hypot(x.clientX - b.x, x.clientY - b.y) > 9) birak(); });
  h.addEventListener("pointerup", x => { const t = b && !camTut; birak(); if (!t) return; const n = x.timeStamp; say = n - sonD < 450 ? say + 1 : 1; sonD = n; if (say < 3) return; say = 0; camYer(x.clientX, x.clientY); requestAnimationFrame(() => camKur(!camAcik)); }); h.addEventListener("pointercancel", () => { if (!camTut) birak(); }); h.addEventListener("touchend", () => camTut && birak()); }
$("komut").onsubmit = async x => {
  x.preventDefault(); if (foto.some(y => y.bekle)) return; const F = foto.slice(), kimler = [...fotoKisi], ham = $("mesaj").value.trim(), m = ham + (F.some(y => y.tur === "foto") && kimler.length ? `${ham ? "\n" : ""}(Fotoğrafta: ${kimler.map(k => k === "Ben" ? "ben, Ali" : k).join(", ")})` : ""); if (!ham && !F.length) return; if (!anahtar) return baglan();
  if (SAYFALAR[sayfaNo][0] === "flort") { if (F.some(y => y.tur !== "foto")) return bildir("Buraya yalnız ekran görüntüsü atabilirsin"); fotoSil(); $("mesaj").value = ""; boy(); $("mesaj").blur(); navigator.vibrate?.(8); try { await flort.sor(ham, F.map(y => y.url)); } catch (h) { if (!$("mesaj").value) $("mesaj").value = ham; if (!foto.length) { foto = F; fotoCiz(); } boy(); bildir(h.message); } return; }
  const kp = kip; if (kp?.tur === "duzen") { if (!ham) return; kip = null; kipKur(null); fotoSil(); $("mesaj").value = ""; boy(); $("mesaj").blur(); try { await masa.yeniden(kp.m, ham); } catch (h) { bildir(h.message); } return; } const gm = kp ? `> ${kp.metin}\n\n${m}` : m; kipKur(null);
  fotoSil(); $("mesaj").value = ""; boy(); $("mesaj").blur(); navigator.vibrate?.(8); bosalt(); sarj(); cek?.gonder(); hal("orb", 1900);
  try { await masa.gonder(gm, F.filter(y => y.tur === "foto").map(y => y.url), F.filter(y => y.tur !== "foto")); } catch (h) { if (!$("mesaj").value) $("mesaj").value = ham; if (!foto.length) { foto = F; kimler.forEach(k => fotoKisi.add(k)); fotoCiz(); } boy(); bildir(h.message + ". Yazdığın duruyor."); }
};
flort = flortKur($("flort"), { e, ciz, ac, kapat, baslik, bildir, cagir: masa.cagir, kucult: shrink, menu, kopya, bagli: () => !!anahtar || (baglan(), false) });
const dukkan = alisverisKur($("shop"), { e, ciz, ac, kapat, depo, bildir, api, bagli: () => !!anahtar || (baglan(), false) });
/* Klavye açılınca içerik daralır, sekmeler çekilir */
/* ---------- telefona göre düzen: ekran gerçekten ölçülür, CSS yalnız --B kullanır ----------
   iPhone uygulama kipi innerHeight'ı bazen durum çubuğu kadar kısa verir; orada doğru değer ekranın kendi boyudur.
   Klavye açıkken görünen alan ölçülür, sahne o alana göre yeniden kurulur (ezilmez). */
const vv = window.visualViewport;
function tamYukseklik() {
  const yatay = innerWidth > innerHeight && Math.abs(innerWidth - Math.max(screen.width, screen.height)) < 2, en = yatay ? Math.max(screen.width, screen.height) : Math.min(screen.width, screen.height), boy = yatay ? Math.min(screen.width, screen.height) : Math.max(screen.width, screen.height);
  return navigator.standalone === true && Math.abs(innerWidth - en) < 2 ? boy : innerHeight;
}
/* Klavye: iPhone odaklanan kutuyu göstermek için sayfayı kendisi kaydırır; bu kaydırma hiç başlatılmaz (odakla).
   Klavyenin boyu bir önceki açılıştan bilinir, düzen odakla aynı anda değişir ve klavyeyle birlikte kayar. */
let kb = 0, kbBilinen = +(depo.al("kb") || 0), kbSon = 0, kalY = 0, yT;
const yaziMi = n => !!n && !n.readOnly && !n.disabled && (n.tagName === "TEXTAREA" || n.tagName === "INPUT" && !/^(file|checkbox|radio|button|submit|range|color)$/.test(n.type)), dokunmatik = matchMedia("(pointer:coarse)").matches;
function odakla(n) { if (document.activeElement === n) return; n.style.transform = "translateY(-2000px)"; n.focus({ preventScroll: true }); requestAnimationFrame(() => n.style.transform = ""); }
{ let b = null; addEventListener("touchstart", x => { const n = x.target; b = x.touches.length === 1 && yaziMi(n) && document.activeElement !== n ? { n, x: x.touches[0].clientX, y: x.touches[0].clientY } : null; }, { passive: true, capture: true });
  addEventListener("touchend", x => { const t = x.changedTouches[0], d = b; b = null; if (!d || Math.hypot(t.clientX - d.x, t.clientY - d.y) > 10 || !x.cancelable) return; x.preventDefault(); odakla(d.n); try { d.n.setSelectionRange(d.n.value.length, d.n.value.length); } catch {} }, { passive: false, capture: true }); }
const altYaz = () => { const h = document.querySelector("footer").offsetHeight + "px", k = document.documentElement.style; if (k.getPropertyValue("--altB") !== h) { k.setProperty("--alt", h); k.setProperty("--altB", h); } };
function duzen() {
  const H = tamYukseklik(), odak = yaziMi(document.activeElement), olc = vv && vv.scale < 1.05 ? H - vv.height : 0, gercek = odak && olc > 140 ? Math.round(olc) : 0;
  if (gercek) { kbSon = 0; if (gercek !== kbBilinen) { kbBilinen = gercek; depo.koy("kb", String(gercek)); } }
  const yeni = gercek || (odak && performance.now() < kbSon ? kbBilinen : 0), kok = document.documentElement.style, koy = (k, v) => { if (kok.getPropertyValue(k) !== v) kok.setProperty(k, v); };
  if (!yeni) kalY = 0; if ((scrollY || scrollX) && !kalY) scrollTo(0, 0);
  const degisti = yeni !== kb, kutu = $("komut"), once = degisti ? kutu.getBoundingClientRect().bottom : 0; kb = yeni;
  document.body.classList.toggle("yaziyor", !!kb); koy("--B", H - kb + "px"); koy("--H", H + "px"); koy("--Y", kalY + "px"); koy("--ek", Math.max(0, H - innerHeight) + "px"); altYaz();
  if (sayfa.open) sayfa.style.top = kalY + Math.max(0, H - kb - sayfa.offsetHeight) + "px";
  if (!degisti) return; masa.dip();
  const fark = once - kutu.getBoundingClientRect().bottom; if (Math.abs(fark) < 2 || azalt) return;
  for (const n of [document.querySelector("footer"), $("sohbet"), $("karsila")]) { n.getAnimations().forEach(a => a.id === "kb" && a.cancel()); n.animate([{ transform: `translateY(${fark}px)` }, { transform: "none" }], { id: "kb", duration: kb ? 300 : 260, easing: "cubic-bezier(.3,.75,.15,1)" }); }
}
// Yine de kaydırırsa geri alınır; geri alınamıyorsa uygulama görünen alanı izler
const kaydi = () => { if (kb && vv && vv.pageTop > 1 && !kalY) { scrollTo(0, 0); clearTimeout(yT); yT = setTimeout(() => { if (kb && vv.pageTop > 1) { kalY = Math.round(vv.pageTop); duzen(); } }, 160); } else if (kalY && vv && Math.abs(vv.pageTop - kalY) > 1) { kalY = Math.round(vv.pageTop); duzen(); } else if (!kb) duzen(); };
const azalt = matchMedia("(prefers-reduced-motion:reduce)").matches;
addEventListener("scroll", kaydi); vv?.addEventListener("scroll", kaydi); vv?.addEventListener("resize", duzen); addEventListener("resize", duzen); addEventListener("orientationchange", () => { kbBilinen = 0; setTimeout(duzen, 250); }); addEventListener("pageshow", duzen);
document.addEventListener("focusin", x => { if (dokunmatik && yaziMi(x.target) && kbBilinen) { kbSon = performance.now() + 700; setTimeout(duzen, 720); } duzen(); }); document.addEventListener("focusout", x => { if (!yaziMi(x.relatedTarget)) { kbSon = 0; setTimeout(duzen, 0); } }); duzen(); setTimeout(duzen, 400); new ResizeObserver(duzen).observe(sayfa);
ray.addEventListener("pointerdown", () => { if (document.activeElement === $("mesaj")) $("mesaj").blur(); });

/* ---------- çark ve kaydırma: bölümler sonsuz döner ---------- */
const N = SAYFALAR.length, mod = x => ((x % N) + N) % N;
SAYFALAR.forEach(([id, ad, s], i) => { ray.append($(id)); rulet.append(e("button", { type: "button" }, s(), e("span", { textContent: ad }))); }); const isik = e("i", { cls: "isik" }); rulet.append(isik); const sekme = [...rulet.querySelectorAll("button")];
let P = 0, cark = 0, tut = null;
let uzak = null; // uzak sekmeye geçerken aradaki bölümler görünmez, ikisi yan yana kayar
function carkCiz(p) { P = p; const q = mod(p), konum = uzak ? uzak.a + (uzak.b - uzak.a) * uzak.k : q > N - 1 ? (N - q) * (N - 1) : q; let yazilir = 0;
  SAYFALAR.forEach(([id], i) => { let d = mod(i - p + N / 2) - N / 2; if (uzak) { const y = Math.sign(uzak.b - uzak.a); d = i === uzak.a ? -y * uzak.k : i === uzak.b ? y * (1 - uzak.k) : 9; } const s = $(id).style, u = Math.abs(d); s.transform = `translate3d(${d * 100}%,0,0)`; s.visibility = u < .999 ? "visible" : "hidden"; if (YAZILIR[i]) yazilir = Math.max(yazilir, 1 - u); });
  const g = rulet.clientWidth / N; isik.style.transform = `translateX(${(konum + .5) * g}px)`; sekme.forEach((b, i) => b.style.setProperty("--a", Math.max(0, 1 - Math.abs(i - konum)).toFixed(3)));
  const k = Math.max(0, Math.min(1, yazilir)), f = document.querySelector("footer").style; f.setProperty("--k", k.toFixed(3)); $("komut").style.visibility = k > .01 ? "" : "hidden"; const ke = uzak ? Math.min(uzak.k, 1 - uzak.k) : Math.abs(p - Math.round(p)); $("ustAd").style.opacity = Math.max(0, 1 - ke * 2.4).toFixed(2); ustYaz(uzak ? (uzak.k > .5 ? uzak.b : uzak.a) : mod(Math.round(p))); }
function sec(i) { if (i === sayfaNo || i < 0 || i >= N) return; sayfaNo = i; if (i) camKapat(); secCiz(); cekNobet(); if (i === 4 && !kartAnim) kartAnim = requestAnimationFrame(akim); }
function secCiz() { sekme.forEach((b, i) => i === sayfaNo ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current")); SAYFALAR.forEach(([id], i) => $(id).inert = i !== sayfaNo); yerTut(); }
function don(hedef) { // çarkı ve sayfayı birlikte, en yakın yoldan döndürür
  cancelAnimationFrame(cark); uzak = null; const p0 = P, i = mod(Math.round(hedef)), t0 = performance.now(), sure = azalt ? 1 : 300; tut = "cark";
  const ad = n => { const u = Math.min(1, (n - t0) / sure), k = 1 - (1 - u) ** 3; carkCiz(p0 + (hedef - p0) * k); if (u < 1) return cark = requestAnimationFrame(ad); tut = null; carkCiz(i); sec(i); };
  cark = requestAnimationFrame(ad);
}
function git(i) { const a = mod(Math.round(P)); if (i === a || Math.abs(i - a) === 1) return don(i === a ? Math.round(P) : P - mod(P) + i); cancelAnimationFrame(cark); tut = "cark"; const t0 = performance.now(), sure = azalt ? 1 : 340, ad = n => { const u = Math.min(1, (n - t0) / sure); uzak = { a, b: i, k: 1 - (1 - u) ** 3 }; carkCiz(a); if (u < 1) return cark = requestAnimationFrame(ad); uzak = null; tut = null; carkCiz(i); sec(i); }; cark = requestAnimationFrame(ad); }
/* Parmakla geçiş: ilk harekette yön belli olur. Yatay iç alan (oda, ürün rafı) kendi ucuna gelince hareket sayfayı çevirir. */
ray.addEventListener("scroll", x => { if (x.target === ray) ray.scrollLeft = ray.scrollTop = 0; });
{ let b = null; const ara = (n, yon) => { for (; n && n !== ray; n = n.parentElement) { const y = yon === "x"; if ((y ? n.scrollWidth - n.clientWidth : n.scrollHeight - n.clientHeight) > 2 && /auto|scroll/.test(getComputedStyle(n)[y ? "overflowX" : "overflowY"])) return n; } return null; };
  ray.addEventListener("touchstart", x => { if (x.touches.length > 1) { if (b?.mod === "sayfa") don(Math.round(P)); return b = null; } if (x.target.closest(".cevrilir")) return b = null; const t = x.touches[0]; if (tut === "cark") { cancelAnimationFrame(cark); if (uzak) { const v = uzak.k > .5 ? uzak.b : uzak.a; uzak = null; carkCiz(v); sec(v); } tut = null; } b = { x: t.clientX, y: t.clientY, p: P, son: t.clientX, t: x.timeStamp, hiz: 0, mod: Math.abs(P - Math.round(P)) > .02 ? "sayfa" : "", h: x.target }; if (b.mod) tut = "sayfa"; }, { passive: true });
  const oyna = x => { if (document.body.classList.contains("menude")) { b = null; if (x.cancelable) x.preventDefault(); return; } if (camTut) { b = null; if (x.cancelable) x.preventDefault(); return; } if (!b) return; const t = x.touches[0], dx = t.clientX - b.x, dy = t.clientY - b.y;
    if (!b.mod) { if (Math.max(Math.abs(dx), Math.abs(dy)) < 4) return; if (Math.abs(dx) > Math.abs(dy)) { const k = ara(b.h, "x"); b.mod = k && (dx < 0 ? k.scrollLeft < k.scrollWidth - k.clientWidth - 2 : k.scrollLeft > 2) ? "ic" : Math.round(b.p) === 0 && dx > 0 && sayfaNo === 0 ? "kayit" : "sayfa"; if (b.mod === "sayfa") tut = "sayfa"; } else b.mod = ara(b.h, "y") ? "dik" : "bos"; }
    if (/sayfa|bos|kayit/.test(b.mod) && x.cancelable) x.preventDefault(); if (b.mod === "kayit") { b.dx = Math.max(0, dx); if (anahtar) masa.surukle(b.dx); return; } if (b.mod !== "sayfa") return; const dt = Math.max(1, x.timeStamp - b.t); b.hiz = b.hiz * .4 + (t.clientX - b.son) / dt * .6; b.son = t.clientX; b.t = x.timeStamp; carkCiz(b.p - Math.max(-1, Math.min(1, dx / ray.clientWidth))); };
  let kaydiT = 0; ray.addEventListener("click", x => { if (performance.now() - kaydiT < 450) { x.preventDefault(); x.stopPropagation(); } }, true);
  const bit = x => { if (!b) return; const { mod: m, p, hiz, t } = b, dx = b.dx || 0; b = null; if (m === "kayit") { kaydiT = performance.now(); if (anahtar) masa.surukle(dx, true); return; } if (m !== "sayfa") { if (Math.abs(P - Math.round(P)) > .0005) don(Math.round(P)); return; } kaydiT = performance.now(); const k = Math.round(p), f = P - k, v = x.timeStamp - t > 90 ? 0 : hiz; don(k + (Math.abs(v) > .25 ? (v < 0 ? (f > -.02 ? 1 : 0) : (f < .02 ? -1 : 0)) : Math.abs(f) > .32 ? Math.sign(f) : 0)); };
  // Dinleyiciler parmağın bastığı öğeye bağlanır: öğe ekrandan silinse bile hareket kaybolmaz
  ray.addEventListener("touchstart", x => { const h = x.target, son = y => { if (y.touches.length) return; h.removeEventListener("touchmove", oyna); h.removeEventListener("touchend", son); h.removeEventListener("touchcancel", son); bit(y); }; if (x.touches.length === 1) { h.addEventListener("touchmove", oyna, { passive: false }); h.addEventListener("touchend", son); h.addEventListener("touchcancel", son); } }, { passive: true }); }
// Sekmeler: dokun ya da ışığı parmağınla sürükle
{ let x0 = null, oynadi = false; const g = () => rulet.clientWidth / N, yer = x => Math.max(0, Math.min(N - 1, (x.clientX - rulet.getBoundingClientRect().left) / g() - .5));
  rulet.addEventListener("pointerdown", x => { x0 = x.clientX; oynadi = false; rulet.setPointerCapture(x.pointerId); });
  rulet.addEventListener("pointermove", x => { if (x0 === null) return; if (!oynadi && Math.abs(x.clientX - x0) > 12) { oynadi = true; cancelAnimationFrame(cark); uzak = null; tut = "parmak"; } if (oynadi) carkCiz(yer(x)); });
  const bit = x => { if (x0 === null) return; x0 = null; if (oynadi) return don(Math.round(yer(x))); const i = Math.round(yer(x)); navigator.vibrate?.(6); i === sayfaNo ? (i === 0 ? (masa.acikMi() ? masa.kapan() : camKapat()) : $(SAYFALAR[i][0]).scrollTo({ top: 0, behavior: "smooth" })) : git(i); };
  rulet.addEventListener("pointerup", bit); rulet.addEventListener("pointercancel", () => { if (x0 !== null && oynadi) don(Math.round(P)); x0 = null; });
  rulet.addEventListener("keydown", x => { if (x.key === "Enter" || x.key === " ") { x.preventDefault(); git(sekme.indexOf(document.activeElement)); } }); }

/* ---------- mesaj kutusunun enerji hattı: yazdıkça dolar, gönderince küreye boşalır ---------- */
function hatCiz() {
  const k = $("komut"), w = k.clientWidth, h = k.clientHeight, r = Math.min(26, h / 2 - 1), s = $("hat"); if (!w) return; s.setAttribute("viewBox", `0 0 ${w} ${h}`); const o = 1.2, m = w / 2, ag = 0;
  const yol = y => { const x = v => m + y * v, W = w / 2 - o; return `M${m} ${h - o}H${x(W - r)}A${r} ${r} 0 0 ${y > 0 ? 0 : 1} ${x(W)} ${h - o - r}V${o + r}A${r} ${r} 0 0 ${y > 0 ? 0 : 1} ${x(W - r)} ${o}H${x(ag)}`; };
  s.innerHTML = [1, -1].map(y => `<path class="ray" pathLength="1" d="${yol(y)}"/><path class="dolu" pathLength="1" d="${yol(y)}"/>`).join("");
}
function sarj() { const n = $("mesaj").value.length, v = foto.length || n ? Math.min(1, .3 + n / 70 + (foto.length ? .35 : 0)) : document.activeElement === $("mesaj") ? .12 : 0; $("komut").style.setProperty("--sarj", v); }
$("mesaj").addEventListener("input", sarj); $("mesaj").addEventListener("focus", sarj); $("mesaj").addEventListener("blur", () => setTimeout(sarj, 30));
new ResizeObserver(hatCiz).observe($("komut"));
const bosalt = () => { const k = $("komut"); k.classList.remove("bosal", "gelen"); void k.offsetWidth; k.classList.add("bosal"); setTimeout(() => k.classList.remove("bosal"), 700); }, gelen = () => setTimeout(() => { const k = $("komut"); k.classList.add("gelen"); setTimeout(() => k.classList.remove("gelen"), 1300); }, 1250);
addEventListener("keydown", x => { if (sayfa.open || /INPUT|TEXTAREA/.test(document.activeElement?.tagName)) return; if (x.key === "ArrowRight") git(mod(sayfaNo + 1)); if (x.key === "ArrowLeft") git(mod(sayfaNo - 1)); });

function hepsi() { anaEkran(); gorevEkrani(); atolyeCiz(); githubEkrani(); kullanimEkrani(); sistemEkrani(); labEkrani(); serit(); halAyarla(); }
new ResizeObserver(() => { if (!tut) carkCiz(sayfaNo); cekBoy(); yollar(); }).observe($("home"));
new ResizeObserver(() => { altYaz(); masa.dip(); }).observe(document.querySelector("footer"));
$("kontrolEt").onclick = kontrol; sayfa.addEventListener("close", () => cekNobet());
document.addEventListener("visibilitychange", () => { cekNobet(); if (!document.hidden) { yenile(true); cekUyan(); if (sayfaNo === 4 && !kartAnim) kartAnim = requestAnimationFrame(akim); } });
setInterval(() => { if (!document.hidden) yenile(true); }, 120000);
if (location.hash === "#lab") { sayfaNo = 2; history.replaceState(null, "", location.pathname); } if (anahtar) { masa.kisiAl(); masa.listeAl(); } hepsi(); hazirCiz(); secCiz(); carkCiz(sayfaNo); yenile(true); gonderilen.filter(g => !g.bitti).forEach(izle);
cekirdekAc();
// Yeni sürüm kullanırken araya girmez: bir sonraki açılışta ya da uzun aradan sonra dönünce gelir.
const SURUM = 24; let gizli = 0; async function surumBak() { const ara = gizli ? Date.now() - gizli : 0; gizli = 0; if (ara < 240000 || location.protocol !== "https:" || $("mesaj").value || foto.length || sayfa.open) return; try { const n = +(await (await fetch("surum.txt?" + Date.now(), { cache: "no-store", signal: AbortSignal.timeout(1200) })).text()); if (n > SURUM && !$("mesaj").value && !document.hidden) { await (await navigator.serviceWorker?.getRegistration())?.update().catch(() => {}); location.replace(location.pathname); } } catch {} } document.addEventListener("visibilitychange", () => document.hidden ? gizli = Date.now() : surumBak()); { const t = depo.al("taslak"); if (t) { $("mesaj").value = t; depo.koy("taslak", null); boy(); sarj(); } }
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).catch(() => {});

// Kutudaki düğmelere basınca klavye inip düğme parmağın altından kaçmasın
$("komut").addEventListener("mousedown", x => { if (x.target.closest("button")) x.preventDefault(); });
