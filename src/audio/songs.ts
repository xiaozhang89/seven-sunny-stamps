/**
 * 公版旋律的原创编曲（八音盒 + 柔和弦乐垫 + 低音拨弦）。
 * We Wish You a Merry Christmas（16 世纪英国民歌）、Jingle Bells（1857）、Silent Night（1818）
 * 旋律均已进入公有领域；这里的编曲、音色和演奏全部由代码实时合成，不使用任何录音。
 */

export type NoteEv = { t: number; d: number; m: number; v: number; inst: 'box' | 'boxLow' | 'pad' | 'bass' | 'bell' }
export type Song = { name: string; bpm: number; beats: number; events: NoteEv[]; length: number }

const NOTE: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
function midi(n: string): number {
  const m = /^([A-G])([#b]?)(\d)$/.exec(n)!
  return 12 * (Number(m[3]) + 1) + NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0)
}

const CHORDS: Record<string, string[]> = {
  C: ['C3', 'E3', 'G3', 'C4'],
  F: ['F2', 'A2', 'C3', 'F3'],
  G: ['G2', 'B2', 'D3', 'G3'],
  G7: ['G2', 'B2', 'F3', 'G3'],
  D7: ['D3', 'F#3', 'C4', 'D4'],
  Am: ['A2', 'C3', 'E3', 'A3'],
  E7: ['E2', 'G#2', 'D3', 'E3'],
  Dm: ['D3', 'F3', 'A3', 'D4'],
}

/** "G4:1.5 A4:.5 r:1" → 事件 */
function melody(src: string, transpose: number, start = 0, vel = 1): { ev: NoteEv[]; end: number } {
  let t = start
  const ev: NoteEv[] = []
  for (const tok of src.trim().split(/\s+/)) {
    const [n, d0] = tok.split(':')
    const d = d0 ? Number(d0) : 1
    if (n !== 'r') {
      // 每拍首音稍重，句尾稍轻：让八音盒有呼吸
      const accent = Math.abs(t - Math.round(t)) < 0.01 ? 1 : 0.86
      ev.push({ t, d, m: midi(n) + transpose, v: vel * accent * (0.9 + Math.random() * 0.12), inst: 'box' })
    }
    t += d
  }
  return { ev, end: t }
}

/** 和声："C:3 F:3 …"，按风格生成弦乐垫、分解和弦与低音 */
function harmony(src: string, beats: number, style: 'waltz' | 'march' | 'lullaby', start = 0): NoteEv[] {
  let t = start
  const ev: NoteEv[] = []
  for (const tok of src.trim().split(/\s+/)) {
    const [c, d0] = tok.split(':')
    const d = Number(d0 || beats)
    const notes = CHORDS[c].map(midi)
    ev.push(...notes.slice(1).map((m) => ({ t, d, m: m + 12, v: 0.55, inst: 'pad' as const })))
    ev.push({ t, d: Math.min(d, beats), m: notes[0], v: 0.9, inst: 'bass' })
    // 分解和弦（低音区八音盒）
    for (let b = 0; b < d; b++) {
      if (style === 'waltz') {
        if (b % beats === 0) continue
        ev.push({ t: t + b, d: 0.9, m: notes[1 + (b % 3)] + 12, v: 0.42, inst: 'boxLow' })
      } else if (style === 'march') {
        if (b % 2 === 1) ev.push({ t: t + b, d: 0.9, m: notes[1 + ((b >> 1) % 3)] + 12, v: 0.38, inst: 'boxLow' })
        ev.push({ t: t + b + 0.5, d: 0.3, m: 96, v: b % 2 ? 0.3 : 0.18, inst: 'bell' })
      } else {
        const arp = [0, 1, 2, 3, 2, 1]
        for (let k = 0; k < 2; k++) {
          ev.push({ t: t + b + k * 0.5, d: 1.4, m: notes[arp[(b * 2 + k) % 6]] + 12, v: 0.3, inst: 'boxLow' })
        }
      }
    }
    t += d
  }
  return ev
}

function build(name: string, bpm: number, beats: number, mel: string, chords: string, style: 'waltz' | 'march' | 'lullaby', transpose: number, pickup = 0): Song {
  const m = melody(mel, transpose, 0)
  const h = harmony(chords, beats, style, pickup)
  const events = [...m.ev, ...h].sort((a, b) => a.t - b.t)
  return { name, bpm, beats, events, length: Math.max(m.end, ...h.map((e) => e.t + e.d)) + beats }
}

const wishYou = build(
  'We Wish You a Merry Christmas',
  104,
  3,
  `G4
   C5 C5:.5 D5:.5 C5:.5 B4:.5  A4 A4 A4  D5 D5:.5 E5:.5 D5:.5 C5:.5  B4 G4 G4
   E5 E5:.5 F5:.5 E5:.5 D5:.5  C5 A4 G4:.5 G4:.5  A4 D5 B4  C5:2 G4
   C5 C5 C5  B4:2 B4  C5 B4 A4  G4:2 D5
   E5 D5 C5  G5 G4 G4:.5 G4:.5  A4 D5 B4  C5:3`,
  'C:3 F:3 D7:3 G:3 E7:3 Am:3 F:1 G:2 C:3  C:3 G:3 Am:3 G:3 C:3 G:3 F:1 G:2 C:3',
  'waltz',
  12,
  1,
)

const jingle = build(
  'Jingle Bells',
  112,
  4,
  `E4 E4 E4:2  E4 E4 E4:2  E4 G4 C4:1.5 D4:.5  E4:4
   F4 F4 F4:1.5 F4:.5  F4 E4 E4 E4:.5 E4:.5  E4 D4 D4 E4  D4:2 G4:2
   E4 E4 E4:2  E4 E4 E4:2  E4 G4 C4:1.5 D4:.5  E4:4
   F4 F4 F4 F4  F4 E4 E4 E4:.5 E4:.5  G4 G4 F4 D4  C4:4`,
  'C:4 C:4 C:4 C:4 F:4 C:4 D7:4 G:4 C:4 C:4 C:4 C:4 F:4 C:4 G7:4 C:4',
  'march',
  24,
)

const silent = build(
  'Silent Night',
  70,
  3,
  `G4:1.5 A4:.5 G4  E4:3  G4:1.5 A4:.5 G4  E4:3
   D5:2 D5  B4:3  C5:2 C5  G4:3
   A4:2 A4  C5:1.5 B4:.5 A4  G4:1.5 A4:.5 G4  E4:3
   A4:2 A4  C5:1.5 B4:.5 A4  G4:1.5 A4:.5 G4  E4:3
   D5:2 D5  F5:1.5 D5:.5 B4  C5:3  E5:3
   C5:1.5 G4:.5 E4  G4:1.5 F4:.5 D4  C4:6`,
  'C:12 G7:6 C:6 F:6 C:6 F:6 C:6 G7:6 C:6 C:3 G7:3 C:6',
  'lullaby',
  12,
)

export const PLAYLIST: Song[] = [wishYou, jingle, silent]
