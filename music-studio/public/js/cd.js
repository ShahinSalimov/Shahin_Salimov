// Audio CD paketi: Red Book (44.1 kHz / 16-bit / stereo) WAV-lar + CUE sheet + yazma skriptləri.
import { encodeWav, encodeMp3, fmtTime } from "./audio.js";
import { makeZip } from "./zip.js";

export const CD_MAX_SECONDS = 79 * 60 + 57;

const TR = { ə: "e", Ə: "E", ı: "i", İ: "I", ş: "s", Ş: "S", ç: "c", Ç: "C", ğ: "g", Ğ: "G", ö: "o", Ö: "O", ü: "u", Ü: "U" };
export const ascii = (s) => String(s || "").replace(/[əƏıİşŞçÇğĞöÖüÜ]/g, (c) => TR[c]).replace(/[—–]/g, "-")
  .normalize("NFKD").replace(/[^\x20-\x7e]/g, "").replace(/\s+/g, " ").trim();
const safeName = (s) => ascii(s).replace(/[\\/:*?"<>|]/g, "").replace(/\s+/g, " ").trim().slice(0, 60) || "Trek";
const cueStr = (s) => ascii(s).replace(/"/g, "'").slice(0, 80);
const msf = (sec) => {
  const f = Math.round(sec * 75);
  return `${String(Math.floor(f / 4500)).padStart(2, "0")}:${String(Math.floor(f / 75) % 60).padStart(2, "0")}:${String(f % 75).padStart(2, "0")}`;
};

/** tracks: [{ title, buffer (44.1kHz AudioBuffer) }] */
export async function buildCdPackage({ album, artist, tracks, gap = 2, includeMp3 = true, onProgress = () => {} }) {
  const total = tracks.reduce((a, t) => a + t.buffer.duration, 0) + gap * Math.max(0, tracks.length - 1);
  if (total > CD_MAX_SECONDS) throw new Error(`Albom ${fmtTime(total)} uzunluqdadır — Audio CD maksimum 79:57 tutur.`);
  if (tracks.length > 99) throw new Error("Audio CD maksimum 99 trek tutur.");
  const root = safeName(album) + "/";
  const files = [];
  let cue = `REM GENRE "Pop"\nREM COMMENT "Mizrab AI Music Studio"\nPERFORMER "${cueStr(artist)}"\nTITLE "${cueStr(album)}"\n`;
  const list = [];
  for (let i = 0; i < tracks.length; i++) {
    const t = tracks[i], no = String(i + 1).padStart(2, "0"), base = `${no} - ${safeName(t.title)}`;
    onProgress(`WAV hazırlanır: ${i + 1}/${tracks.length}`);
    files.push({ name: `${root}wav/${base}.wav`, data: encodeWav(t.buffer, { padToSector: true }) });
    cue += `FILE "${base}.wav" WAVE\n  TRACK ${no} AUDIO\n    TITLE "${cueStr(t.title)}"\n    PERFORMER "${cueStr(artist)}"\n`;
    if (i > 0 && gap > 0) cue += `    PREGAP ${msf(gap)}\n`;
    cue += `    INDEX 01 00:00:00\n`;
    list.push(`${no}. ${t.title} — ${fmtTime(t.buffer.duration)}`);
    if (includeMp3) {
      onProgress(`MP3 hazırlanır: ${i + 1}/${tracks.length}`);
      files.push({ name: `${root}mp3/${base}.mp3`, data: await encodeMp3(t.buffer, 320, { title: t.title, artist, album, track: i + 1 }) });
    }
  }
  files.push({ name: `${root}wav/album.cue`, data: cue });
  files.push({ name: `${root}tracklist.txt`, data: `${album}\n${artist}\n\n${list.join("\n")}\n\nÜmumi: ${fmtTime(total)}\n` });
  files.push({ name: `${root}burn-macos.command`, exec: true, data: MAC });
  files.push({ name: `${root}burn-linux.sh`, exec: true, data: LINUX });
  files.push({ name: `${root}burn-windows.txt`, data: WIN });
  files.push({ name: `${root}OXU-MENI.txt`, data: README(album, total) });
  onProgress("ZIP yığılır…");
  return makeZip(files);
}

const MAC = `#!/bin/bash
# macOS: Audio CD yazır (daxili drutil aləti). Boş CD-R daxil edin.
cd "$(dirname "$0")/wav" || exit 1
TMP=$(mktemp -d)
cp ./*.wav "$TMP"/
echo "Boş CD-R daxil edin və Enter basın..."; read -r
drutil burn -audio "$TMP"
rm -rf "$TMP"
`;

const LINUX = `#!/bin/bash
# Linux: Audio CD yazır. Lazımdır: wodim (sudo apt install wodim) və ya cdrecord.
cd "$(dirname "$0")/wav" || exit 1
DEV=\${DEV:-/dev/sr0}
if command -v wodim >/dev/null; then BURN=wodim; elif command -v cdrecord >/dev/null; then BURN=cdrecord; else
  echo "wodim tapılmadı: sudo apt install wodim"; exit 1; fi
echo "Boş CD-R daxil edin və Enter basın..."; read -r
$BURN -v dev="$DEV" -dao -pad -audio ./*.wav && eject "$DEV"
`;

const WIN = `WINDOWS — Audio CD yazmaq

Üsul 1 (Windows Media Player, quraşdırma tələb etmir):
 1. Boş CD-R daxil edin.
 2. Windows Media Player -> sağda "Burn" (Yaz) bölməsi.
 3. Burn options (menyu) -> "Audio CD" seçin.
 4. "wav" qovluğundakı faylları 01, 02, 03... sırası ilə siyahıya sürükləyin.
 5. "Start burn" (Yazmağa başla).

Üsul 2 (ImgBurn — treklər arası pauzalar dəqiq saxlanılır):
 1. ImgBurn -> "Write image file to disc".
 2. Mənbə kimi wav\\album.cue faylını seçin.
 3. "Write" düyməsinə basın.
`;

const README = (album, total) => `${album}
Mizrab — AI Music Studio tərəfindən hazırlanıb.

Qovluqlar:
  wav/   — CD standartında (44.1 kHz, 16-bit, stereo) trek faylları və album.cue
  mp3/   — 320 kbps MP3 (telefon, sosial şəbəkə, maşın üçün MP3-CD)

Ümumi müddət: ${fmtTime(total)} (Audio CD limiti 79:57)

CD-yə yazmaq:
  Windows: burn-windows.txt faylına baxın
  macOS:   burn-macos.command faylını işə salın (ilk dəfə: sağ klik -> Open)
  Linux:   bash burn-linux.sh

MP3-CD (maşın maqnitolları üçün, 100+ mahnı tutur):
  mp3 qovluğunu istənilən proqramla "Data disc" kimi yazın.

Telefonda CD sürücüsü olmur: paketi kompüterə göndərib oradan yazın.
`;
