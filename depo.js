import { readFile, writeFile } from "node:fs/promises";
const menu = new URL("./urunler.json", import.meta.url);
const siparis = new URL("./siparisler.json", import.meta.url);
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
