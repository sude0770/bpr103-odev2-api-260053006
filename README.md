# BPR 103 Ödev 2 – Kafe Sipariş Sistemi

- Ders Kodu: BPR 103
- Ders Adı: Web Tasarımı ve Kodlama
- Dönem: 2026-2027 Güz
- Öğretim Elemanı: Öğr. Gör. Hüseyin Umut Yüksel
- Ödev No: 2
- Ödev Adı: Kafe Sipariş Sistemi
- Öğrenci Adı Soyadı: Sude Etyemez
- Öğrenci No: 260053006
- Program: Bilgisayar Programcılığı
- GitHub Kullanıcı Adı: sude0770
- GitHub Repo Linki: https://github.com/sude0770/bpr103-odev2-api-260053006, https://github.com/sude0770/bpr103-odev2-web-260053006
- Yayın Adresi (Ön Yüz): https://sude0770.github.io/bpr103-odev2-web-260053006/
- API Adresi: http://localhost:3000 (yerel)

## Golden Hour • Geliştirme sürümü

Node.js 24 ile iki depoda ayrı terminallerde `npm ci` ve `npm run dev` çalıştırın.
İlk çalışmada API ve tarayıcıda menü inceleme hazırlanmıştır. Sipariş ve yönetim çalışmaları sürüyor.
Yayın adresleri hedeftir. Ödev 1 menüsü ve tasarımı temel alınarak dönüşüm, kodlama ve testlerde ChatGPT kullanıldı.

Menüdeki 98 ad ve fiyat ilk projeden gelir. Stok, açıklama ve vejetaryen bilgileri eğitim amaçlı örneklerdir. Test komutu `npm test`.

|Yöntem|Yol|Başarı|Hata|
|---|---|---|---|
|GET|/|200|500|
|GET|/api/urunler|200|400, 500|
|GET|/api/urunler/istatistik|200|500|
|GET|/api/urunler/:id|200|400, 404, 500|

API ana sayfasında konsoldan deneyin.

```js
fetch('/api/urunler?kategori=sicak-kahveler&ara=espresso&stokta=true&vejetaryen=true&enFazlaFiyat=80&sirala=fiyat-azalan').then(r=>r.json()).then(console.log)
```
