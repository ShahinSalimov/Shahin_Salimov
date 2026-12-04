# Viral Factory

Viral olmuş videonu (link və ya fayl) verirsiniz. Claude onu analiz edir, formatın niyə işlədiyini çıxarır və həmin formatda **orijinal** videolar hazırlayır: hər dəfə yeni ideya, yeni mətn, öz vizualı və öz səsi ilə. Hazır videolar 30 günlük plana (məs. gündə 2 short + həftədə 2 uzun video) yerləşdirilir və YouTube-a təyin olunmuş vaxtla yüklənir.

**VPS, server və ya aylıq paket lazım deyil.** Proqram öz kompüterinizdə işləyir. Videolar YouTube-a `private` + `publishAt` ilə yüklənir, yəni yayım saatı gələndə videonu YouTube özü açır. Kompüterinizin 7/24 açıq qalması lazım deyil.

```
Viral video (link / fayl) → kadrlar → Claude analizi (format, hook, niyə viral olur)
   → Stil → Claude yeni ideyalar yazır (təkrar yoxlanılır) → proqram videonu render edir (MP4 + səs)
   → Aylıq plan (slotlar) → YouTube API (scheduled) və ya YouTube Studio üçün qovluq
```

## Transkriptdəki sistemdən fərqi

| Videodakı sistem | Viral Factory |
|---|---|
| Pullu VPS + Claude Code serverdə 7/24 | Öz kompüteriniz, istədiyiniz vaxt açırsınız |
| Videolar serverdə dayanmadan çıxır | Lazım olan qədər çıxır: proqram planda neçə boş slot olduğunu hesablayır |
| Yayım üçün ayrıca qurulum | YouTube-un öz "scheduled publish" funksiyası |
| Claude hər stil üçün kod yazır | Eyni: 3 hazır stil + Claude Code yeni stil üçün kod (plugin) yaza bilir |

## Hazır stillər

| Stil | Nə çıxır | Format |
|---|---|---|
| `physics` | Fırlanan halqalarda top: halqa qırma (escape), rəng yarışı (race), hər zərbədə ikiləşmə (split), böyümə (grow). Hər toqquşmada not səslənir. | Short |
| `kinetic` | Motivasiya / qısa hekayə: sözlər səslə sinxron çıxır, açar sözlər rəngli, hərəkətli fon | Short + uzun |
| `explainer` | 8-bit izah: "soyuducu necə işləyir" və s., piksel ikonlar, səs + chiptune musiqi | Short + uzun |

Bunlardan heç biri uyğun gəlmirsə (referansda başqa vizual mexanika varsa), Claude Code rejimində Claude həmin format üçün yeni render kodu yazır və onu sınaqdan keçirir (`data/plugins/`).

Realistik AI videoları (Kling, Seedance və s.) bu proqrama daxil deyil. Onlar üçün qonşu qovluqdakı `youtube-ai-agent` var.

## 1. Quraşdırma (bir dəfə)

1. **Python 3.10+**: https://www.python.org/downloads/ (Windows-da "Add Python to PATH" seçin)
2. **ffmpeg**: Windows `winget install Gyan.FFmpeg`, Mac `brew install ffmpeg`
3. **Claude Code** (tövsiyə olunur, Claude Pro/Max abunəliyi ilə işləyir, API açarı lazım deyil):
   ```bash
   npm install -g @anthropic-ai/claude-code
   ```
   Sonra terminalda bir dəfə `claude` yazıb hesabınıza daxil olun. (npm üçün Node.js lazımdır: https://nodejs.org)
4. Proqramı işə salın: Windows-da `start.bat`, Mac/Linux-da `./start.sh`. Brauzer açılır: http://127.0.0.1:8770

### "Beyin" rejimləri (Ayarlar)

| Rejim | Xərc | Necə işləyir |
|---|---|---|
| **Claude Code** | Claude abunəliyinizin limitindən gedir | Proqram `claude -p` çağırır. Limit dolsa, 30 dəqiqə gözləyib davam edir. Yeni stil kodu (plugin) yalnız bu rejimdə yazılır |
| **Manual** | Tam pulsuz | Panel prompt-u göstərir, siz onu claude.ai-yə yapışdırırsınız, JSON cavabı geri yapışdırırsınız. Bir dəfəyə 5 video ideyası alınır |
| **Anthropic API** | Token başına ödəniş | API açarı ilə |

Səsləndirmə **edge-tts** ilə pulsuzdur (Microsoft Edge səsləri, açar lazım deyil). Ayarlarda səsi seçin: `en-US-GuyNeural`, `az-AZ-BabekNeural`, `tr-TR-AhmetNeural` və s. Səs servisi əlçatan deyilsə, video səssiz (yalnız mətn və musiqi ilə) render olunur.

## 2. İstifadə

1. **Referanslar**: viral videonun linkini yapışdırın və ya faylı seçin. "Nəyi bəyəndiniz" xanasına istiqamət yazın, məs. *"maşınların necə işlədiyini izah etsin, hər videoda başqa maşın"*. Instagram/TikTok linkləri bəzən giriş tələb edir. Belə olsa, videonu yükləyib fayl kimi əlavə edin.
2. Claude analiz edir → **Stillər** tabında yeni stil yaranır və 1 nümunə video hazırlanır.
3. **Videolar**: nümunəyə baxın. Bəyənmədinizsə, stilin "Əlavə göstəriş" xanasına yazın (məs. *"sayğacı göstərmə, daha çox maraq oyatsın"*) və **1 nümunə video** basın.
4. **Plan**: başlama tarixi, gün sayı (30), short saatları (`10:00, 19:00`), uzun video günləri və saatı. Proqram neçə video çatışmadığını göstərir.
5. **Çatışmayan videoları hazırla**: aktiv stillər növbə ilə ideya yazır və render edir. Və ya **Panel → Avtopilot**: proqram açıq olduqca plan özü dolur.
6. **Hazır videoları plana yerləşdir**: hər video boş slotu alır, eyni stil ardıcıl iki dəfə düşmür.
7. **Yayım**: aşağıdakı iki yoldan biri.

Bir neçə stil eyni vaxtda aktiv ola bilər (məs. top + motivasiya + 8-bit). Proqram onları növbə ilə istehsal edir. Bütün ideyalar `data/history.json`-da saxlanılır və Claude-a "bunları təkrarlama" kimi verilir.

## 3. Yayım

### Yol 1: YouTube API (avtomatik, scheduled)

1. https://console.cloud.google.com → yeni layihə.
2. **APIs & Services → Library → YouTube Data API v3 → Enable**.
3. **OAuth consent screen**: User type `External`, tətbiq adı, e-poçt. **Test users**-ə öz Google hesabınızı əlavə edin.
4. **Credentials → Create credentials → OAuth client ID → Desktop app** → JSON faylını yükləyin.
5. Panel → **Yayım** → faylı seçin → **YouTube hesabını qoş** (brauzerdə Google icazəsi açılır).
6. **Planlanmış videoları indi yüklə** və ya Avtopilotda "avtomatik yüklə" seçin.

**Vacib məhdudiyyətlər (Google qaydaları):**
- **Audit olunmamış API layihəsi** ilə yüklənən videoları YouTube "private" rejimdə kilidləyir və onlar avtomatik yayımlanmır. Bunu açmaq üçün Google-a pulsuz **YouTube API Services audit** müraciəti göndərilir (Google Cloud → YouTube Data API → "Quota extension / audit" forması). Cavab bir neçə həftə çəkə bilər. Audit gələnə qədər **Yol 2**-dən istifadə edin.
- OAuth tətbiqi "Testing" statusundadırsa, giriş icazəsi təxminən 7 gündən bir bitir. Belə olanda **YouTube hesabını qoş** düyməsini yenidən basın.
- Gündəlik kvota 10 000 vahiddir, bir yükləmə ≈ 1 600 vahid, yəni **gündə ≈ 6 video**. Proqram limiti sayır və qalanını növbəti gün yükləyir. Gündə 2 short planı üçün proqramı 2–3 gündən bir açmaq kifayətdir (videolar yayım vaxtından əvvəl yüklənməlidir).

### Yol 2: YouTube Studio (API-siz, ən sadə)

**Planlanmış videoları qovluğa ixrac et** → `output/studio/<tarix>/` qovluqları yaranır: hər videonun yanında başlıq, təsvir, teqlər və yayım vaxtı olan `.txt`, üstəlik ümumi `schedule.csv`.
YouTube Studio → **Create → Upload videos** (bir dəfəyə 15 fayl) → hər video üçün mətni yapışdırın → **Visibility → Schedule** → tarixi və saatı qoyun. Bir həftəlik video ≈ 10–15 dəqiqə vaxt aparır.

## 4. Telefondan izləmək

Eyni Wi-Fi şəbəkəsində:
```bash
VF_HOST=0.0.0.0 VF_PASSWORD=sizin_sifre python run.py
```
Telefonda `http://<kompüterin-IP-si>:8770` açın və şifrəni yazın. (Windows: `set VF_HOST=0.0.0.0` və `set VF_PASSWORD=...`, sonra `python run.py`.)

## 5. Monetizasiya və müəllif hüququ

- Referans video yalnız analiz üçündür. Onun kadrları, musiqisi, mətni yeni videoya düşmür. Musiqi və səs proqramda sintez olunur.
- YouTube-un **"inauthentic content"** (əvvəlki adı "repetitious content") qaydasına görə şablonla kütləvi istehsal olunan, bir-birinə çox oxşar videolar monetizasiyadan çıxarıla bilər. Ona görə: bir neçə stili növbə ilə işlədin, stil göstərişlərini vaxtaşırı yeniləyin, zəif videoları silin (Videolar → Sil).
- Faktlar (8-bit izah videoları) Claude tərəfindən yazılır. Yayımdan əvvəl göz gəzdirin.

## Texniki məlumat

- `factory/` — beyin (`brain.py`), referans emalı, render modulları (`renderers/`), plan (`planner.py`), yayım (`publish.py`), arxa fon işçisi (`worker.py`).
- `app/` — FastAPI panel. `data/` — ayarlar, stillər, videolar, ideya tarixçəsi, YouTube tokeni (heç kimə göndərməyin). `output/videos/` — hazır MP4-lər.
- Render sürəti (720p, adi noutbuk): 30–45 san short ≈ 10–15 san, 5–6 dəq uzun video ≈ 1 dəq. 1080p təxminən 2 dəfə yavaşdır.
- Test (API və şəbəkə olmadan, manual rejimdə tam axın): `python -m pytest -q`
