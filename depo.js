import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
function dosya(ad) {
  return process.env.VERI_DIZINI ? join(process.env.VERI_DIZINI, ad) : new URL("./" + ad, import.meta.url);
}
const menu = dosya("urunler.json");
const siparis = dosya("siparisler.json");
async function oku(adres) {
  const metin = await readFile(adres, "utf8");
  return JSON.parse(metin);
}
const kaydet = (adres, liste) =>
  writeFile(adres, JSON.stringify(liste, null, 2) + "\n");
export const urunleriOku = () => oku(menu);
export const siparisleriOku = () => oku(siparis);
export const urunleriYaz = (liste) => kaydet(menu, liste);
export const siparisleriYaz = (liste) => kaydet(siparis, liste);
