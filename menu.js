import { KATEGORILER } from "./denetim.js";
export function menuSec(urunler, s) {
  const kelime = (s.ara || "").toLocaleLowerCase("tr");
  let sonuc = [...urunler];
  if (s.kategori) sonuc = sonuc.filter((u) => u.kategori === s.kategori);
  if (s.stokta) sonuc = sonuc.filter((u) => u.stokta);
  if (s.vejetaryen) sonuc = sonuc.filter((u) => u.vejetaryen);
  if (s.enFazlaFiyat !== undefined)
    sonuc = sonuc.filter((u) => u.fiyat <= Number(s.enFazlaFiyat));
  if (kelime)
    sonuc = sonuc.filter(
      (u) =>
        u.ad.toLocaleLowerCase("tr").includes(kelime) ||
        u.aciklama.toLocaleLowerCase("tr").includes(kelime),
    );
  if (s.sirala === "fiyat-artan") sonuc.sort((x, y) => x.fiyat - y.fiyat);
  if (s.sirala === "fiyat-azalan") sonuc.sort((x, y) => y.fiyat - x.fiyat);
  return sonuc;
}
export function ozet(liste) {
  const kategoriler = {};
  for (const k of KATEGORILER) kategoriler[k] = 0;
  let tutar = 0,
    stoktaOlmayan = 0;
  for (const urun of liste) {
    kategoriler[urun.kategori]++;
    tutar += urun.fiyat;
    if (!urun.stokta) stoktaOlmayan++;
  }
  return {
    urunSayisi: liste.length,
    ortalamaFiyat: liste.length ? Math.round(tutar / liste.length) : 0,
    stoktaOlmayan,
    kategoriler,
  };
}
