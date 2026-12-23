# Tabakla

- **Canlı site:** https://tabakla.ummugulsumdiler.com
- **GitHub deposu:** https://github.com/umglsmdlr/tabakla

CEN303 Web Mobil Programlama final projesi · Ümmügülsüm Diler · 231401027

## Sitenin amacı

Tabakla, diyet yapan biri için "bugün ne yesem?" sorusuna tabak tabak cevap veren bir sitedir. Her öğün için kolay hazırlanan, dengeli tabak fikirleri gösterir. Tabak fotoğrafının üzerine gelince tabaktaki besinlerin adı ve gramı görünür. Kullanıcı boyunu, kilosunu ve hareket düzeyini girerek günlük enerji ve makro hedeflerini hesaplayabilir; tabakların porsiyonları bu hedeflere göre ayarlanır. Beğendiği tabakları favorilerine ekleyip bir günlük plan kurabilir.

Site yalnızca HTML, CSS ve JavaScript ile yazıldı; çerçeve ya da kütüphane kullanılmadı (yalnızca Google Fonts).

## Sayfalar

| Sayfa | Dosya | Ne yapar |
|---|---|---|
| Ana sayfa | `index.html` | Tanıtım, kişisel hedef hesaplama formu, hedefe uygun tabak önerileri, öğün sekmeleri |
| Tabaklar | `tarifler.html` | Tüm tabakların listesi; arama, öğün, beslenme tarzı ve kalori filtresi, favoriler |
| Tabak detayı | `tarif.html` | Tabak fotoğrafı ve besin işaretleri, besin değerleri, malzemeler, yapılışı, alternatifler |
| Planım | `planim.html` | Kahvaltı, öğle, akşam ve ara öğünden bir günlük plan; günlük hedefe göre ilerleme |
| İletişim | `iletisim.html` | Doğrulamalı iletişim formu; mesaj e-postaya gönderilir |

## Klasör yapısı

```
index.html, tarifler.html, tarif.html, planim.html, iletisim.html
data.json            tabak ve besin verisi
css/style.css        tek stil dosyası
js/                  sayfa ve ortak betikler
img/                 logo ve tabak fotoğrafları
```

## Gereksinimlerin karşılandığı yerler

### HTML

| Gereksinim | Yer |
|---|---|
| En az 3 sayfa ve ortak menü | 5 sayfa; menü örneği `index.html`, 24. satır (tüm sayfalarda aynı) |
| Anlamsal etiketler | `index.html`: header 18, nav 24, main 44, footer 263; `tarif.html`: article 55 |
| meta viewport | Tüm sayfalarda 5. satır |
| Doğrulama nitelikli form | `iletisim.html` 56: `required`, `minlength="2"` (60), `type="email"` (65) |
| Anlamlı alt metni | Örnek `index.html` 21; tabak fotoğraflarının alt metni besinlerden üretilir (`js/plate-photo.js` 95) |

### CSS (`css/style.css`)

| Gereksinim | Satır |
|---|---|
| CSS değişkenleri (`:root`) | 20 |
| Flexbox | 261 (`.header-inner`) |
| Grid | 1104 (`.card-grid`) |
| Medya sorguları (telefon → tablet → masaüstü) | 2721 (640px), 2774 (960px) |
| Mobilde açılıp kapanan menü | 291 (`.site-nav`), 304 (`.site-nav.is-open`) |
| Geçiş ve animasyon | transition 95, `@keyframes` 505 |
| `:hover` ve `:focus` | 139 ve 188 (`:focus-visible`) |
| Karanlık tema | 56 (`.theme-dark`) |

### JavaScript

| Gereksinim | Yer |
|---|---|
| Harici .js, satır içi olay yok | Tüm betikler `js/` klasöründe; HTML'de `onclick` gibi nitelik yok |
| addEventListener ile en az 3 olay | click `js/main.js` 23; submit `js/contact.js` 211; input `js/recipes.js` 115; change `js/recipes.js` 120; keydown `js/plate-photo.js` 210 |
| createElement ile dinamik oluşturma | `js/data.js` 167 (`createRecipeCard`) |
| Arama ve filtreleme | `js/recipes.js` 41 (`matchesQuery`), 56 (`getFilteredRecipes`) |
| classList ile görünüm değiştirme | Menü `js/main.js` 17; karanlık mod `js/main.js` 55 |
| fetch ve async/await | `js/data.js` 54-56 (`data.json` okunur) |
| Yükleniyor ve hata durumları | `js/data.js` 236 (`showStatus`); kullanımı `js/recipes.js` 177 ve 193 |
| localStorage | Tema `js/main.js` 57; favoriler `js/data.js` 104-114; form taslağı `js/contact.js` 96 |
| Formda JS doğrulaması (preventDefault) | `js/contact.js` 212; profil formu `js/profile.js` 168 |
| Hata mesajı alanın yanında | `js/contact.js` 68 (`validateField` 74) |
| Başarılı gönderimde geri bildirim | `js/contact.js` 233-234 |
| Kullanıcı girdisi textContent ile | `js/contact.js` 233; projede `innerHTML` hiç kullanılmadı |

## Kullanılan veri ve API

- **data.json:** Tabaklar, besinler ve öğünler bu dosyada tutulur ve `fetch` ile okunur. Site dosyadan (file://) açıldığında tarayıcı fetch'e izin vermediği için aynı veri `js/data-yedek.js` dosyasından okunur.
- **Web3Forms** (https://web3forms.com): İletişim formundaki mesajlar bu servisle e-postaya gönderilir. Koddaki Web3Forms erişim anahtarı gizli bir anahtar değildir; Web3Forms bu anahtarı tarayıcıda açıkça kullanılmak üzere verir ve anahtar yalnızca mesajların hangi e-posta adresine iletileceğini belirler.

## Ekran görüntüleri

| Sayfa | Telefon | Masaüstü |
|---|---|---|
| Ana sayfa | <img src="img/ekran/index-telefon.jpg" width="200" alt="Ana sayfa, telefon görünümü"> | <img src="img/ekran/index-masaustu.jpg" width="480" alt="Ana sayfa, masaüstü görünümü"> |
| Tabaklar | <img src="img/ekran/tarifler-telefon.jpg" width="200" alt="Tabaklar, telefon görünümü"> | <img src="img/ekran/tarifler-masaustu.jpg" width="480" alt="Tabaklar, masaüstü görünümü"> |
| Tabak detayı | <img src="img/ekran/tarif-telefon.jpg" width="200" alt="Tabak detayı, telefon görünümü"> | <img src="img/ekran/tarif-masaustu.jpg" width="480" alt="Tabak detayı, masaüstü görünümü"> |
| Planım | <img src="img/ekran/planim-telefon.jpg" width="200" alt="Planım, telefon görünümü"> | <img src="img/ekran/planim-masaustu.jpg" width="480" alt="Planım, masaüstü görünümü"> |
| İletişim | <img src="img/ekran/iletisim-telefon.jpg" width="200" alt="İletişim, telefon görünümü"> | <img src="img/ekran/iletisim-masaustu.jpg" width="480" alt="İletişim, masaüstü görünümü"> |

## Yapay zekâ kullanım beyanı

Bu projede iki yapay zekâ aracı kullanılmıştır: Claude (Anthropic, Claude Code) ve Google Gemini.

- **Nerede:** HTML, CSS ve JavaScript dosyalarının yazımı; tabak tariflerinin, besin değerlerinin ve besin işaretlerinin `data.json` dosyasına eklenmesi; simgeler ve animasyonlar; tarayıcı testleri, ekran görüntüleri ve bu README'nin taslağı Claude Code ile yapıldı. Tabak fotoğrafları Google Gemini'nin görsel üretme özelliğiyle üretildi.
- **Nasıl:** Ödev belgesindeki gereksinimleri ve kendi isteklerimi vererek siteyi adım adım oluşturttum. Her değişikliği tarayıcıda deneyip kontrol ettim, beğenmediğim yerleri değiştirttim; commit'leri inceleyip onaylayarak attım.
- **Bana ait olanlar:**
  - Sitenin konusu (diyet tabağı fikirleri), adının seçimi ve sayfaların neler içereceği.
  - Tasarım yönü: toz pembe tema, gerçek tabak fotoğrafları, fareyle besinleri gösterme, kişiye özel kalori hesaplama.
  - Tabak fotoğraflarının oluşturulması: Her tabağı Gemini'de kendim ürettim. Tüm tabakların aynı tabak ve zeminde görünmesi için ortak bir başlangıç metni kullandım. Beğenmediğim görselleri yeniden ürettim ve her tabak için en iyi sürümü seçtim.
  - Tariflerin araştırılması: Siteye eklenen tarifleri, malzemelerini ve besin değerlerini ayrıntılı olarak araştırıp kontrol ettim. Hangi tarifin ekleneceğine ben karar verdim ve gerektiğinde düzelttirdim.
  - Sitenin yayına alınması: Cloudflare Pages projesini oluşturup GitHub deposuna bağladım.
  - Bu beyanın son hâli.

Hazır şablon ya da başka bir projeden kopyalanmış kod kullanılmamıştır.
