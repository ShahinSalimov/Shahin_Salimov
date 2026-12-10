# social-autopilot

Bir Instagram və bir TikTok hesabına planlaşdırılmış avtomatik paylaşım. Pulsuzdur: server yoxdur, GitHub Actions hər 30 dəqiqədən bir işə düşür.

## Necə işləyir

1. `queue.json` faylı növbədir. Hər element bir paylaşımdır (hesab, video linki, caption, vaxt).
2. Workflow (`.github/workflows/social-autopilot.yml`) hər 30 dəqiqədən bir `src/run.ts`-i işə salır.
3. Vaxtı çatmış `pending` elementlər paylaşılır. Nəticə `queue.json`-a yazılır və repoya commit olunur.
4. Xəta olsa, 3 dəfəyə qədər yenidən cəhd edilir. Sonra status `failed` olur və workflow qırmızı olur (GitHub sizə email göndərir).

Status-lar: `pending`, `publishing`, `posted`, `failed`.
`publishing` ilişib qalıbsa, əvvəlki işləmə paylaşım zamanı dayanıb. Dublikat olmasın deyə sistem onu özü təkrar etmir. Hesabı yoxlayın və statusu əllə `posted` və ya `pending` edin.

## Növbəyə paylaşım əlavə etmək

`queue.example.json` formatına baxın. Qaydalar:
- `videoUrl` açıq `https://` linki və birbaşa `.mp4` olmalıdır (Google Drive "paylaş" linki işləmir).
- `scheduledAt` ofsetlə yazılır: `2026-12-12T19:00:00+04:00`.
- `id` unikal olmalıdır.
- Hər platforma üçün ayrı sətir yazın ki, caption fərqli ola bilsin.

## Bir dəfəlik qurulum

GitHub repo: Settings, Secrets and variables, Actions.

| Secret | Nədir |
|---|---|
| `IG_USER_ID` | Instagram Business/Creator hesabının Graph API ID-si |
| `IG_ACCESS_TOKEN` | Meta Graph API uzunmüddətli token (`instagram_content_publish` icazəsi) |
| `TIKTOK_ACCESS_TOKEN` | TikTok Content Posting API token (`video.publish` icazəsi) |

Variable (istəyə bağlı): `TIKTOK_PRIVACY` (`SELF_ONLY` standartdır, `PUBLIC_TO_EVERYONE`).

Önəmli:
- Instagram: hesab Business və ya Creator olmalı, Facebook Page ilə bağlı olmalıdır. Uzunmüddətli token təxminən 60 gündən sonra bitir, yeniləmək lazımdır.
- TikTok: təsdiqlənməmiş (unaudited) tətbiqlərin paylaşımları private qala bilər. `PULL_FROM_URL` üçün videonun domeni TikTok developer panelində təsdiqlənməlidir. Bu qaydaları mən real hesabla yoxlamamışam. Tətbiq sənədlərinə baxın.
- GitHub-un `schedule` trigger-i yalnız repo-nun default branch-ında işləyir. Bu iş indi feature branch-dadır, ona görə default branch-a merge olunana qədər avtomatik işə düşməyəcək. Əl ilə test üçün Actions bölməsində "Run workflow" və `dry_run` istifadə edin.
- Cron gecikə bilər (yüklənmə zamanı bir neçə dəqiqə).

## Lokal yoxlama

```bash
cd social-autopilot
npm test                 # 9 test, API-lər mock-dur
DRY_RUN=1 node src/run.ts  # heç nə göndərmir, nəyin paylaşılacağını yazır
```

Node 22.18+ lazımdır (TypeScript birbaşa işləyir, build yoxdur).

## Hələ olmayanlar

Şərhlərə avtomatik cavab, analitika hesabatı, videonun avtomatik yüklənməsi. Bunlar növbəti mərhələdir.
