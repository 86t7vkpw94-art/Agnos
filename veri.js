// AGNOS mobil veri katmanı: durum okuma, görev verme, cevap bekleme. Bağımlılık yok, anahtar kaynakta yok.
// Kullanım: const v = veriKur({ anahtar: () => localStorage.getItem("agnos.anahtar") });
const DEPO = "86t7vkpw94-art/aliabi-beyin";
const DURUM = "Projeler/AGNOS/mobil/durum.json";

export class VeriHatasi extends Error {
  constructor(tur, mesaj) { super(mesaj); this.tur = tur; } // anahtar | yetki | sinir | ag | sunucu
}

export function veriKur({ anahtar, getir = (...a) => fetch(...a), depo = DEPO }) {
  async function api(yol, { ham = false, metin = false, ...ayar } = {}) {
    const k = anahtar();
    if (!k) throw new VeriHatasi("anahtar", "GitHub anahtarı girilmemiş");
    let r;
    try {
      r = await getir(`https://api.github.com/repos/${depo}${yol}`, {
        cache: "no-store", ...ayar,
        headers: { Accept: ham ? "application/vnd.github.raw+json" : "application/vnd.github+json", Authorization: `Bearer ${k}` },
      });
    } catch { throw new VeriHatasi("ag", "İnternete ulaşılamadı"); }
    if (r.ok) return metin ? r.text() : r.json();
    if (r.status === 401) throw new VeriHatasi("anahtar", "GitHub anahtarı geçersiz ya da süresi dolmuş");
    if (r.status === 429 || (r.status === 403 && r.headers.get("x-ratelimit-remaining") === "0")) throw new VeriHatasi("sinir", "GitHub istek sınırı doldu, biraz sonra dene");
    if (r.status === 403 || r.status === 404) throw new VeriHatasi("yetki", "Anahtarın bu depoya izni yok");
    throw new VeriHatasi("sunucu", `GitHub hatası (${r.status})`);
  }

  // Kartın cevap dosyası (gizli depoda). Yoksa null.
  async function cevapOku(g) {
    const yol = `Yardımcı/Cevaplar/${g.id} ${g.baslik}.md`;
    try {
      const m = await api(`/contents/${yol.split("/").map(encodeURIComponent).join("/")}`, { ham: true, metin: true });
      return m.replace(/^---\n[\s\S]*?\n---\n?/, "").trim();
    } catch (e) { if (e.tur === "yetki") return null; throw e; }
  }

  const durum = () => api(`/contents/${DURUM.split("/").map(encodeURIComponent).join("/")}`, { ham: true });

  // oda: komutun verildiği bölüm; kartın açıklamasına eklenir
  async function gorevVer(metin, oda = "", foto = null) {
    const m = metin.trim();
    if (!m) throw new VeriHatasi("bos", "Görev boş olamaz");
    const ilk = m.split("\n")[0];
    const i = await api("/issues", { method: "POST", body: JSON.stringify({
      title: ilk.length > 80 ? ilk.slice(0, 79) + "…" : ilk,
      body: m + (oda ? `\n\nBölüm: ${oda}` : "") + (foto ? `\n\n<!--foto:${foto.length}-->` : ""),
    }) });
    for (let n = 0; n < (foto?.length || 0); n++) await api(`/issues/${i.number}/comments`, { method: "POST", body: JSON.stringify({ body: `<!--foto ${n + 1}/${foto.length}-->\n${foto[n]}` }) });
    return { no: i.number, baslik: i.title, url: i.html_url };
  }

  // Video kurgusu ve Obsidian notu: "[video] id" ya da "[not] ilk sözler"
  const ozelIs = (title, body) => api("/issues", { method: "POST", body: JSON.stringify({ title: title.slice(0, 90), body }) });

  // Yardımcıları şimdi yoklat; sonuç durum.json'a düşer
  const kontrolIste = () => api("/issues", { method: "POST", body: JSON.stringify({ title: "[kontrol] Telefondan sağlık kontrolü", body: "AGNOS" }) });

  // Alışveriş araştırması: fiyatlar sunucuda fiyat sitesinden okunur
  const arastir = q => api("/issues", { method: "POST", body: JSON.stringify({ title: `[araştır] ${q}`.slice(0, 90), body: "AGNOS alışveriş" }) }).then(i => i.number);

  // { bitti, kart, model, cevap }
  async function gorevDurumu(no) {
    const [i, y] = await Promise.all([api(`/issues/${no}`), api(`/issues/${no}/comments?per_page=100`)]);
    const c = y.map(x => x.body).reverse().find(b => b.startsWith("**Cevap**"));
    const bas = c?.match(/^\*\*Cevap\*\* \((.*?)\) · kart: `(.*?)`\s*/);
    return {
      bitti: i.state === "closed" || !!c,
      kart: bas?.[2] ?? y.map(x => x.body.match(/^Kart açıldı: `(.*?)`/)?.[1]).find(Boolean) ?? null,
      model: bas?.[1] ?? null,
      cevap: c ? c.slice(bas?.[0].length ?? 0).replace(/\n+_Kontrol edilmedi:[\s\S]*$/, "").trim() : null,
    };
  }

  // Cevap gelene kadar yoklar. sinyal: AbortSignal; ilerleme(d) her yoklamada çağrılır.
  async function cevapBekle(no, { aralik = 10000, enFazla = 15 * 60000, sinyal, ilerleme } = {}) {
    for (const son = Date.now() + enFazla; Date.now() < son;) {
      if (sinyal?.aborted) return null;
      try {
        const d = await gorevDurumu(no);
        ilerleme?.(d);
        if (d.bitti) return d;
      } catch (e) { if (e.tur !== "ag") throw e; }
      await new Promise(r => setTimeout(r, aralik));
    }
    return null; // hâlâ sürüyor; issue açık kalır, sonra gorevDurumu ile bakılır
  }

  const masa = () => api("/contents/Projeler/AGNOS/mobil/masa.json", { ham: true });

  const yapitlar = () => api("/contents/Projeler/AGNOS/mobil/yapitlar.json", { ham: true });

  return { durum, masa, yapitlar, ozelIs, kontrolIste, arastir, cevapOku, gorevVer, gorevDurumu, cevapBekle };
}
