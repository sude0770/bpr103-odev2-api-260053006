import { sirali } from "./sira.js";
import express from "express";
import cors from "cors";
import { urunleriOku, urunleriYaz, siparisleriOku, siparisleriYaz } from "./depo.js";
import { secimHatasi, urunDenetle, siparisDenetle, DURUMLAR } from "./denetim.js";
import { menuSec, ozet } from "./menu.js";

export const app = express();
app.use(
  cors({ origin: ["http://localhost:5173", "https://sude0770.github.io"] }),
);
app.use(express.json());
app.get("/", (req, res) =>
  res.json({
    ad: "Golden Hour API",
    yollar: [
      "GET /",
      "GET /api/urunler",
      "GET /api/urunler/istatistik",
      "GET /api/urunler/:id",
      "POST /api/urunler",
      "PUT /api/urunler/:id",
      "DELETE /api/urunler/:id",
      "GET /api/siparisler",
      "GET /api/siparisler/:id",
      "POST /api/siparisler",
      "PUT /api/siparisler/:id",
      "DELETE /api/siparisler/:id",
    ],
  }),
);
app.get("/api/urunler", async (req, res) => {
  const hata = secimHatasi(req.query);
  if (hata) return res.status(400).json({ hata });
  res.json(menuSec(await urunleriOku(), req.query));
});
app.get("/api/urunler/istatistik", async (req, res) =>
  res.json(ozet(await urunleriOku())),
);
app.get("/api/urunler/:id", async (req, res) => {
  if (!idGecerli(req.params.id))
    return res.status(400).json({ hata: "Ürün numarasını kontrol edin." });
  const liste = await urunleriOku();
  const secilen = liste.find((u) => u.id === Number(req.params.id));
  if (!secilen) return res.status(404).json({ hata: "Ürün bulunamadı." });
  res.json(secilen);
});
function idGecerli(id) {
  return /^\d+$/.test(id) && Number.isSafeInteger(Number(id)) && Number(id) > 0;
}

function yeniId(liste) {
  return Math.max(0, ...liste.map(kayit => kayit.id)) + 1;
}

function urunOlustur(id, govde) {
  return {
    id, ad: govde.ad.trim(), kategori: govde.kategori, fiyat: govde.fiyat,
    aciklama: govde.aciklama, vejetaryen: govde.vejetaryen, stokta: govde.stokta,
  };
}

app.post("/api/urunler", sirali(async (req, res) => {
  const govde = req.body || {};
  const ayrintilar = urunDenetle(govde);
  if (ayrintilar.length) return res.status(400).json({ hata: "Ürün bilgilerini kontrol edin.", ayrintilar });
  const liste = await urunleriOku();
  const urun = urunOlustur(yeniId(liste), govde);
  liste.push(urun);
  await urunleriYaz(liste);
  res.status(201).json(urun);
}));

app.put("/api/urunler/:id", sirali(async (req, res) => {
  if (!idGecerli(req.params.id)) return res.status(400).json({ hata: "Ürün numarasını kontrol edin." });
  const liste = await urunleriOku();
  const sira = liste.findIndex(u => u.id === Number(req.params.id));
  if (sira === -1) return res.status(404).json({ hata: "Ürün bulunamadı." });
  const govde = req.body || {};
  const ayrintilar = urunDenetle(govde);
  if (ayrintilar.length) return res.status(400).json({ hata: "Ürün bilgilerini kontrol edin.", ayrintilar });
  liste[sira] = urunOlustur(liste[sira].id, govde);
  await urunleriYaz(liste);
  res.json(liste[sira]);
}));

app.delete("/api/urunler/:id", sirali(async (req, res) => {
  if (!idGecerli(req.params.id)) return res.status(400).json({ hata: "Ürün numarasını kontrol edin." });
  const liste = await urunleriOku();
  const sira = liste.findIndex(u => u.id === Number(req.params.id));
  if (sira === -1) return res.status(404).json({ hata: "Ürün bulunamadı." });
  liste.splice(sira, 1);
  await urunleriYaz(liste);
  res.status(204).end();
}));

app.get("/api/siparisler", async (req, res) => {
  const { durum } = req.query;
  if (durum !== undefined && !DURUMLAR.includes(durum))
    return res.status(400).json({ hata: "Geçersiz sipariş durumu." });
  let liste = [...await siparisleriOku()];
  if (durum) liste = liste.filter(s => s.durum === durum);
  res.json(liste.sort((a, b) => b.id - a.id));
});

app.get("/api/siparisler/:id", async (req, res) => {
  if (!idGecerli(req.params.id)) return res.status(400).json({ hata: "Sipariş numarasını kontrol edin." });
  const siparis = (await siparisleriOku()).find(s => s.id === Number(req.params.id));
  if (!siparis) return res.status(404).json({ hata: "Sipariş bulunamadı." });
  res.json(siparis);
});

app.post("/api/siparisler", sirali(async (req, res) => {
  const govde = req.body || {};
  const urunler = await urunleriOku();
  const ayrintilar = siparisDenetle(govde, urunler);
  if (ayrintilar.length)
    return res.status(400).json({ hata: "Sipariş bilgilerini kontrol edin.", ayrintilar });
  const kalemler = [];
  let toplam = 0;
  for (const k of govde.kalemler) {
    const urun = urunler.find(u => u.id === k.urunId);
    const araToplam = urun.fiyat * k.adet;
    kalemler.push({ urunId: urun.id, ad: urun.ad, adet: k.adet, birimFiyat: urun.fiyat, araToplam });
    toplam += araToplam;
  }
  const liste = await siparisleriOku();
  const siparis = {
    id: yeniId(liste), masaNo: govde.masaNo, kalemler, toplam,
    durum: "hazirlaniyor", olusturmaTarihi: new Date().toISOString(),
  };
  liste.push(siparis);
  await siparisleriYaz(liste);
  res.status(201).json(siparis);
}));

app.put("/api/siparisler/:id", sirali(async (req, res) => {
  if (!idGecerli(req.params.id)) return res.status(400).json({ hata: "Sipariş numarasını kontrol edin." });
  const liste = await siparisleriOku();
  const siparis = liste.find(s => s.id === Number(req.params.id));
  if (!siparis) return res.status(404).json({ hata: "Sipariş bulunamadı." });
  const govde = req.body || {};
  const sonraki = DURUMLAR[DURUMLAR.indexOf(siparis.durum) + 1];
  if (!sonraki) return res.status(400).json({ hata: "Teslim edilmiş bir sipariş değiştirilemez." });
  if (govde.durum !== sonraki)
    return res.status(400).json({ hata: "Sipariş yalnızca bir sonraki duruma geçirilebilir." });
  siparis.durum = sonraki;
  await siparisleriYaz(liste);
  res.json(siparis);
}));

app.delete("/api/siparisler/:id", sirali(async (req, res) => {
  if (!idGecerli(req.params.id)) return res.status(400).json({ hata: "Sipariş numarasını kontrol edin." });
  const liste = await siparisleriOku();
  const sira = liste.findIndex(s => s.id === Number(req.params.id));
  if (sira === -1) return res.status(404).json({ hata: "Sipariş bulunamadı." });
  if (liste[sira].durum !== "hazirlaniyor")
    return res.status(400).json({ hata: "Hazırlanmış bir sipariş iptal edilemez." });
  liste.splice(sira, 1);
  await siparisleriYaz(liste);
  res.status(204).end();
}));

app.use((req, res) =>
  res.status(404).json({ hata: "Bu adres tanımlı değil." }),
);
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed")
    return res.status(400).json({ hata: "JSON gövdesi okunamadı." });
  res.status(500).json({ hata: "İşlem şu anda tamamlanamıyor." });
});
if (import.meta.main)
  app.listen(process.env.PORT || 3000, () =>
    console.log("Golden Hour API çalışıyor."),
  );
