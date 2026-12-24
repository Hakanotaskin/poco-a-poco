# 🇪🇸 DuoEspañol

Duolingo İngilizce → İspanyolca kursuna (Section 1, Unit 1–10) uyumlu, mobil öncelikli ve çevrimdışı çalışabilen **kelime, cümle ve telaffuz tekrar uygulaması** (PWA).

## Özellikler
- **Kartlar (Flashcards):** 3D çevrilebilir kartlar, tek elle kaydırma (swipe), eril (`el`) / dişil (`la`) renk kodlaması, normal + 🐢 yavaş İspanyolca telaffuz, fiillerde `yo/tú/él` çekim kutusu ve eller serbest **Dinle & Tekrarla** modu.
- **Pratik (Duolingo Tarzı Sorular):** Cümle içi boşluk doldurma, dinle & seç, çeviri, eşleştirme, `á é í ó ú ñ ¿ ¡` tuş çubuklu yazma ve opsiyonel mikrofonla telaffuz kontrolü.
- **Üniteler & Sözlük:** Section 1 (Unit 1–10) ünite yönetimi (varsayılan Unit 1–8 açık), arama, tekil kelime ekleme, Duolingo CSV/JSON içe aktarma ve JSON yedekle/geri yükle.
- **Akıllı Tekrar (SM-2 SRS):** Unuttuğun kelimeleri daha sık öne çıkarır ve "Bugün Kurtar" listesinde toplar.

## GitHub Pages ile Yayınlama (3 Adım)
1. GitHub'da yeni bir repo oluştur (ör. `duo-espanol`) ve bu projeyi `main` dalına gönder:
   ```bash
   git remote add origin https://github.com/<KULLANICI_ADIN>/duo-espanol.git
   git branch -M main
   git push -u origin main
   ```
2. GitHub repo ayarlarında **Settings → Pages → Build and deployment → Source** kısmını **GitHub Actions** olarak seç.
3. `.github/workflows/deploy.yml` otomatik çalışır ve birkaç saniye içinde siten `https://<KULLANICI_ADIN>.github.io/duo-espanol/` adresinde yayına girer.

## iPhone'a Uygulama Gibi Ekleme (PWA)
Safari ile siteni aç → alttaki **Paylaş** butonuna dokun → **Ana Ekrana Ekle** seç. Tam ekran ve çevrimdışı uygulama gibi açılır.

## Yerel Geliştirme
```bash
npm install
npm run dev      # geliştirme sunucusu
npm test         # birim testleri
npm run build    # üretim derlemesi
```
