import { readFile, writeFile, rename } from "node:fs/promises";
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
async function kaydet(adres, liste) {
  const ara = typeof adres === "string" ? adres + ".tmp" : new URL(adres.href + ".tmp");
  await writeFile(ara, JSON.stringify(liste, null, 2) + "\n");
  await rename(ara, adres);
}
export const urunleriOku = () => oku(menu);
export const siparisleriOku = () => oku(siparis);
export const urunleriYaz = (liste) => kaydet(menu, liste);
export const siparisleriYaz = (liste) => kaydet(siparis, liste);
