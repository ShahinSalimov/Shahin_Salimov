# MEH-İnşaat — 7 xidmət sahəsi: səsləndirmə mətni

Video: 38.5 saniyə, 9:16. Altyazı videonun içinə yerləşdirilib və bu mətnlə eynidir.

## ElevenLabs ayarları

- **Voice:** Tural Tahirli (əvvəlki videoda istifadə etdiyin səs)
- **Model:** Eleven Multilingual v2
- **Stability:** 50% · **Similarity:** 75% · **Style:** 20%
- **Ton:** sakit, inamlı, premium. Tələsmədən, hər cümlədən sonra qısa pauza.

## Saniyə-saniyə ssenari

| Zaman | Ekranda | Səsləndirmə (altyazı) |
|---|---|---|
| 0:00 – 0:02 | Qızılı xətlər bina çəkir | Hər böyük iş bir xətlə başlayır. |
| 0:02 – 0:04 | Loqo görünür | MEH-İnşaat: bir şirkət, yeddi xidmət. |
| 0:04 – 0:08 | 01 · Tikinti | Tikinti: layihədən açar təhvilə qədər. |
| 0:08 – 0:12 | 02 · Təmir | Təmir: suvaqdan döşəməyə, hər detal. |
| 0:12 – 0:16 | 03 · Havalandırma | Havalandırma: sex, anbar və ofislər üçün. |
| 0:16 – 0:20 | 04 · Kondisioner | Kondisioner: quraşdırma və texniki baxış. |
| 0:20 – 0:24 | 05 · Elektrik işləri | Elektrik işləri: xətlərdən işıqlandırmaya. |
| 0:24 – 0:28 | 06 · Taxta işləri | Taxta işləri: qapı, mebel və dekor. |
| 0:28 – 0:32 | 07 · İşıq dirəkləri | İşıq dirəkləri: küçə, həyət və parklar. |
| 0:32 – 0:34 | Son loqo | MEH-İnşaat MMC. Bütün işlər bir ünvanda. |
| 0:34 – 0:38 | Telefon nömrəsi | Əlaqə nömrəmiz: sıfır yetmiş, yeddi yüz on bir, iyirmi iki, əlli dörd. |

## ElevenLabs-a yapışdırmaq üçün hazır mətn

Pauzalar `<break>` teqi ilə verilib ki, hər cümlə öz səhnəsinə düşsün.

```
Hər böyük iş bir xətlə başlayır. <break time="0.4s" />
MEH-İnşaat: bir şirkət, yeddi xidmət. <break time="0.6s" />
Tikinti: layihədən açar təhvilə qədər. <break time="1.2s" />
Təmir: suvaqdan döşəməyə, hər detal. <break time="1.2s" />
Havalandırma: sex, anbar və ofislər üçün. <break time="1.2s" />
Kondisioner: quraşdırma və texniki baxış. <break time="1.2s" />
Elektrik işləri: xətlərdən işıqlandırmaya. <break time="1.2s" />
Taxta işləri: qapı, mebel və dekor. <break time="1.2s" />
İşıq dirəkləri: küçə, həyət və parklar. <break time="1.0s" />
MEH-İnşaat MMC. Bütün işlər bir ünvanda. <break time="0.5s" />
Əlaqə nömrəmiz: sıfır yetmiş, yeddi yüz on bir, iyirmi iki, əlli dörd.
```

Daha dəqiq oturması üçün hər sətri ayrıca generasiya edib göndərə bilərsən. Mən hər birini öz saniyəsinə qoyub musiqini səsin altında alçaldaram.

## Yoxlanılmalı

- Xidmətlərin alt bəndləri (məsələn, "Kondisioner: quraşdırma və texniki baxış", "Taxta işləri: qapı, mebel və dekor") mənim fərziyyəmdir. Şirkət bu işləri görmürsə, dəyişək.
