# AI Reklam Kanalı - əməliyyat qaydaları

Bu fayl AI agentinin hər gün istehsala başlamazdan əvvəl ilk oxuduğu iş təlimatıdır.
Nəticə xoşunuza gəlmirsə, kodu yox, bu faylın cümlələrini dəyişin.

## Başlamazdan əvvəl yoxlama

1. `channel.json`, `state.json` və bugünkü tarixli `runs/YYYY-MM-DD/` qovluğunu oxu.
2. Bugünkü slotda (long-form, Shorts) artıq yayımlanmış və ya planlanmış video ID varsa, **yenisini yaratma və dayan.**
3. `production/` içində davam edən generasiya job-u qeyd olunubsa, yenisini göndərmə, nəticəni gözlə və götür.

## Gündəlik istehsalın 7 addımı

1. **Research**: Bugünkü mövzu namizədlərini tap, mənbə URL-lərini və yoxlama vaxtını `runs/YYYY-MM-DD/sources.json` faylına yaz.
2. **Ssenari**: Long-form və Shorts ssenarisini ayrı yaz. Shorts-un ilk 3 saniyəsi sualla və ya konkret səhnə ilə başlasın.
   `channel.json`-dakı qadağan olunmuş ifadələrə və fakt qaydalarına əməl et.
3. **Səs**: `channel.json`-dakı voice_id ilə narration yarat. **Sorğunu göndərən kimi job ID-ni `production/jobs.json` faylına yaz.**
4. **Görüntü**: Səhnə şəkillərini və klipləri yarat. İcazəsi olmayan foto və yayım klipləri işlətmə, mənbəni `rights.json` faylına yaz.
5. **Render**: `scenes.json` (səhnə şəkilləri və müddətlər) + səs + subtitr ilə MP4 hazırla.
   `python3 "${CLAUDE_PLUGIN_ROOT}/scripts/render.py" runs/YYYY-MM-DD/short` əmrindən istifadə etmək olar.
6. **Subtitr və yoxlama**: Subtitr vaxtını real səslə uyğunlaşdır və `/ai-youtube-os:preflight` yoxlamasından keçir.
7. **Yükləmə**: Yalnız `authorization.daily_upload` true olduqda planlı yüklə. Başlığı, təsviri və AI sintetik məzmun bəyanını yoxla.
   **Yalnız Studio-da planlanmış statusu və video ID-ni gözlə görüb təsdiq etdiyin işi tamamlanmış kimi qeyd et.**

## Əməl olunmalı qaydalar (real insidentlərdən çıxarılıb)

- Eyni tarixdə eyni videonu iki dəfə yaratma və yükləmə.
- Narration-u olmayan qaralamanı və audiosu boş olan faylı dərc etmə.
- Shorts subtitrlərini mobil aşağı UI-nin örtməyəcəyi yerdə yerləşdir.
- Əlavə ödəniş, kredit yükləmə və abunəlik dəyişikliyi etmə. Lazım olsa, məbləği və səbəbi insandan soruş.
- Göstəriciləri dərcdən 24 saat, 72 saat və 7 gün sonra qeyd et. Hələ emal olunan dəyəri 0 ilə doldurma.
- Shorts və long-form göstəricilərini qarışdırıb müqayisə etmə. Nümunə 3 videodan azdırsa, nəticə çıxarma.

## Bu həftənin eksperimenti

- (Bir dəfəyə yalnız biri) Məsələn: Shorts-un ilk 3 saniyəsini sual formasına çevirib 3 videonu müqayisə et.
