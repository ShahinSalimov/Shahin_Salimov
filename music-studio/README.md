# Mizrab — AI Music Studio

*Mizrab — tarda səsi doğuran alət. Burada isə səsini mahnıya çevirən studiya.*

Musiqiçilər üçün vahid AI studiya. Musiqiçi aranjman studiyasına getmədən səsini yazır, AI ilə aranjman qurdurur, mix & master edir, MP3 kimi yükləyir və CD-yə yazmaq üçün hazır albom paketi alır.

Bir kod bazası bütün platformalarda işləyir: **Windows, macOS, Linux, Android, iOS**. Tətbiq PWA-dır, yəni brauzerdən "Ana ekrana əlavə et" və ya "Install" ilə adi tətbiq kimi quraşdırılır.

## Demo

- **Canlı demo (GitHub Pages):** https://shahinsalimov.github.io/Shahin_Salimov/
- **Mənbə kod:** https://github.com/ShahinSalimov/Shahin_Salimov/tree/master/music-studio

Demo serversiz işləyir. AI nəticələri nümunə audiodur; Mix & Master, MP3 və CD paketi isə real işləyir. Mikrofon yoxdursa, "Nümunə vokal" düyməsi ilə sınamaq olar.

GitHub Pages-i bir dəfə aktiv etmək lazımdır: repo → **Settings → Pages → Source: GitHub Actions**. Bundan sonra `master`-ə hər push demonu avtomatik yeniləyir (`.github/workflows/mizrab-pages.yml`).

## Studiya xidməti → Mizrab-dakı modul

| Studiyada pul ödənilən xidmət | Mizrab-da | Necə işləyir |
|---|---|---|
| Studiya saatı (vokal yazısı) | **Səs yazısı** | Mikrofon, metronom, 1 taktlıq hazırlıq, səviyyə göstəricisi, dublar |
| Aranjmançı | **Aranjman** | Səs saxlanılır, AI üzərinə band/orkestr qurur (Suno `add-instrumental`). Cover rejimində melodiya yeni stildə yenidən ifa olunur |
| Söz müəllifi | **Söz yazarı** | Mövzudan söz yazır (verse/chorus) və bir kliklə mahnıya ötürür |
| Bəstəkar | **Mahnı yarat** | Söz + stil → vokallı və ya instrumental tam mahnı |
| Müğənni / bek-vokal | **AI vokal** | Hazır minusa (beat-ə) vokal əlavə edir |
| Minus hazırlanması | **Stem ayır** | Vokal + minus, və ya alətlər üzrə 12 stemə qədər |
| Səs rejissoru (mix & master) | **Mix & Master** | Cihazda işləyir, AI krediti xərcləmir: EQ, kompressor, reverb, stereo genişlik, ITU-R BS.1770 LUFS normallaşdırma, lookahead limiter, fade |
| Disk yazılması | **MP3 & CD** | MP3 128/192/320 kbps (ID3 teqləri ilə), WAV 16-bit/44.1 kHz, Audio CD paketi |

Janr seçimlərinə Azərbaycan janrları daxildir: Azərbaycan pop, muğam fusion, toy/oynaq (6/8), rep/meyxana. Tar, kamança, balaban və nağara kimi alətlər də seçilə bilər.

## İşə salma

Node.js 20 və ya daha yeni versiya lazımdır.

```bash
cd music-studio
npm install
```

**Demo rejimi.** AI çağırılmır, kredit xərclənmir, sintetik audio qaytarılır:

```bash
npm run demo
```

**Real AI ilə.** [kie.ai](https://kie.ai) API açarı lazımdır:

```bash
KIE_API_KEY=sizin_acariniz npm start
```

Windows PowerShell-də:

```powershell
$env:KIE_API_KEY="sizin_acariniz"; npm start
```

Sonra brauzerdə `http://localhost:5173` ünvanını açın.

| Dəyişən | Təyinat |
|---|---|
| `KIE_API_KEY` | Kie.ai açarı. Yalnız serverdə saxlanılır, brauzerə heç vaxt getmir |
| `KIE_MOCK=1` | Açar olsa belə demo rejimi |
| `PORT` | Default `5173` |
| `AUDIO_HOSTS` | Audio proxy üçün icazəli domenlər (vergüllə ayrılır) |

## Telefona və kompüterə quraşdırma

PWA kimi quraşdırmaq üçün sayt **HTTPS** üzərində işləməlidir (localhost istisnadır). Serveri istənilən Node hostinqində yerləşdirin (Render, Railway, Fly.io, VPS), sonra:

- **Android (Chrome):** menyu → "Tətbiqi quraşdır" / "Ana ekrana əlavə et".
- **iOS (Safari):** Paylaş → "Ana ekrana əlavə et".
- **Windows / macOS (Chrome, Edge):** ünvan sətrindəki quraşdırma ikonu → "Install".

App Store və Google Play üçün eyni `public/` qovluğu [Capacitor](https://capacitorjs.com) ilə native tətbiqə çevrilir. Bunun üçün kodu dəyişmək lazım deyil.

## CD-yə yazmaq

"MP3 & CD" bölməsində albom yığılır. 80 dəqiqəlik CD üçün müddət göstəricisi var. Sonra ZIP faylı endirilir:

```
Albomun adı/
  wav/01 - Mahni.wav ...   44.1 kHz / 16-bit / stereo, CD sektoruna (588 nümunə) tamamlanıb
  wav/album.cue            treklər, adlar, ifaçı, treklər arası pauza (PREGAP)
  mp3/01 - Mahni.mp3 ...   320 kbps, MP3-CD və maşın üçün
  burn-macos.command       macOS: daxili drutil ilə Audio CD
  burn-linux.sh            Linux: wodim/cdrecord ilə Audio CD
  burn-windows.txt         Windows Media Player və ImgBurn təlimatı
  OXU-MENI.txt
```

Heç bir brauzer CD sürücüsünə birbaşa yaza bilmir; bu, brauzerlərin təhlükəsizlik məhdudiyyətidir. Ona görə Mizrab standartlara uyğun hazır paket yaradır, diskə yazmanı isə əməliyyat sisteminin öz aləti bir kliklə edir. Telefonlarda CD sürücüsü olmur. Telefondan paketi "Paylaş" ilə kompüterə göndərmək lazımdır.

## Arxitektura

```
server.js          Express: Kie.ai proxy (açar gizli qalır), fayl yükləmə, task polling, SSRF-dən qorunan audio proxy
lib/tasks.js       Xidmət → Kie.ai Suno payload çevrilməsi və validasiya
lib/mock.js        Demo rejimi: Kie.ai cavablarını və audionu simulyasiya edir
public/            PWA (framework yoxdur, build addımı yoxdur)
  js/app.js        İnterfeys, səs yazısı, AI tapşırıqları, kitabxana, mix, export
  js/audio.js      Mastering mühərriki, LUFS ölçmə, limiter, WAV, MP3 + ID3
  js/mp3-worker.js MP3 kodlaşdırma ayrıca thread-də (lamejs)
  js/cd.js         Audio CD paketi (CUE, yazma skriptləri)
  js/zip.js        ZIP yazıcı
  js/db.js         IndexedDB: bütün audio cihazda offline saxlanılır
  sw.js            Offline keş
```

AI axını belə işləyir:

1. Audio Kie.ai müvəqqəti yaddaşına yüklənir (24 saat saxlanılır).
2. `createTask` sorğusu göndərilir, nəticə `recordInfo` ilə yoxlanılır.
3. Hazır nəticələr avtomatik cihaza endirilir, çünki Kie.ai linkləri 14 gündən sonra silinir.

Səhifə yenilənəndə yarımçıq qalan tapşırıqlar bərpa olunur.

## Test

```bash
npm test
```

## Qeydlər və məhdudiyyətlər

- AI xidmətləri Kie.ai kreditləri ilə ödənilir. Dəqiq qiymət üçün kie.ai saytına baxın. Mastering, MP3 və CD paketi pulsuzdur, çünki cihazda işləyir.
- Aranjman üçün səs yazısı 8 dəqiqəyə, fayl 25 MB-a qədər ola bilər.
- Kommersiya istifadəsi və hüquqlar Kie.ai və Suno şərtlərinə tabedir. Satışdan əvvəl həmin şərtləri yoxlayın.
- "Mizrab" adının ticarət nişanı kimi qeydiyyatda olub-olmadığı yoxlanılmayıb. Brend kimi istifadədən əvvəl domen və ticarət nişanı yoxlanışı aparın.
