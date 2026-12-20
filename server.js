import express from "express";
import cors from "cors";
import { urunleriOku } from "./depo.js";
import { secimHatasi } from "./denetim.js";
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
  if (!/^\d+$/.test(req.params.id))
    return res.status(400).json({ hata: "Ürün numarasını kontrol edin." });
  const liste = await urunleriOku();
  const secilen = liste.find((u) => u.id === Number(req.params.id));
  if (!secilen) return res.status(404).json({ hata: "Ürün bulunamadı." });
  res.json(secilen);
});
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
