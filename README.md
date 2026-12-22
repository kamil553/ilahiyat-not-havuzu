# İlimlik — İlahiyat Ders Havuzu

Telefon ve bilgisayarda kullanılabilen, ders bazlı not havuzu prototipi.

## Yerel demoyu açma

Node.js kurulu bir bilgisayarda bu klasörde terminal açıp çalıştır:

```powershell
node server.mjs
```

Sonra `http://localhost:4173` adresini aç. Bu modda eklenen ders ve notlar yalnızca aynı tarayıcıda saklanır. Başka öğrencilere görünmez; tarayıcı verilerini silmek yerel dosyaları kaldırabilir.

PDF işlemleri için tarayıcı `pdf-lib`, Word (.docx) görüntüleme/dönüştürme için Mammoth ve html2canvas kitaplıklarını CDN üzerinden alır; ilk kullanımda internet gerekir. PDF, JPG/PNG el yazısı görüntüsü ve Word (.docx) notları aynı derste yeni bir PDF çıktısında birleştirilebilir. Tek bir görsel veya Word notu da PDF’ye çevrilebilir. Kaynak dosyalar ayrı saklanır.

## Paylaşılan bulut havuzunu açma

1. Supabase projesi oluştur.
2. Supabase SQL Editor’da `supabase/schema.sql` dosyasını çalıştır.
3. Projenin URL’sini ve `anon`/publishable public key değerini `config.js` içindeki alanlara yaz. `service_role` anahtarını tarayıcıya koyma.
4. Uygulamayı bir statik site sunucusunda yayımla. Üyeler uygulama içinden hesap açıp giriş yapabilir.

Bulut modunda dosyalar özel depoda tutulur ve indirme bağlantıları süreli oluşturulur. Veritabanı ve depolama erişimleri SQL’deki RLS kurallarıyla sınırlandırılır. İlk hesap açma sırasında Supabase e-posta doğrulaması isteyebilir.

## Bu prototipte olanlar

- Selçuk Üniversitesi İlahiyat Fakültesi 2026–2027 Güz programındaki ders adları; 1–4. sınıf normal öğretim ve 4. sınıf ikinci öğretim ayrı gösterilir. Programdaki A/B şubeleri aynı ders havuzunu paylaşır.
- Yalnızca ders notu yükleme: el yazısı JPG/PNG, PDF ve Word (.docx).
- Not sahibi, yükleme tarihi ve açıklama gösterimi.
- Ders, not başlığı ve katkı sahibine göre arama.
- Aynı dersten seçilen PDF, JPG/PNG ve Word (.docx) notlarını sıralı şekilde tek PDF yapma; tek el yazısı görselini veya Word dosyasını da PDF’ye çevirme.
- Kaynak yüklemeleri korunur; PDF çıktısı ayrı bir not olarak eklenir.
- Yerel demo veya Supabase üzerinden paylaşılan kullanım.

El yazısı OCR ve yapay zekâ özeti bu ilk prototipe dahil değil. Word (.docx) PDF’ye çevrilirken tarayıcıda sayfa görüntüsü olarak işlenir; bu yüzden Word biçimi ve aranabilir metin birebir korunmayabilir. Word’ün orijinal dosyası ayrıca kalır. Ders adları kullanıcı tarafından verilen 2026–2027 Güz haftalık programından alındı; sonraki dönemler için yeni akademik yıl kataloğu açılmalı. Başkasına ait not yüklenmeden önce paylaşım izni ve üniversite kuralları kontrol edilmeli.
