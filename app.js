// AGNOS mobil kabuğu. Veri: veri.js (gizli depo, kullanıcının anahtarıyla). Burada anahtar ya da kişisel veri yok.
import { veriKur } from "./veri.js";
import { createModuleStore } from "./modules.js";
import { mountCharacter } from "./character/agnos-char.js";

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
  arti: '<path d="M12 5v14M5 12h14"/>', yukari: '<path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/>', asagi: '<path d="M12 5v14M5.5 12.5 12 19l6.5-6.5"/>',
  sil: '<path d="M5 7h14M10 7V4.5h4V7M7 7l.8 12.5h8.4L17 7"/>', ayar: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>', bulut: '<path d="M7 18.5h10a4 4 0 0 0 .6-8A6 6 0 0 0 6.2 9.8 4.4 4.4 0 0 0 7 18.5z"/>',
};
const ciz = ad => { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("class", "ik"); s.setAttribute("aria-hidden", "true"); s.innerHTML = CIZIM[ad]; return s; };
// Markalar kendi renkleriyle; tek renkli olanlar maskeyle boyanır
const logo = ad => { const tek = ["openai", "github", "groq"].includes(ad), s = e("span", { cls: "logo " + (tek ? "tek" : "renk") }); s.style.setProperty("--l", `url("${new URL(`logolar/${ad}.svg`, location.href)}")`); if (ad === "groq") s.style.color = "#f55036"; return s; };
const AI = { // ad, simge, şekil, taraf
  claude: ["Claude", () => logo("claude"), "daire"], chatgpt: ["ChatGPT", () => logo("openai"), "daire"], jetpost: ["Jetpost", () => ciz("ucak"), "kare"], github: ["GitHub", () => logo("github"), "kare"], obsidian: ["Obsidian", () => logo("obsidian"), "kare"],
  fable: ["Fable", () => ciz("motor"), "kare"], groq: ["Groq", () => logo("groq"), "daire"], gemini: ["Gemini", () => logo("gemini"), "daire"], cloudflare: ["Cloudflare", () => logo("cloudflare"), "daire"], puter: ["Puter", () => ciz("bulut"), "daire"],
};
// Üç rol: ana (kullanıcının kendi hesabı), yardimci (ücretsiz), gecis (işi taşıyan köprü)
const ROL = { claude: "ana", chatgpt: "ana", groq: "yardimci", gemini: "yardimci", cloudflare: "yardimci", puter: "yardimci", fable: "gecis", jetpost: "gecis", github: "gecis", obsidian: "gecis" };
const ROLSOZ = { ana: "Ana yapay zekâ, kendi hesabın", yardimci: "Ücretsiz yardımcı", gecis: "Geçiş" };
const NE = { claude: "Planlar, kodlar ve son kontrolü yapar.", chatgpt: "Tasarlar, çizer ve Claude ile birlikte çalışır.", groq: "Kısa işleri çok hızlı yapar.", gemini: "Yazı ve kontrol işlerine bakar.", cloudflare: "Diğerlerinin hakkı dolunca devreye girer.", puter: "Kredisi korunsun diye kapalı.", fable: "Gelen işi uygun ücretsiz yardımcıya dağıtır.", jetpost: "Claude ile ChatGPT burada yazışır.", github: "İşlerin ve dosyaların durduğu yer.", obsidian: "Notların durduğu yer." };
const SOL = ["claude", "chatgpt", "jetpost", "obsidian", "github"], SAG = ["fable", "groq", "gemini", "cloudflare", "puter"];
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
function ac(...ic) { $("sayfaIc").replaceChildren(...ic); if (!sayfa.open) sayfa.showModal(); sayfa.scrollTop = 0; }
const kapat = () => sayfa.close();
sayfa.addEventListener("click", x => { if (x.target === sayfa) kapat(); });
{ let y0 = null; const t = sayfa; t.addEventListener("touchstart", x => y0 = t.scrollTop <= 0 ? x.touches[0].clientY : null, { passive: true });
  t.addEventListener("touchmove", x => { if (y0 !== null) t.style.transform = `translateY(${Math.max(0, x.touches[0].clientY - y0)}px)`; }, { passive: true });
  t.addEventListener("touchend", x => { const d = y0 === null ? 0 : x.changedTouches[0].clientY - y0; t.style.transform = ""; y0 = null; if (d > 90) kapat(); }); }
const baslik = (simge, ad, alt, sinif = "") => e("div", { cls: "bas " + sinif }, simge, e("div", {}, e("h2", { textContent: ad }), alt ? e("small", { textContent: alt }) : null));
const link = (yazi, url, ikinci) => e("a", { cls: "dugme" + (ikinci ? " ikinci" : ""), href: url, target: "_blank", rel: "noopener", textContent: yazi });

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

/* ---------- ana ekran ---------- */
const YER = [9, 25, 41, 77, 92]; // ellerin geçtiği bant (%55-70) boş
function anaEkran() {
  const kutu = $("dugumler"); kutu.replaceChildren();
  const yer = (ids, x) => ids.forEach((id, i) => {
    const d = dugum(id), b = e("button", { type: "button", cls: `dugum ${ROL[id]} ${AI[id][2]} ${RENK[d.saglik] || "yok"}`, "aria-label": `${AI[id][0]}, ${ROLSOZ[ROL[id]]}: ${SOZ[d.saglik]}`, onclick: () => dugumAc(id) }, AI[id][1](), RENK[d.saglik] ? e("b") : null);
    b.dataset.id = id; b.style.left = x; b.style.top = YER[i] + "%"; kutu.append(b);
  });
  yer(SOL, "44px"); yer(SAG, "calc(100% - 44px)"); devre();
  const o = $("ozet"), sorun = (veri?.dugumler || []).filter(d => d.saglik === "zor" || d.saglik === "bozuk"), say = (veri?.gorevler || []).filter(g => /açık|bekliyor|sürüyor|işleniyor/i.test(g.durum)).length;
  const [a, b] = !anahtar ? ["Bağlı değil", "Bağlanmak için dokun"] : !veri ? [hata || "Bağlanıyor…", hata ? "Düzeltmek için dokun" : ""]
    : [sorun.length ? sorun.map(d => AI[d.id][0]).join(", ") + (sorun.some(d => d.saglik === "bozuk") ? " çalışmıyor" : " zorlanıyor") : "Her şey yolunda", (say ? `${say} görev sürüyor, ` : "") + (hata ? "bağlantı yok, bilgi " : "bilgi ") + tarih(veri.guncel) + (tarih(veri.guncel) === "şimdi" ? " yenilendi" : " önce yenilendi")];
  o.children[0].textContent = a; o.children[1].textContent = b && b[0].toLocaleUpperCase("tr") + b.slice(1);
  o.onclick = () => !anahtar || (!veri && hata) ? baglan(hata) : sorun.length ? dugumAc(sorun[0].id) : yenile();
}
function devre() {
  const s = $("devre"), W = s.clientWidth, H = s.clientHeight; if (!W) return;
  s.setAttribute("viewBox", `0 0 ${W} ${H}`); let h = "";
  const cy = H * .5;
  [[SOL, 1], [SAG, -1]].forEach(([ids, y]) => ids.forEach((id, i) => {
    const c = RENK[dugum(id).saglik] || "yok", y0 = H * YER[i] / 100, x0 = y > 0 ? 71 : W - 71, orta = (i - (ids.length - 1) / 2);
    const yh = cy + orta * 11, dy = yh - y0, x1 = x0 + y * (8 + (ids.length / 2 - Math.abs(orta)) * 7), x2 = x1 + y * Math.min(Math.abs(dy) * .42, W * .16), xs = W / 2 - y * 20;
    const d = `M${x0} ${y0}H${x1}L${x2} ${yh}H${xs}`;
    h += `<path class="${c}" d="${d}"/>` + (c === "iyi" || c === "zor" ? `<path class="${c} akim" style="animation-delay:-${i * .7 + (y > 0 ? 0 : .35)}s" d="${d}"/>` : "") + `<circle class="${c}" cx="${x1}" cy="${y0}" r="2.6"/>`;
  }));
  s.innerHTML = h;
}
function dugumAc(id) {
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

/* ---------- yapay zekâlar ---------- */
function aiEkrani() {
  const kart = id => { const d = dugum(id), r = RENK[d.saglik]; return e("button", { type: "button", cls: r || "yok", onclick: () => dugumAc(id) }, AI[id][1](), r ? e("b") : null, e("strong", { textContent: AI[id][0] }), e("small", { textContent: ROL[id] === "ana" ? "Kendi hesabın" : d.saglik === "kapali" ? "Kapalı" : r && r !== "iyi" ? SOZ[d.saglik] : "Ücretsiz" })); };
  const sec = r => Object.keys(AI).filter(i => ROL[i] === r);
  $("modeller").replaceChildren(
    e("div", { cls: "grup", textContent: "Ana yapay zekâlar" }), e("div", { cls: "yz buyuk" }, ...sec("ana").map(kart)),
    e("div", { cls: "grup", textContent: "Ücretsiz yardımcılar" }), e("div", { cls: "yz" }, ...sec("yardimci").map(kart)),
    e("div", { cls: "grup", textContent: "Geçişler" }), ...sec("gecis").map(id => satir(AI[id][1](), RENK[dugum(id).saglik] || "", AI[id][0], NE[id], "", () => dugumAc(id))));
}

/* ---------- karakter ---------- */
// Her hareketin bir sebebi var: yazarken dinler, iş verince küreye dönüşür, iş sürerken düşünür, cevap gelince bitirir
$("karakter").replaceChildren(); const figurler = [mountCharacter($("karakter"), { size: 560 })], agnos = { setState: h => figurler.forEach(f => f.setState(h)) };
let gecici = null, kure = false;
function hal(h, sure) { gecici = h; agnos.setState(h); clearTimeout(hal.t); hal.t = setTimeout(() => { gecici = null; halAyarla(); }, sure); }
function halAyarla() {
  if (gecici) return;
  agnos.setState(kure ? "orb" : document.activeElement === $("mesaj") ? "listen" : gonderilen.some(g => !g.bitti) ? "think" : (veri?.dugumler || []).some(d => d.saglik === "bozuk") ? "error" : "idle");
}
$("dokun").onclick = () => { kure = !kure; halAyarla(); };
$("mesaj").addEventListener("focus", () => { kure = false; halAyarla(); }); $("mesaj").addEventListener("blur", () => setTimeout(halAyarla, 60));

/* ---------- laboratuvar ---------- */
const SAHNE = { "room-system": "system", "room-study": "study", "room-extra": "extra" };
const NOKTA = { holo: "projector", kamera: "webcam", dosya: "detective", kale: "castle", defter: "recorder", kitap: "books" };
let noktalar = [], oda = 0;
fetch("lab/hotspots.json").then(x => x.json()).then(x => { noktalar = x; labEkrani(); }).catch(() => {});
const odalar = () => moduller.list("lab");
// Ana ekrandaki AGNOS her masanın projektöründe de durur; oda yeniden çizilse de aynı figür kalır
const holoYer = { system: [50.4, 50.6], study: [77, 54.1], extra: [50.1, 50.9] }, holoVar = new Map();
function holoKur(id, sh) {
  if (!holoVar.has(id)) {
    const b = e("button", { type: "button", cls: "holo", "aria-label": "AGNOS'a iş ver", onclick: () => $("mesaj").focus() }), k = e("div"); b.append(k);
    b.style.left = holoYer[sh][0] + "%"; b.style.top = holoYer[sh][1] + "%"; holoVar.set(id, b); figurler.push(mountCharacter(k, { size: 360 }));
  }
  return holoVar.get(id);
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
    const sh = SAHNE[o.id] || "system", isler = (veri?.lab || []).filter(x => x.oda === o.id), acikta = [];
    const kat = e("div", { cls: "kat" }, e("img", { src: `lab/${sh}.webp`, alt: "", draggable: false, decoding: "async" }));
    kat.append(holoKur(o.id, sh));
    const koy = (n, ad, tik) => { const b = e("button", { type: "button", cls: "nokta", onclick: tik, "aria-label": ad }, e("i"), e("span", { textContent: ad })); b.style.cssText = `left:${n.x + n.w / 2}%;top:${n.y + n.h / 2}%;width:${n.w}%;height:${n.h}%`; kat.append(b); };
    const bul = t => noktalar.find(n => n.scene === sh && n.id === NOKTA[t]);
    for (const x of isler) { const n = bul(x.tur); n ? koy(n, x.ad, () => yaklas(kat, n, () => isAc(x))) : acikta.push(x); }
    if (!isler.length) { const n = noktalar.find(n => n.scene === sh); if (n) koy(n, "İş ver", () => $("mesaj").focus()); }
    const kagitlar = [...gonderilen.filter(g => g.oda === o.id).map(g => [g.baslik.slice(0, 48), g.bitti ? "Bitti" : "Sürüyor", () => gonderilenAc(g)]), ...acikta.map(x => [x.ad, x.durum, () => isAc(x)])].slice(0, 3);
    return e("div", { cls: "oda" }, kat, e("h1", { textContent: o.title }), kagitlar.length ? e("div", { cls: "pano" }, ...kagitlar.map(([a, b, t], j) => { const n = e("button", { type: "button", cls: "kagit", onclick: t }, a, e("small", { textContent: b })); n.style.setProperty("--r", [-2, 1.6, -1][j] + "deg"); return n; })) : null);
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
$("odaDuzenle").append(ciz("ayar")); $("odaDuzenle").onclick = () => duzenle("lab");

/* ---------- komut çubuğu ---------- */
const SAYFALAR = [["home", "Ana ekran", () => ciz("core")], ["tasks", "Görevler", () => ciz("gorev")], ["lab", "Laboratuvar", () => ciz("lab")], ["ai", "Yapay zekâlar", () => ciz("beyin")], ["github", "GitHub", () => logo("github")]];
let sayfaNo = 0;
const baglam = () => SAYFALAR[sayfaNo][0] === "lab" ? odalar()[oda]?.title + " laboratuvarı" : SAYFALAR[sayfaNo][1];
const yerTut = () => { $("mesaj").placeholder = SAYFALAR[sayfaNo][0] === "lab" ? `${odalar()[oda]?.title} için iş ver` : "AGNOS'a iş ver"; };
function boy() { const m = $("mesaj"); m.style.height = "auto"; m.style.height = Math.min(m.scrollHeight, 120) + "px"; $("gonder").disabled = !m.value.trim(); }
$("hazirAc").append(ciz("arti")); $("gonder").append(ciz("yukari")); $("mesaj").addEventListener("input", boy);
$("mesaj").addEventListener("keydown", x => { if (x.key === "Enter" && !x.shiftKey) { x.preventDefault(); $("komut").requestSubmit(); } });
function hazirCiz() { $("hazir").replaceChildren(...moduller.list("command").map(c => e("button", { type: "button", textContent: c.title, onclick() { $("mesaj").value = c.meta?.text || ""; boy(); $("mesaj").focus(); } })), e("button", { type: "button", textContent: moduller.list("command").length ? "Düzenle" : "Hazır komut ekle", onclick: () => duzenle("command") })); }
$("hazirAc").onclick = () => { const h = $("hazir"); h.hidden = !h.hidden; $("hazirAc").setAttribute("aria-expanded", String(!h.hidden)); $("hazirAc").replaceChildren(ciz(h.hidden ? "arti" : "asagi")); };
const kaydet = () => depo.koy("gonderilen", JSON.stringify(gonderilen.filter(g => g.no).slice(0, 30)));
/* Süren iş: komut çubuğunun üstünde her odada görünür, cevap gelince cevaba döner */
let cevapli = null, sayac;
function serit() {
  const s = $("serit"), g = cevapli || gonderilen.find(x => !x.bitti); clearInterval(sayac); s.hidden = !g; if (!g) return;
  s.className = g.bitti ? "geldi" : ""; s.children[1].textContent = g.bitti ? (g.cevap || "İş kapandı").replace(/\s+/g, " ") : g.baslik;
  const yaz = () => { const d = Math.max(0, (Date.now() - new Date(g.zaman)) / 1000 | 0); s.children[2].textContent = g.bitti ? "Aç" : d < 3600 ? `${d / 60 | 0}:${String(d % 60).padStart(2, "0")}` : tarih(g.zaman); };
  yaz(); if (!g.bitti) sayac = setInterval(yaz, 1000);
  s.onclick = () => { cevapli = null; gonderilenAc(g); serit(); };
}
const akit = () => { $("sahne").classList.add("akin"); setTimeout(() => $("sahne").classList.remove("akin"), 2600); };
function izle(g) { api.cevapBekle(g.no).then(d => { if (!d) return; Object.assign(g, { bitti: true, cevap: d.cevap, model: d.model }); cevapli = g; kaydet(); hepsi(); akit(); hal("done", 2600); }).catch(() => {}); }
$("komut").onsubmit = async x => {
  x.preventDefault(); const m = $("mesaj").value.trim(); if (!m) return; if (!anahtar) return baglan();
  // Anında tepki: klavye iner, yazı baloncuk olup Görevler simgesine uçar; ağ arkada çalışır
  const lab = SAYFALAR[sayfaNo][0] === "lab", oid = lab ? odalar()[oda]?.id : null, yer = baglam();
  $("mesaj").value = ""; boy(); $("mesaj").blur(); navigator.vibrate?.(8); ucur(m);
  const g = { no: 0, baslik: m.split("\n")[0].slice(0, 80), url: "", zaman: new Date().toISOString(), oda: oid };
  gonderilen.unshift(g); cevapli = null; hepsi(); akit(); hal("orb", 1900);
  try { Object.assign(g, await api.gorevVer(m, yer)); kaydet(); hepsi(); izle(g); }
  catch (h) { gonderilen = gonderilen.filter(y => y !== g); hepsi(); if (!$("mesaj").value) $("mesaj").value = m; boy(); bildir(h.message + ". Yazdığın duruyor."); }
};
function ucur(m) {
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const k = $("komut").getBoundingClientRect(), h = rulet.children[1].getBoundingClientRect(), b = e("div", { cls: "balon", textContent: m.slice(0, 70) }); document.body.append(b);
  b.style.top = k.top - 6 + "px"; const w = b.getBoundingClientRect(), hx = Math.max(24, Math.min(innerWidth - 24, h.left + h.width / 2)) - (w.left + w.width / 2);
  b.animate([{ transform: "translateY(8px) scale(.96)", opacity: 0 }, { transform: "translateY(-64px)", opacity: 1, offset: .35, easing: "cubic-bezier(.5,0,.8,.4)" }, { transform: `translate(${hx}px,${h.top + 20 - w.top}px) scale(.12)`, opacity: .2 }], { duration: 720, easing: "cubic-bezier(.2,.8,.3,1)" }).onfinish = () => { b.remove(); rulet.children[1].firstChild.animate([{ transform: "scale(1)" }, { transform: "scale(1.35)" }, { transform: "scale(1)" }], 320); };
}
/* Klavye açılınca içerik daralır, sekmeler çekilir */
const vv = window.visualViewport; let tam = innerHeight;
function klavye() { if (!vv) return; tam = Math.max(tam, innerHeight); const acik = tam - vv.height > 140 && document.activeElement === $("mesaj"); document.body.classList.toggle("yaziyor", acik); document.body.style.height = acik ? vv.height + "px" : ""; if (acik) scrollTo(0, 0); }
vv?.addEventListener("resize", klavye); $("mesaj").addEventListener("blur", () => setTimeout(klavye, 60)); addEventListener("orientationchange", () => { tam = 0; });
ray.addEventListener("pointerdown", () => { if (document.activeElement === $("mesaj")) $("mesaj").blur(); });

/* ---------- rulet ve kaydırma ---------- */
SAYFALAR.forEach(([id, ad, s], i) => { ray.append($(id)); rulet.append(e("button", { type: "button", "aria-label": ad, onclick: () => git(i) }, s())); });
function git(i) { ray.scrollTo({ left: i * ray.clientWidth, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }); }
let suren = null, st;
function carkCiz(p) { [...rulet.children].forEach((b, i) => { const d = i - p, u = Math.min(Math.abs(d), 2.5); b.style.transform = `perspective(300px) rotateY(${Math.max(-60, Math.min(60, d * 24))}deg) translateY(${u * u * 1.6}px) scale(${1.32 - u * .24})`; b.style.opacity = 1 - u * .27; }); }
function sec(i) { if (i === sayfaNo || i < 0 || i >= SAYFALAR.length) return; sayfaNo = i; secCiz(); }
function secCiz() { [...rulet.children].forEach((b, i) => i === sayfaNo ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current")); SAYFALAR.forEach(([id], i) => $(id).inert = i !== sayfaNo); yerTut(); }
const birak = () => { clearTimeout(st); st = setTimeout(() => suren = null, 140); };
ray.addEventListener("scroll", x => { if (x.target !== ray || suren === "rulet") return; suren = "ray"; const p = ray.scrollLeft / ray.clientWidth; rulet.scrollLeft = p * 76; carkCiz(p); sec(Math.round(p)); birak(); }, { passive: true });
rulet.addEventListener("scroll", () => { const p = rulet.scrollLeft / 76; carkCiz(p); if (suren === "ray") return; suren = "rulet"; ray.style.scrollSnapType = "none"; ray.scrollLeft = p * ray.clientWidth; sec(Math.round(p)); clearTimeout(st); st = setTimeout(() => { ray.style.scrollSnapType = ""; suren = null; }, 160); }, { passive: true });
addEventListener("keydown", x => { if (sayfa.open || /INPUT|TEXTAREA/.test(document.activeElement?.tagName)) return; if (x.key === "ArrowRight") git(Math.min(sayfaNo + 1, 4)); if (x.key === "ArrowLeft") git(Math.max(sayfaNo - 1, 0)); });

/* Maskota dokununca o bölümün gerçek özetini söyler */
const OZET = {
  tasks: () => { const g = veri?.gorevler; if (!g) return "Bağlanınca görevleri sayarım"; const b = g.filter(x => /tamam|hazır/i.test(x.durum)).length; return `${g.length} görevin ${b} tanesi bitti`; },
  github: () => { const r = veri?.kosular; if (!r) return "Bağlanınca çalışmalara bakarım"; const k = r.filter(x => kosuRenk(x.durum) === "bozuk").length; return k ? `Son ${r.length} çalışmada ${k} hata var` : `Son ${r.length} çalışmada hata yok`; },
  ai: () => { const n = veri?.dugumler?.reduce((t, d) => t + (d.modeller?.length || 0), 0); return n == null ? "Bağlanınca modelleri sayarım" : `Şu an ${n} ücretsiz model açık`; } };
for (const id of ["tasks", "github", "ai"]) { const b = e("button", { type: "button", cls: "maskot", "aria-label": "Özet söyle" }, e("img", { src: "character/start.webp", alt: "", draggable: false })); b.onclick = () => { bildir(OZET[id]()); b.firstChild.animate([{ filter: "none" }, { filter: "brightness(1.9)" }, { filter: "none" }], { duration: 520, easing: "ease-out" }); }; document.querySelector(`#${id} header`).append(b); }
function hepsi() { anaEkran(); gorevEkrani(); githubEkrani(); aiEkrani(); labEkrani(); serit(); halAyarla(); }
new ResizeObserver(() => { devre(); ray.scrollLeft = sayfaNo * ray.clientWidth; }).observe($("sahne"));
document.addEventListener("visibilitychange", () => { if (!document.hidden) yenile(true); });
setInterval(() => { if (!document.hidden) yenile(true); }, 120000);
hepsi(); hazirCiz(); secCiz(); carkCiz(0); yenile(true); gonderilen.filter(g => !g.bitti).forEach(izle);
setTimeout(() => $("acilis").className = "git", 500); setTimeout(() => $("acilis").remove(), 1100);
if ("serviceWorker" in navigator && location.protocol === "https:") { const eski = navigator.serviceWorker.controller; navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(r => document.addEventListener("visibilitychange", () => { if (!document.hidden) r.update().catch(() => {}); })).catch(() => {}); let bir; navigator.serviceWorker.addEventListener("controllerchange", () => { if (eski && !bir && !sayfa.open && !$("mesaj").value) { bir = 1; location.reload(); } }); }
