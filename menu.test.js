import test from "node:test";
import assert from "node:assert/strict";
import { app } from "./server.js";
test("Golden Hour menüsü, sorgu ve köken kontrolleri", async (t) => {
  const sunucu = app.listen(0);
  t.after(() => sunucu.close());
  const getir = (yol, origin = "https://sude0770.github.io") =>
    fetch("http://localhost:" + sunucu.address().port + "/api/urunler" + yol, {
      headers: { origin },
    });
  const cevap = await getir("/istatistik");
  assert.equal(
    cevap.headers.get("access-control-allow-origin"),
    "https://sude0770.github.io",
  );
  const veri = await cevap.json();
  assert.equal(veri.urunSayisi, 98);
  assert.equal(Object.keys(veri.kategoriler).length, 13);
  assert.ok(Object.values(veri.kategoriler).every((n) => n >= 3));
  assert.equal(
    (await getir("", "https://example.com")).headers.get(
      "access-control-allow-origin",
    ),
    null,
  );
  const liste = await (
    await getir(
      "?kategori=sicak-kahveler&ara=ESPRESSO&vejetaryen=true&stokta=true&enFazlaFiyat=80&sirala=fiyat-azalan",
    )
  ).json();
  assert.deepEqual(
    liste.map((x) => x.id),
    [2, 1],
  );
  for (const yol of [
    "/abc",
    "?kategori=",
    "?stokta=false",
    "?enFazlaFiyat=",
    "?sirala=ad",
    "?vejetaryen=0",
  ])
    assert.equal((await getir(yol)).status, 400);
  assert.equal((await getir("/64")).status, 404);
});
