export const KATEGORILER = [
  "sicak-kahveler",
  "soguk-kahveler",
  "caylar",
  "serinleticiler",
  "kahvalti",
  "sandvicler",
  "salatalar",
  "tatlilar",
  "atistirmaliklar",
  "dondurma",
  "biralar",
  "kokteyller",
  "saraplar",
];
export function secimHatasi(s) {
  if (Object.values(s).some((x) => typeof x !== "string"))
    return "Aynı seçeneği birden çok kez göndermeyin.";
  if (s.kategori !== undefined && !KATEGORILER.includes(s.kategori))
    return "Bu kategori menüde yok.";
  if (
    s.sirala !== undefined &&
    !["fiyat-artan", "fiyat-azalan"].includes(s.sirala)
  )
    return "Fiyat sıralaması geçersiz.";
  if (s.stokta !== undefined && s.stokta !== "true")
    return "Stok filtresi yalnızca true olabilir.";
  if (s.vejetaryen !== undefined && s.vejetaryen !== "true")
    return "Vejetaryen filtresi yalnızca true olabilir.";
  if (
    s.enFazlaFiyat !== undefined &&
    (!s.enFazlaFiyat.trim() || !Number.isFinite(Number(s.enFazlaFiyat)))
  )
    return "En yüksek fiyat için sayı girin.";
}

export const DURUMLAR = ["hazirlaniyor", "hazir", "teslim-edildi"];

export function urunDenetle(govde = {}) {
  const u = govde || {};
  const hatalar = [];
  if (typeof u.ad !== "string" || u.ad.trim().length < 2 || u.ad.trim().length > 40)
    hatalar.push("Ürün adı 2 ile 40 karakter arasında olmalı.");
  if (!KATEGORILER.includes(u.kategori)) hatalar.push("Geçerli bir kategori seçin.");
  if (!Number.isInteger(u.fiyat) || u.fiyat < 1 || u.fiyat > 2000)
    hatalar.push("Fiyat 1 ile 2000 arasında bir tam sayı olmalı.");
  if (typeof u.aciklama !== "string" || u.aciklama.length > 200)
    hatalar.push("Açıklama metin olmalı ve 200 karakteri geçmemeli.");
  if (typeof u.vejetaryen !== "boolean") hatalar.push("Vejetaryen bilgisi true veya false olmalı.");
  if (typeof u.stokta !== "boolean") hatalar.push("Stok bilgisi true veya false olmalı.");
  return hatalar;
}

export function siparisDenetle(govde = {}, urunler) {
  const s = govde || {};
  const hatalar = [];
  if (!Number.isInteger(s.masaNo) || s.masaNo < 1 || s.masaNo > 30)
    hatalar.push("Masa numarası 1 ile 30 arasında bir tam sayı olmalı.");
  if (!Array.isArray(s.kalemler) || !s.kalemler.length) {
    hatalar.push("Sepette en az bir ürün olmalı.");
    return hatalar;
  }
  const secilenler = new Set();
  for (const [i, kalem] of s.kalemler.entries()) {
    const baslik = (i + 1) + ". kalem: ";
    if (!kalem || typeof kalem !== "object" || Array.isArray(kalem)) {
      hatalar.push(baslik + "Geçerli bir kalem gönderin.");
      continue;
    }
    const urun = urunler.find(u => u.id === kalem.urunId);
    if (!urun) hatalar.push(baslik + "Ürün bulunamadı.");
    else if (!urun.stokta) hatalar.push(baslik + "Bu ürün şu an stokta yok.");
    if (secilenler.has(kalem.urunId)) hatalar.push(baslik + "Aynı ürün iki kez gönderilemez.");
    secilenler.add(kalem.urunId);
    if (!Number.isInteger(kalem.adet) || kalem.adet < 1 || kalem.adet > 10)
      hatalar.push(baslik + "Adet 1 ile 10 arasında bir tam sayı olmalı.");
  }
  return hatalar;
}
