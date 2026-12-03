# Viral Mechanics — kanal paketi

## 1. Ad və handle

- **Kanal adı:** Viral Mechanics
- **Handle variantları** (bu sıra ilə yoxlayın, YouTube Studio → Customization → Basic info):
  1. `@ViralMechanics`
  2. `@ViralMechanicsHQ`
  3. `@ViralMechanicsTV`
  4. `@TheViralMechanics`
- TikTok və Instagram-da da eyni handle-ı götürün. Bu ad kanalın şablonlarında `@viralmechanics` kimi yazılıb. Başqa variant seçsəniz, şablonlarda yenilənəcək.

> Qeyd: handle-ın boş olub-olmadığını mən yoxlaya bilmirəm.

## 2. Description (kopyala-yapışdır, ~830 simvol)

```
Viral Mechanics breaks down how YouTube, TikTok and Instagram actually work — and how to turn that into views, followers and income.

No hype, no "secret hacks". Just clear, animated explainers on:
• How each algorithm decides what to push
• Hooks, retention and watch time — the numbers that matter
• Monetization: ad revenue, brand deals, affiliate, digital products
• AI tools that cut your content workflow from hours to minutes
• Real systems you can copy for Shorts, Reels and TikToks

New videos every day:
→ Long-form deep dives on one topic, start to finish
→ Shorts with one idea you can use today

If you're a creator, freelancer or small business trying to grow on social media, subscribe and turn on notifications.

Business inquiries: [EMAIL]
```

`[EMAIL]` yerinə iş e-poçtunuzu yazın. Bu ünvan YouTube-da "Contact info" bölməsinə də əlavə olunmalıdır.

## 3. Kanal keywords

YouTube Studio → Settings → Channel → Keywords:

```
how to grow on youtube, youtube algorithm, tiktok algorithm, instagram reels growth, youtube monetization, make money on youtube, make money on tiktok, social media growth, content creator tips, youtube shorts tips, ai tools for creators, faceless youtube, viral video tips, creator economy, social media marketing
```

## 4. Playlist-lər

| Playlist | Təsvir |
|---|---|
| YouTube Mechanics | How the YouTube algorithm, Shorts feed and monetization really work. |
| TikTok Mechanics | Hooks, retention and growth systems for TikTok. |
| Instagram Mechanics | Reels, reach and turning followers into income. |
| Money Mechanics | Ad revenue, brand deals, affiliate and digital products, step by step. |
| AI Creator Stack | AI tools and workflows that make content faster. |
| Shorts | One idea in under 60 seconds. |

## 5. Hazır vizual fayllar (`brand/export/`)

| Fayl | Ölçü | Harada istifadə olunur |
|---|---|---|
| `logo.png` | 800x800 | YouTube profile picture. Tünd variantdır, kiçik ölçüdə ən yaxşı oxunan budur |
| `logo-light.png` | 800x800 | Alternativ: TikTok və ya Instagram üçün açıq variant |
| `banner.png` | 2560x1440 | YouTube banner. Mətn mərkəzdəki 1546x423 safe area-dadır |
| `watermark.png` | 150x150 | YouTube Studio → Customization → Branding → Video watermark |
| `wordmark.png` | 1800x420 | Şəffaf fonlu loqo və ad: video intro/outro, sayt, təqdimatlar |
| `thumb.png` | 1280x720 | Uzun video thumbnail-ı üçün nümunə şablon |
| `short.png` | 1080x1920 | Shorts/Reels/TikTok cover üçün nümunə şablon |

## 6. Brend sistemi

| Element | Dəyər |
|---|---|
| Fon | `#F4F0E8` (krem) |
| Mətn | `#131313` |
| Accent | `#FF5A36` (coral) |
| Blur ləkələr | mint `#CFE6D4`, lilac `#DCCFF6`, peach `#F7E3C2` |
| Başlıq şrifti | Inter Display Black, UPPERCASE, sıx interval |
| İkinci sətir | Instrument Serif Italic. Accent rənglə bir söz vurğulanır |
| Texniki etiketlər | JetBrains Mono, UPPERCASE |
| Motivlər | ağ kartlar, fonda kontur rəqəmlər (01/02/03), aşağıda dalğa xətti, gear + play loqo |

Bütün şriftlər açıq lisenziyalıdır (SIL OFL), kommersiya məqsədilə istifadə etmək olar.

## 7. Yükləmə default-ları

YouTube Studio → Settings → Upload defaults:

- **Category:** Education
- **Language:** English
- **Title** və **Description** şablonu:

```
[Topic] — explained in [X] minutes | Viral Mechanics

[1–2 sentence summary of what the viewer will learn]

Chapters
00:00 Intro
...

Playlists
YouTube Mechanics: [link]
Money Mechanics: [link]

#youtubegrowth #socialmedia #contentcreator
```

- **Altered or synthetic content:** AI voiceover istifadə olunacaq. Real insanı və ya real hadisəni təqlid edən realistik məzmun olmadıqca bu adətən tələb olunmur. Amma qaydaları hər dəfə yükləmə zamanı YouTube-un göstərdiyi izaha görə yoxlayın.

## 8. Fayllar necə yenidən yaradılır

```
cd viral-mechanics/brand/src
node render.js
```

Mətni və rəngləri `assets.html` və `brand.css` fayllarında dəyişib skripti yenidən işə salmaq kifayətdir.
