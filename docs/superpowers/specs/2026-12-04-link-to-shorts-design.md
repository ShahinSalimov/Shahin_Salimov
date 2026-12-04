# Link → 3 viral Shorts → YouTube (dizayn)

Tarix: 2026-12-04 · Kanal: https://youtube.com/@viralmechanicshq · Dil: English

## Niyə

Şahin hər gün bəyəndiyi viral YouTube videosunun (adətən Short) linkini telefondan göndərir. Sistem videonun **formatını** analiz edir: hook, templ, struktur, ton, retention texnikaları, başlıq modeli. Sonra həmin formatda **3 orijinal** viral Short hazırlayır. Şahin onlara baxır və bir kliklə YouTube-a yükləyir. Sistem heç bir kompüterdən asılı deyil, telefon dəyişsə də işləyir.

## Məqsədlər

- Telefonda bir səhifə olacaq: link → **Hazırla** → nəticəyə baxış → **YouTube-a yüklə**.
- Bir linkdən **3 Short** hazırlanır (səhifədə 1–3 seçmək olur), hamısı 9:16 formatındadır. **Uzun video yoxdur.**
- Ritm: gündə 1 link, yəni 3 Short. Vaxt sabit deyil, proses link göndəriləndə başlayır.
- Kanalın nişası dəyişkəndir. Mövzu hər dəfə linkdən götürülür. Kanal profili yalnız dili, səsi, vizual stili və CTA-nı saxlayır.
- Hər şey GitHub Actions-da işləyir (public repo, pulsuz). Açarlar GitHub Secrets-də saxlanır.
- Mövcud `youtube-ai-agent` modulları yenidən istifadə olunur.
- Gündəlik xərc (3 Short) ≈ $0.3–0.6.

## Qeyri-məqsədlər və anti-məqsədlər

- Başqasının videosunu, mətnini və ya kadrlarını kopyalamaq olmaz. Yalnız format götürülür. Kopya Short copyright strike gətirir və bu sistemin uğursuzluğu sayılır.
- Avtomatik cədvəl yoxdur: link göndərilməsə, heç nə yaranmır.
- Mövcud lokal brauzer interfeysi silinmir, amma bu axında istifadə olunmur.

## Məhdudiyyətlər

1. **YouTube API kilidi.** Yoxlanmamış Google Cloud layihəsindən `videos.insert` ilə yüklənən videolar "private (locked)" olur. Kilid Google-un pulsuz "YouTube API Services Audit" prosesindən sonra açılır, bu bir neçə həftə çəkir. Audit bitənə qədər səhifə MP4 yükləməyə imkan verir, başlıq, təsvir və teqlər **Kopyala** düyməsi ilə hazır olur, Short YouTube tətbiqində əllə paylaşılır. Auditdən sonra **Yüklə** düyməsi birbaşa public paylaşır.
2. **Refresh token.** Google consent screen "In production" rejimdə olmalıdır. "Testing" rejimində token 7 gündən sonra ölür.
3. **API kvotası.** Gündəlik limit 10 000 unit, bir yükləmə 1600 unit. Gündəlik 3 Short (4800 unit) limitə sığır.
4. **YouTube serverləri bloklaya bilər.** GitHub Actions IP-ləri "not a bot" yoxlaması ala bilər. Analiz əvvəlcə `yt-dlp` metadata və subtitrlər ilə aparılır. Alınmasa YouTube Data API `videos.list` ilə başlıq, təsvir, teqlər, uzunluq və statistika götürülür. Video faylı heç vaxt yüklənmir.
5. **Kie.ai balansı** hazırda ≈ 134 kredit (≈ $0.67). Hook klipi könüllüdür və default olaraq söndürülüb.

## Yanaşmalar (seçim: B)

- A: Birbaşa GitHub saytı → Actions → Run workflow. Telefonda narahatdır, baxış çətindir.
- **B: GitHub Pages-də mobil səhifə və arxada GitHub Actions.** Proses iki kliklə gedir, baxış və kopyalama telefonda olur. Şahin bunu seçdi.
- C: Ayrıca server (Render, Railway). Aylıq ödəniş tələb edir, pulsuz planda render zəifdir. Rədd edildi.

## Dizayn

### Axın

```
Telefon səhifəsi ──workflow_dispatch(url, count=3, notes)──► yt-make.yml
yt-make.yml: analyze → blueprint → 3 ssenari → hər Short: səhnələr → şəkillər → səs → montaj
             → GitHub Release "shorts-<run>" (short1..3.mp4, meta.json)
Telefon səhifəsi: canlı status → baxış, Kopyala, MP4 yüklə
             ──workflow_dispatch(release, privacy)──► yt-publish.yml → YouTube Data API
```

### Komponentlər

- `app/analyze.py`: link → `source.json` (metadata və transcript) → LLM → `blueprint.json`. Blueprint bunları əhatə edir: mövzu, hook tipi və ilk 2 saniyə, beat-lar və onların müddəti, templ (söz/san), ton, retention texnikaları (loop, pattern interrupt, payoff), CTA, başlıq modeli, 3 fərqli bucaq.
- `app/studio.py` CLI-dir:
  - `make --url URL --count 3`: hər bucaq üçün orijinal ssenari yazır, sonra mövcud pipeline-ı 9:16 formatda işə salır (`split_scenes` → `describe_visuals` → `generate_image` → `synthesize` → `render_project` → metadata). Nəticə `dist/` qovluğuna yazılır.
  - `publish --dir dist --privacy private|unlisted|public`: resumable upload edir, `#Shorts` əlavə olunur, `containsSyntheticMedia=true` göndərilir.
- `app/youtube.py`: refresh token axını, `videos.insert` (resumable), `videos.list`. Asılılıq yalnız `httpx`-dir.
- `media.synthesize`-a yeni provider: **OpenAI TTS** (`gpt-4o-mini-tts`). Emotion tag-lar mətndən çıxarılır və ton kimi `instructions` sahəsinə ötürülür.
- `channels/default.json`: dil English, ton "punchy, viral, no filler", vizual stil (realistic cinematic, vertical), səs, CTA, sabit teqlər. Nişa saxlanmır.
- Shorts render: burned-in böyük altyazı (mərkəzdə, 2–4 söz), hər səhnə 1 cümlə, sürətli Ken Burns, sərt kəsimlər. Uzunluq linkdəki videoya uyğunlaşdırılır, 15–58 san aralığında.
- `.github/workflows/yt-make.yml` (inputs: `url`, `count`, `notes`) və `.github/workflows/yt-publish.yml` (inputs: `release`, `privacy`). Ubuntu, Python 3.11, ffmpeg.
- `studio-web/index.html` tək fayldır, GitHub Pages ilə paylaşılır və PWA kimi ana ekrana əlavə olunur. Fine-grained GitHub token (yalnız bu repo, Actions: write, Contents: write) telefonun `localStorage`-ında saxlanır.

### Xərc (gündə 3 Short)

Şəkillər ≈ 30 × $0.016 = $0.5, TTS ≈ $0.03, LLM ≈ $0.05. Cəmi ≈ $0.6 gündə, ≈ $18 ayda. Kie hook klipi əlavə ≈ $0.3/klip, default olaraq söndürülüb.

### Secrets

`OPENAI_API_KEY` (mütləq), `DEEPSEEK_API_KEY`, `KIE_API_KEY` (könüllü), `YT_CLIENT_ID`, `YT_CLIENT_SECRET`, `YT_REFRESH_TOKEN`.

### Səhvlər

- Analiz alınmasa axın dayanmır: blueprint başlıq və təsvir əsasında qurulur, səhifədə xəbərdarlıq çıxır.
- Bir Short alınmasa digərləri davam edir. Səhifə hansının alınmadığını göstərir.
- Publish xətası olarsa (kvota, token) Short Release-də qalır, yenidən **Yüklə** basmaq olar.

### Testlər

- Demo rejimdə (API-siz) `make` uçdan-uca işləyir və 3 MP4 yaradır.
- `youtube.py` mock HTTP ilə test olunur.
- `analyze.py` saxlanmış nümunə JSON ilə test olunur.

## Claude-un seçimləri

- İlkin baxış üçün GitHub Release istifadə olunur, çünki artifact zip formatındadır və telefonda baxmaq çətindir. Repo public olduğu üçün Release-dəki fayllar link olan hər kəsə açıqdır. Paylaşımdan sonra Release avtomatik silinir.
- Default LLM `gpt-4.1-mini`-dir: bir OpenAI açarı ilə hər şey işləyir.

## Şahindən (bir dəfəlik)

1. Google Cloud: layihə, YouTube Data API v3, OAuth client, consent "In production", OAuth Playground ilə refresh token. Addım-addım bələdçi repoda olacaq.
2. YouTube API Audit formu (public avtomatik yükləmə üçün).
3. Secrets-ləri əlavə etmək və GitHub Pages-i aktiv etmək.
4. Fine-grained GitHub token yaradıb səhifəyə bir dəfə yazmaq.
