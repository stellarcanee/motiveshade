# MotiveShade üretim hattı

Konuyu yaz, onay ver, videoyu indir. Uzun video ve Short, İngilizce ve Almanca.

## Yeni bölüm
1. **Issues → New issue.** Başlık `Bölüm: ` ile başlasın, örneğin `Bölüm: Neden esnemek bulaşıcı?` Konuyu Claude seçsin istersen `Bölüm: sen seç`. Her bölüm 8–10 dakikalık bir uzun video ve onun içinden çıkan 2–3 Short olur. Özel isteğin varsa açıklamaya yaz.
2. Claude araştırır, metni ve sahneleri yazar. Türkçe metin ve sahne resimleri aynı sayfaya yorum olarak gelir.
3. Yorum yaz:

| Yorum | Ne olur |
|---|---|
| `onay` | Kaggle sesi, GitHub videoları üretir |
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

## İndirilen dosyalar
| Dosya | Ne işe yarar |
|---|---|
| `…-long-en.mp4`, `…-short-a-en.mp4` | YouTube'a yüklenecek videolar |
| `…-almanca-ses.m4a` | Studio → Diller → Almanca → Dublaj |
| `…-de.mp4` | Tamamen Almanca sürüm |
| `….srt` | Alt yazılar, iki dilde |
| `kapak-en.png`, `kapak-de.png` | Kapak |
| `youtube-metinleri.md` | Başlık, açıklama, kaynaklar, etiketler |

## Bir kez yapılan ayarlar
Settings → Secrets and variables → Actions
- **Secrets:** `CLAUDE_CODE_OAUTH_TOKEN`, `KAGGLE_API_TOKEN`
- **Variables:** `KAGGLE_KULLANICI`; isteğe bağlı `SES_VERISI` (varsayılan `stellarcane-voice`) ve `CLAUDE_MODEL`

Nesne çizimleri: [Fluent Emoji](https://github.com/microsoft/fluentui-emoji), Microsoft, MIT lisansı.
