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
