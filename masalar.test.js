import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, copyFile, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

test("Aynı anda gelen altı masa siparişi ayrı numaralar alır", async t => {
  const klasor = await mkdtemp(join(tmpdir(), "golden-masa-"));
  process.env.VERI_DIZINI = klasor;
  await copyFile(new URL("./urunler.json", import.meta.url), join(klasor, "urunler.json"));
  await writeFile(join(klasor, "siparisler.json"), "[]");
  const { app } = await import("./server.js");
  const servis = app.listen(0);
  await new Promise(resolve => servis.once("listening", resolve));
  t.after(async () => {
    await new Promise(resolve => servis.close(resolve));
    await rm(klasor, { recursive: true, force: true });
  });
  const url = "http://localhost:" + servis.address().port + "/api/siparisler";
  const cevaplar = await Promise.all([2,4,6,8,10,12].map(masaNo => fetch(url, {
    method:"POST", headers:{"Content-Type":"application/json"},
    body:JSON.stringify({masaNo,kalemler:[{urunId:1,adet:2}]})
  })));
  assert.ok(cevaplar.every(r => r.status === 201));
  const liste = await (await fetch(url)).json();
  assert.deepEqual(liste.map(s=>s.id), [6,5,4,3,2,1]);
  assert.equal(new Set(liste.map(s=>s.masaNo)).size, 6);
});
