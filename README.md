# MotiveShade üretim hattı

Konuyu yaz, onay ver, videoyu indir. Uzun video ve Short, İngilizce ve Almanca.

## Yeni bölüm
1. **Issues → New issue.** Başlık `Bölüm: ` ile başlasın, örneğin `Bölüm: Neden esnemek bulaşıcı?` Konuyu Claude seçsin istersen `Bölüm: sen seç`. Her bölüm 8–10 dakikalık bir uzun video ve onun içinden çıkan 2–3 Short olur. Özel isteğin varsa açıklamaya yaz.
2. Claude araştırır, metni ve sahneleri yazar. Türkçe metin ve sahne resimleri aynı sayfaya yorum olarak gelir.
3. Yorum yaz:

| Yorum | Ne olur |
|---|---|
| `onay` | Ses ve videolar GitHub'da üretilir |
| `ses kaggle` | Sesi bu seferlik Kaggle'da üretir, olmazsa kendiliğinden GitHub'a geçer (`onay kaggle` da olur) |
| `düzelt: …` | İsteğine göre taslak yenilenir |
| `devam` | Yarıda kalan yazma işi hemen sürer (yazmasan da saatte bir kendisi dener) |
| `ses` | Ses ve videolar yeniden üretilir |
| `video` | Yalnızca videolar yeniden çizilir |

Açıklamaya kendinden bir cümle yaz (başından geçen bir olay ya da fikrin). Bölüm onun etrafında kurulur ve kanalı benzerlerinden ayırır.

Her bölümde denetlenenler: tek bir hikâye, her cümlede görünen bir olay, en az 6 mekân, en fazla 4 araştırma, son 3 bölümden farklı açılış, son ve gölge rolü, bölüme özel kapak. Taslak sana gelmeden önce bir de eleştirmen turundan geçer.

Hataları sen takip etmezsin:
- Metin kısaysa ya da denetimden geçmezse Claude kendisi düzeltir; sana yalnızca geçen taslak onaya gelir.
- Kullanım sınırı dolarsa ya da Kaggle, GitHub takılırsa `Bekçi` yaklaşık saatte bir bakar ve işi sürdürür.
- Birden çok konu açabilirsin. Sıraya girer, tek tek yazılır.
- Yalnızca 🆘 yorumu görürsen sayfanın bağlantısını Claude'a gönder.

4. "Hazır" yorumundaki bağlantıdan `video-<bölüm>` dosyasını indir, izle, YouTube'a yükle.

Hazır yazılmış bir bölümü üretmek için başlığa klasör adını yaz: `Bölüm: ms01-tickle`.

## Ses nerede üretilir
Varsayılan yer `ayarlar.json` dosyasındadır: `"ses": "github"`. Kalıcı olarak Kaggle'a dönmek için bunu `"kaggle"` yap. Kaggle dosyaları (`kaggle/`, `scripts/kaggle_ses.py`) silinmez: GitHub yolu da aynı defteri ve Kaggle'daki gizli ses örneğini kullanır.

## İndirilen dosyalar
Her yükleme için ayrı klasör vardır: `1-uzun-video`, `2-short-a`, `3-short-b`, `4-short-c`. Her birinin içinde:

| Dosya | Ne işe yarar |
|---|---|
| `video-en.mp4` | YouTube'a yüklenecek video |
| `kapak-ingilizce.png`, `kapak-almanca.png` | Kapak (uzun 1280×720, Short 1080×1920) |
| `metinler.txt` | Kopyalanacak başlık, açıklama, etiketler, sabit yorum; ardından Almancaları |
| `almanca-ses.m4a` | Studio → Diller → Almanca → Dublaj |
| `altyazi-ingilizce.srt`, `altyazi-almanca.srt` | Alt yazılar |

`9-ayri-almanca-kanal`: ekran yazıları da Almanca olan videolar. Yalnızca ayrı bir Almanca kanal açarsan gerekir.

## Bir kez yapılan ayarlar
Settings → Secrets and variables → Actions
- **Secrets:** `CLAUDE_CODE_OAUTH_TOKEN`, `KAGGLE_API_TOKEN`
- **Variables:** `KAGGLE_KULLANICI`; isteğe bağlı `SES_VERISI` (varsayılan `stellarcane-voice`) ve `CLAUDE_MODEL`

Nesne çizimleri: [Fluent Emoji](https://github.com/microsoft/fluentui-emoji), Microsoft, MIT lisansı.
