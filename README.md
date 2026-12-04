# HR Export Studio — Aday Profili ve CSV Export Demo

React + TypeScript tabanlı, JSON aday verilerinden isimli/anonim PDF profili ve CSV çıktısı üreten bağımsız demo.

## Gereksinimler
- Node.js 20 veya üzeri
- npm

## Kurulum
```bash
npm install
npm run dev
```
Vite terminalde yerel adresi gösterecektir (genellikle http://localhost:5173).

## Üretim derlemesi
```bash
npm run build
npm run preview
```

## Özellikler
- JSON örnek aday verisi
- İsimli ve anonim profil modu
- PDF önizleme ve indirme (`@react-pdf/renderer`)
- Firma adı, logo metni ve kurumsal renk ayarı
- CSV dışa aktarma (UTF-8 BOM ve CSV formula injection önlemi)
- Türkçe/Almanca karakterler için Unicode font kaydı

## Font notu
Demo, PDF tarafında Noto Sans fontunu Google Fonts CDN üzerinden yüklemeyi dener. Üretim tesliminde font dosyalarının lisans koşulları kontrol edilerek `public/fonts/` içine yerel olarak eklenmesi önerilir. Çevrimdışı kullanım için NotoSans-Regular.ttf ve NotoSans-Bold.ttf dosyalarını `public/fonts/` altına koyup `src/pdf/CandidateDocument.tsx` içindeki font URL'lerini `/fonts/...` olarak güncelleyin.

## Anonim profil hakkında
Anonimleştirme, PDF/CSV üretiminden önce ayrı bir dönüştürme fonksiyonuyla yapılır. İsim, iletişim, adres ve doğrudan kişisel bağlantı alanları çıkarılır. Gerçek sistemde JSON şeması ve dolaylı tanımlayıcı alanlar (ör. çok spesifik lokasyon/proje adı) işverenle birlikte netleştirilmelidir.

## CSV güvenliği
Hücre başında `=`, `+`, `-`, `@`, tab veya satır başı bulunan değerler Excel formül enjeksiyonuna karşı güvenli biçimde kaçışlanır. CSV UTF-8 BOM ile indirilir.

## Kapsam
Bu depo, entegrasyona hazır bağımsız bir örnek modüldür. Gerçek aday verileri, kurumsal tasarım kılavuzu ve nihai anonimleştirme kuralları müşteri tarafından sağlanmalıdır.
