// Pages önizlemesini yenilemek için API dizininde node onizleme.js çalıştırılır.
import { writeFile } from "node:fs/promises";
import { menuSec } from "./menu.js";
import { KATEGORILER } from "./denetim.js";
import { urunleriOku } from "./depo.js";
const menu = await urunleriOku();
const secimler = {};
for (const kategori of ["", ...KATEGORILER]) {
  for (const stokta of [false, true]) {
    for (const vejetaryen of [false, true]) {
      for (const sirala of ["", "fiyat-artan", "fiyat-azalan"]) {
        const s = { kategori, stokta, vejetaryen, sirala };
        const anahtar = [kategori, stokta, vejetaryen, sirala].join("|");
        secimler[anahtar] = menuSec(menu, s).map((u) => u.id);
      }
    }
  }
}
await writeFile("onizleme.json", JSON.stringify({ menu, secimler }));
