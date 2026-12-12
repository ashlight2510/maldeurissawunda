# Attribution

## Chess pieces

Open piece sets vendored from [Lichess lila](https://github.com/lichess-org/lila) (`public/piece/…`), GPL-3.0:

| Folder | Set | Used for |
|--------|-----|----------|
| `public/pieces/fantasy/` | Fantasy | Default / 1988 sculpted arena look |
| `public/pieces/cburnett/` | CBurnett | Classic skin |
| `public/pieces/wikipedia/` | Wikipedia PNGs (via chessboard.js) | Fallback / reference |

Slime / anime / velvet glyphs remain original SVG in `PieceGlyph.tsx`.

## Fonts (OFL)

- Cinzel, Spectral — `@fontsource`
- Press Start 2P — `@fontsource/press-start-2p` (CRT / 1988 chrome)

## Sound (CC0)

Curated MP3 samples in `public/sfx/`, converted from OGG originals:

| Files | Source | License | Used for |
|-------|--------|---------|----------|
| `move*.mp3`, `capture*.mp3`, `metal.mp3` | [Kenney RPG Audio](https://kenney.nl/assets/rpg-audio) via [OpenGameArt](https://opengameart.org/content/50-rpg-sound-effects) | CC0 | piece place / capture |
| `ui.mp3`, `check.mp3`, `win.mp3`, `match.mp3`, `share.mp3` | [Kenney Interface Sounds](https://kenney.nl/assets/interface-sounds) via [OpenGameArt](https://opengameart.org/content/interface-sounds) | CC0 | UI / check / win / match / share |
| `clash*.mp3`, `draw.mp3` | [StarNinjas — 20 sword SFX](https://opengameart.org/content/20-sword-sound-effects-attacks-and-clashes) | CC0 | combat clash |

Credit: Kenney.nl, StarNinjas (optional under CC0). Procedural Web Audio in `src/lib/sound.ts` remains as offline fallback.
