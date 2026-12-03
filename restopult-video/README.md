# Restopult — 35 san motion design reklamı (Remotion)

9:16, 1080x1920, 30 fps, 35 san. Referans: 3D "tactile UI" üslubu (qatlı kartlar, status lentləri, toggle, ikon düymələr, mis valyuta simvolları, pəncərə kölgəsi).

## Render
```bash
npm i
./tools/master.sh                # musiqi + SFX sintez və mastering
npx remotion render Restopult out/restopult-35s.mp4
```

## Səhnələr (saniyə)
| Vaxt | Səhnə | Fayl |
|---|---|---|
| 0–4 | Qatlı kart: "Aktiv sifarişlər 28" sayğac | scenes1.tsx `S1Hero` |
| 4–8 | Status lentləri çevrilir (Yeni, Hazırlanır, Gecikir…) | `S2Status` |
| 8–12 | Taxta lövhə, "Restopult" başlıq, rulon zolaqlar açılır | `S3Board` |
| 12–17 | Sifariş kartları basılır → "HAZIR" pill | `S4Cards` |
| 17–21 | Menyu elementləri düşüb yığılır, macro DOF | scenes2.tsx `S5Menu` |
| 21–24 | İkon düymələr qalxır (Rezerv, Çek, Mətbəx) | `S6Buttons` |
| 24–26 | "+ Masa" düymələri basılır, mis ₼ | `S6bPlus` |
| 26–31 | Ödənişlər, çek, "ÖDƏNİLDİ", mis ₼ | `S7Pay` |
| 31–35 | Loqo + slogan | `S8Logo` |

Mətnləri dəyişmək üçün səhnə fayllarındakı massivləri (STATUSES, ORDERS, CARDS, MENU, PAY) redaktə edin.
