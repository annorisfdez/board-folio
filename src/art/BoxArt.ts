import type { BoardGame } from '../data/archive';

/**
 * Bespoke 3D-perspective museum-grade board game box covers for all 13 archive titles.
 * Uses crisp axonometric geometry, linen paper sheen, gilded trim, and motif-specific
 * copperplate-style vector illustrations.
 */

const REAL_PACKSHOTS: Record<string, string> = {
  'brass-birmingham': './assets/games/brass-birmingham.jpg',
  'quacks': './assets/games/quacks.jpg',
  'catan': './assets/games/catan.jpg',
  'bomb-busters': './assets/games/bomb-busters.jpg',
  'hot-streak': './assets/games/hot-streak.jpg',
  'wingspan': './assets/games/wingspan.jpg',
};

let boxUidCounter = 0;

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function splitTitle(title: string): { lines: string[]; fontSize: number } {
  const words = title.split(' ');
  if (title.length <= 10) {
    return { lines: [title], fontSize: 30 };
  }
  if (title.length <= 16) {
    if (words.length === 2) {
      return { lines: [words[0], words[1]], fontSize: 27 };
    }
    return { lines: [title], fontSize: 24 };
  }
  // Multi-word longer titles: split into 2 or 3 balanced lines
  const lines: string[] = [];
  let current = '';
  const maxChars = title.length > 24 ? 14 : 13;
  for (const w of words) {
    if (!current) {
      current = w;
    } else if ((current + ' ' + w).length <= maxChars) {
      current += ' ' + w;
    } else {
      lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  const fontSize = lines.length >= 3 ? 20 : 23;
  return { lines, fontSize };
}

/**
 * Renders the bespoke engraved illustration inside the cover's local artwork viewport
 * (x: 20..230, y: 112..282 — center at 125, 198).
 */
function renderMotifArtwork(game: BoardGame, uid: string): string {
  const { coverAccent, ink } = game.palette;

  switch (game.motif) {
    case 'brass':
      // Victorian canal stone arch bridge, rising steam, & interlocking brass gears
      return `
        <!-- Glowing industrial sunset disc -->
        <circle cx="125" cy="186" r="64" fill="${coverAccent}" opacity="0.16"/>
        <circle cx="125" cy="186" r="52" stroke="${coverAccent}" stroke-width="0.9" stroke-dasharray="3 4" opacity="0.5"/>
        <!-- Large interlocking brass gear (left) -->
        <g transform="translate(88, 174)" stroke="${coverAccent}" fill="none">
          <circle cx="0" cy="0" r="28" stroke-width="2.2"/>
          <circle cx="0" cy="0" r="18" stroke-width="1.2"/>
          <circle cx="0" cy="0" r="6" fill="${coverAccent}"/>
          <path d="M0 -34 L0 -26 M0 26 L0 34 M-34 0 L-26 0 M26 0 L34 0 M-24 -24 L-19 -19 M19 19 L24 24 M24 -24 L19 -19 M-19 19 L-24 24" stroke-width="4" stroke-linecap="butt"/>
          <line x1="-18" y1="0" x2="18" y2="0" stroke-width="1.2"/>
          <line x1="0" y1="-18" x2="0" y2="18" stroke-width="1.2"/>
        </g>
        <!-- Secondary smaller gear (upper right) -->
        <g transform="translate(154, 152)" stroke="${coverAccent}" fill="none">
          <circle cx="0" cy="0" r="19" stroke-width="2"/>
          <circle cx="0" cy="0" r="11" stroke-width="1"/>
          <circle cx="0" cy="0" r="4" fill="${coverAccent}"/>
          <path d="M0 -24 L0 -18 M0 18 L0 24 M-24 0 L-18 0 M18 0 L24 0 M-17 -17 L-13 -13 M13 13 L17 17 M17 -17 L13 -13 M-13 13 L-17 17" stroke-width="3.2"/>
        </g>
        <!-- Victorian iron & brick canal viaduct bridge -->
        <g fill="none" stroke="${ink}" stroke-width="1.3">
          <path d="M26 226 L224 226" stroke="${coverAccent}" stroke-width="2.2"/>
          <path d="M26 232 L224 232" stroke="${coverAccent}" stroke-width="1"/>
          <!-- Three stone arches -->
          <path d="M36 266 L36 244 A22 20 0 0 1 80 244 L80 266" fill="${game.palette.spine}" stroke="${coverAccent}" stroke-width="1.4"/>
          <path d="M103 266 L103 240 A22 22 0 0 1 147 240 L147 266" fill="${game.palette.spine}" stroke="${coverAccent}" stroke-width="1.4"/>
          <path d="M170 266 L170 244 A22 20 0 0 1 214 244 L214 266" fill="${game.palette.spine}" stroke="${coverAccent}" stroke-width="1.4"/>
          <!-- Canal water ripples -->
          <path d="M40 272 Q82 268 125 272 T210 272" stroke="${coverAccent}" stroke-width="1" opacity="0.7"/>
          <path d="M62 278 Q125 275 188 278" stroke="${ink}" stroke-width="0.8" opacity="0.45"/>
        </g>
        <!-- Factory chimney & curling steam -->
        <path d="M188 226 L193 178 L203 178 L208 226 Z" fill="${coverAccent}" opacity="0.85"/>
        <path d="M198 174 C194 162, 208 156, 204 144 C200 134, 214 130, 210 120" stroke="${ink}" stroke-width="1.1" opacity="0.55" fill="none" stroke-linecap="round"/>
      `;

    case 'quacks':
      // Bubbling emerald alchemist cauldron, rising potion bubbles, & botanical herbs
      return `
        <!-- Alchemical crescent halo -->
        <circle cx="125" cy="184" r="64" fill="#2c6b58" opacity="0.35"/>
        <circle cx="125" cy="184" r="58" stroke="${coverAccent}" stroke-width="0.9" stroke-dasharray="2 3" opacity="0.6"/>
        <!-- Rising magical bubbles & sparks -->
        <g stroke="${coverAccent}" fill="none">
          <circle cx="110" cy="154" r="9" fill="#3fa878" fill-opacity="0.35" stroke-width="1.4"/>
          <circle cx="136" cy="142" r="12" fill="#f0b643" fill-opacity="0.28" stroke-width="1.4"/>
          <circle cx="122" cy="122" r="6" fill="#7be0a8" fill-opacity="0.4" stroke-width="1.2"/>
          <circle cx="148" cy="166" r="5" fill="#f0b643" fill-opacity="0.5" stroke-width="1.1"/>
          <circle cx="96" cy="172" r="4.5" fill="#7be0a8" fill-opacity="0.45" stroke-width="1.1"/>
        </g>
        <!-- Swirling herbal sprigs left & right -->
        <g stroke="${coverAccent}" stroke-width="1.3" fill="none" stroke-linecap="round">
          <path d="M58 242 C46 212, 54 176, 76 154"/>
          <path d="M56 206 C42 200, 38 190, 44 182 C54 186, 60 196, 56 206 Z" fill="#3fa878" fill-opacity="0.6"/>
          <path d="M64 178 C52 170, 52 160, 60 156 C68 162, 70 172, 64 178 Z" fill="#3fa878" fill-opacity="0.6"/>
          <path d="M192 242 C204 212, 196 176, 174 154"/>
          <path d="M194 206 C208 200, 212 190, 206 182 C196 186, 190 196, 194 206 Z" fill="#3fa878" fill-opacity="0.6"/>
          <path d="M186 178 C198 170, 198 160, 190 156 C182 162, 180 172, 186 178 Z" fill="#3fa878" fill-opacity="0.6"/>
        </g>
        <!-- Cast-iron alchemist cauldron -->
        <g stroke="${coverAccent}" stroke-width="1.6" stroke-linejoin="round">
          <!-- Glowing emerald brew rim -->
          <ellipse cx="125" cy="192" rx="44" ry="10" fill="#52c78b"/>
          <!-- Cauldron belly -->
          <path d="M84 196 C74 224, 86 260, 125 262 C164 260, 176 224, 166 196 Z" fill="#0d221c"/>
          <!-- Cauldron feet -->
          <path d="M96 256 L88 272 L102 264 M154 256 L162 272 L148 264" fill="#0d221c"/>
          <!-- Engraved gold cauldron rim & handles -->
          <ellipse cx="125" cy="192" rx="46" ry="11" fill="none" stroke-width="2.2"/>
          <path d="M78 210 C66 212, 66 228, 80 230" fill="none"/>
          <path d="M172 210 C184 212, 184 228, 170 230" fill="none"/>
          <!-- Engraved star emblem on cauldron -->
          <path d="M125 216 L128 224 L136 227 L128 230 L125 238 L122 230 L114 227 L122 224 Z" fill="${coverAccent}" stroke="none"/>
        </g>
      `;

    case 'catan':
      // Sunlit golden hex island, mountains, wheat sheaves, & tiny sailboats
      return `
        <!-- Sunburst rays -->
        <circle cx="125" cy="176" r="56" fill="${coverAccent}" opacity="0.22"/>
        <circle cx="125" cy="164" r="24" fill="${coverAccent}" opacity="0.9"/>
        <g stroke="${coverAccent}" stroke-width="1.1" opacity="0.65">
          <line x1="125" y1="122" x2="125" y2="134"/>
          <line x1="86" y1="138" x2="96" y2="146"/>
          <line x1="164" y1="138" x2="154" y2="146"/>
          <line x1="72" y1="164" x2="86" y2="164"/>
          <line x1="164" y1="164" x2="178" y2="164"/>
        </g>
        <!-- Interlocking Catan Hex Tiles -->
        <g stroke="${ink}" stroke-width="1.35" stroke-linejoin="round">
          <!-- Top-center hex (mountains) -->
          <polygon points="125,152 154,168 154,200 125,216 96,200 96,168" fill="#d99a38"/>
          <polyline points="106,196 120,170 130,186 138,174 148,196" fill="none" stroke="${ink}" stroke-width="1.4"/>
          <!-- Bottom-left hex (forest/pasture) -->
          <polygon points="96,200 125,216 125,248 96,264 67,248 67,216" fill="#3a6b4c"/>
          <path d="M88 242 L96 222 L104 242 Z M78 244 L85 228 L92 244 Z" fill="${coverAccent}" stroke="none"/>
          <!-- Bottom-right hex (wheat/brick) -->
          <polygon points="154,200 183,216 183,248 154,264 125,248 125,216" fill="#c76832"/>
          <path d="M146 228 L154 218 L162 228 L162 244 L146 244 Z" fill="${ink}" stroke="none"/>
        </g>
        <!-- Tiny vintage sailboats on outer sea -->
        <g fill="${ink}" stroke="${ink}" stroke-width="1">
          <path d="M44 252 L60 252 L56 258 L48 258 Z"/>
          <path d="M52 250 L52 234 L60 248 Z" fill="${coverAccent}" stroke="none"/>
          <path d="M192 256 L208 256 L204 262 L196 262 Z"/>
          <path d="M200 254 L200 238 L208 252 Z" fill="${coverAccent}" stroke="none"/>
        </g>
        <!-- Sea wave hairlines -->
        <path d="M36 270 Q80 264 125 270 T214 270" stroke="${coverAccent}" stroke-width="1.1" fill="none" opacity="0.8"/>
      `;

    case 'wingspan':
      // Graceful botanical heron/bird in flight, botanical branches, & speckled pastel eggs
      return `
        <!-- Botanical medallion frame -->
        <circle cx="125" cy="190" r="64" fill="#ffffff" fill-opacity="0.5" stroke="${coverAccent}" stroke-width="1.1"/>
        <circle cx="125" cy="190" r="57" stroke="${coverAccent}" stroke-width="0.7" stroke-dasharray="2 3" opacity="0.6"/>
        <!-- Graceful botanical bird / heron silhouette & engraved plumage -->
        <g stroke="${ink}" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round">
          <!-- Sweeping upper wing -->
          <path d="M114 188 C94 152, 62 140, 42 148 C58 164, 72 184, 96 198 Z" fill="#2c5c75"/>
          <path d="M56 156 L96 186 M68 168 L100 190 M80 180 L104 194" stroke="#fdffff" stroke-width="0.9" opacity="0.7"/>
          <!-- Back wing -->
          <path d="M126 180 C142 144, 174 134, 198 142 C180 162, 162 182, 136 196 Z" fill="#4f89a6"/>
          <!-- Sculpted neck, head & long beak -->
          <path d="M104 204 C118 202, 134 190, 140 170 C144 158, 150 152, 158 154 C162 155, 164 160, 160 164 C150 172, 146 194, 132 212 C120 222, 102 220, 86 216 Z" fill="#fdffff"/>
          <path d="M161 156 L184 152 L162 162 Z" fill="#c98f2e"/>
          <circle cx="155" cy="157" r="1.4" fill="${ink}" stroke="none"/>
          <!-- Tail feathers -->
          <path d="M88 214 L62 232 L78 228 L68 240 L98 220 Z" fill="#2c5c75"/>
        </g>
        <!-- Botanical nest twig & three pastel eggs -->
        <path d="M68 258 Q125 272 182 258" stroke="#6b4e2e" stroke-width="2" fill="none" stroke-linecap="round"/>
        <g stroke="${ink}" stroke-width="1.1">
          <ellipse cx="106" cy="254" rx="10" ry="13" transform="rotate(-14 106 254)" fill="#f2d6a2"/>
          <ellipse cx="126" cy="252" rx="10" ry="13.5" fill="#9bc7d4"/>
          <ellipse cx="146" cy="255" rx="10" ry="13" transform="rotate(14 146 255)" fill="#e8b8b8"/>
        </g>
      `;

    case 'bomb-busters':
      // Crisp crossing red/yellow/blue defusal wires & digital countdown timer
      return `
        <!-- Central industrial countdown module -->
        <rect x="64" y="138" width="122" height="58" rx="6" fill="#1a1414" stroke="${coverAccent}" stroke-width="2"/>
        <rect x="72" y="146" width="106" height="42" rx="3" fill="#2b0d0d" stroke="#592020" stroke-width="1"/>
        <!-- Crisp 7-segment style timer digits -->
        <text x="125" y="177" text-anchor="middle" font-family="'Plus Jakarta Sans', monospace" font-size="28" font-weight="700" letter-spacing="3" fill="${coverAccent}">00:42</text>
        <!-- Wire terminal blocks -->
        <rect x="44" y="206" width="162" height="14" rx="3" fill="#1e1918" stroke="${coverAccent}" stroke-width="1.2"/>
        <rect x="44" y="258" width="162" height="14" rx="3" fill="#1e1918" stroke="${coverAccent}" stroke-width="1.2"/>
        <!-- Crossing color-coded defusal wires -->
        <g fill="none" stroke-linecap="round">
          <!-- Blue wire -->
          <path d="M62 220 C68 238, 108 238, 114 258" stroke="#3a9bdc" stroke-width="5"/>
          <path d="M62 220 C68 238, 108 238, 114 258" stroke="#9cd6ff" stroke-width="1.2" opacity="0.7"/>
          <!-- Yellow wire -->
          <path d="M98 220 C114 238, 152 240, 166 258" stroke="#f7c548" stroke-width="5"/>
          <path d="M98 220 C114 238, 152 240, 166 258" stroke="#fff4c4" stroke-width="1.2" opacity="0.7"/>
          <!-- Snipped Red Danger Wire (center) with electric spark -->
          <path d="M138 220 C134 230, 128 234, 124 238" stroke="#ff3b2f" stroke-width="5.5"/>
          <path d="M116 248 C110 252, 104 254, 96 258" stroke="#ff3b2f" stroke-width="5.5"/>
          <!-- Second Blue wire -->
          <path d="M182 220 C176 238, 148 242, 140 258" stroke="#2c7bb6" stroke-width="5"/>
        </g>
        <!-- Crisp gold snip spark -->
        <path d="M122 234 L125 241 L132 244 L125 247 L122 254 L119 247 L112 244 L119 241 Z" fill="#ffffff"/>
      `;

    case 'hot-streak':
      // Stadium finish lanes, chequered tape, & kinetic gold lightning bolt
      return `
        <!-- Perspective stadium running lanes -->
        <g stroke="${ink}" stroke-width="1.2" fill="none">
          <path d="M36 274 L92 146 L158 146 L214 274 Z" fill="#0f4757" fill-opacity="0.65" stroke="${coverAccent}" stroke-width="1.6"/>
          <line x1="78" y1="274" x2="108" y2="146" stroke="${ink}" stroke-dasharray="6 5" opacity="0.7"/>
          <line x1="125" y1="274" x2="125" y2="146" stroke="${ink}" stroke-dasharray="6 5" opacity="0.7"/>
          <line x1="172" y1="274" x2="142" y2="146" stroke="${ink}" stroke-dasharray="6 5" opacity="0.7"/>
        </g>
        <!-- Chequered finish ribbon across the track -->
        <g transform="translate(52, 206)">
          <rect x="0" y="0" width="146" height="16" fill="#ffffff" stroke="#08335d" stroke-width="1.2"/>
          <rect x="0" y="0" width="16" height="8" fill="#08335d"/>
          <rect x="32" y="0" width="16" height="8" fill="#08335d"/>
          <rect x="64" y="0" width="16" height="8" fill="#08335d"/>
          <rect x="96" y="0" width="16" height="8" fill="#08335d"/>
          <rect x="128" y="0" width="18" height="8" fill="#08335d"/>
          <rect x="16" y="8" width="16" height="8" fill="#08335d"/>
          <rect x="48" y="8" width="16" height="8" fill="#08335d"/>
          <rect x="80" y="8" width="16" height="8" fill="#08335d"/>
          <rect x="112" y="8" width="16" height="8" fill="#08335d"/>
        </g>
        <!-- Heroic electric gold lightning bolt -->
        <polygon points="138,122 96,192 126,192 110,256 164,176 132,176"
                 fill="${coverAccent}" stroke="#08335d" stroke-width="2" stroke-linejoin="round"/>
        <!-- Speed burst lines -->
        <g stroke="${coverAccent}" stroke-width="1.4" stroke-linecap="round">
          <line x1="48" y1="164" x2="72" y2="164"/>
          <line x1="40" y1="178" x2="64" y2="178"/>
          <line x1="178" y1="164" x2="202" y2="164"/>
          <line x1="186" y1="178" x2="210" y2="178"/>
        </g>
      `;

    case 'art-society':
      // Salon wall of tiny ornate gilt-framed paintings
      return `
        <!-- Subtle damask salon wallpaper grid -->
        <line x1="34" y1="132" x2="216" y2="132" stroke="${coverAccent}" stroke-width="0.9" opacity="0.45"/>
        <!-- Hanging cords -->
        <g stroke="${coverAccent}" stroke-width="0.8" opacity="0.65">
          <line x1="74" y1="132" x2="74" y2="148"/>
          <line x1="158" y1="132" x2="158" y2="144"/>
          <line x1="125" y1="132" x2="125" y2="214"/>
        </g>
        <!-- Frame 1: Portrait (top left) -->
        <g transform="translate(46, 148)">
          <rect x="0" y="0" width="56" height="70" fill="${coverAccent}" stroke="#0f202b" stroke-width="1.4"/>
          <rect x="6" y="6" width="44" height="58" fill="#2c5368" stroke="#0f202b" stroke-width="1"/>
          <circle cx="28" cy="28" r="10" fill="#f2d6a2"/>
          <path d="M14 58 C16 42, 40 42, 42 58 Z" fill="#c95d4b"/>
        </g>
        <!-- Frame 2: Oval Landscape (top right) -->
        <g transform="translate(116, 144)">
          <rect x="0" y="0" width="84" height="54" fill="${coverAccent}" stroke="#0f202b" stroke-width="1.4"/>
          <rect x="6" y="6" width="72" height="42" fill="#d9cbb0" stroke="#0f202b" stroke-width="1"/>
          <path d="M6 38 Q28 22 48 34 T78 30 L78 48 L6 48 Z" fill="#3a6b5c"/>
          <circle cx="58" cy="18" r="6" fill="#e89d3c"/>
        </g>
        <!-- Frame 3: Still Life (bottom center-right) -->
        <g transform="translate(116, 210)">
          <rect x="0" y="0" width="68" height="58" fill="${coverAccent}" stroke="#0f202b" stroke-width="1.4"/>
          <rect x="6" y="6" width="56" height="46" fill="#182e3b" stroke="#0f202b" stroke-width="1"/>
          <path d="M26 46 L22 30 L46 30 L42 46 Z" fill="#e8b349"/>
          <circle cx="30" cy="24" r="5" fill="#d95d4b"/>
          <circle cx="38" cy="22" r="5" fill="#f7dfbc"/>
        </g>
        <!-- Frame 4: Miniature Cameo (bottom left) -->
        <g transform="translate(54, 228)">
          <ellipse cx="22" cy="20" rx="22" ry="20" fill="${coverAccent}" stroke="#0f202b" stroke-width="1.3"/>
          <ellipse cx="22" cy="20" rx="16" ry="14" fill="#3e2738" stroke="#0f202b" stroke-width="1"/>
          <path d="M22 12 L26 20 L22 28 L18 20 Z" fill="#f8f2e4"/>
        </g>
      `;

    case 'camel-up':
      // Desert pyramid, rolling dunes, palm silhouette, & tumbling colored dice
      return `
        <!-- Blazing desert sun -->
        <circle cx="176" cy="154" r="22" fill="#fff2cc" opacity="0.88"/>
        <!-- Great Pyramid with faceted shadow -->
        <polygon points="122,146 46,250 122,250" fill="#c7781c" stroke="${ink}" stroke-width="1.5" stroke-linejoin="round"/>
        <polygon points="122,146 198,250 122,250" fill="#8f510e" stroke="${ink}" stroke-width="1.5" stroke-linejoin="round"/>
        <!-- Brick tier engraving lines -->
        <line x1="98" y1="180" x2="146" y2="180" stroke="${ink}" stroke-width="0.9" opacity="0.45"/>
        <line x1="78" y1="208" x2="166" y2="208" stroke="${ink}" stroke-width="0.9" opacity="0.45"/>
        <line x1="60" y1="232" x2="184" y2="232" stroke="${ink}" stroke-width="0.9" opacity="0.45"/>
        <!-- Tumbling colored camel dice -->
        <g transform="translate(154, 212) rotate(18)" stroke="${ink}" stroke-width="1.4">
          <rect x="0" y="0" width="26" height="26" rx="4" fill="#235978"/>
          <circle cx="8" cy="8" r="2.2" fill="#fffaf0" stroke="none"/>
          <circle cx="18" cy="18" r="2.2" fill="#fffaf0" stroke="none"/>
          <circle cx="13" cy="13" r="2.2" fill="#fffaf0" stroke="none"/>
        </g>
        <g transform="translate(184, 232) rotate(-14)" stroke="${ink}" stroke-width="1.4">
          <rect x="0" y="0" width="24" height="24" rx="4" fill="#c9382b"/>
          <circle cx="8" cy="8" r="2" fill="#fffaf0" stroke="none"/>
          <circle cx="16" cy="8" r="2" fill="#fffaf0" stroke="none"/>
          <circle cx="8" cy="16" r="2" fill="#fffaf0" stroke="none"/>
          <circle cx="16" cy="16" r="2" fill="#fffaf0" stroke="none"/>
        </g>
        <!-- Stylized silhouette camel & desert dune -->
        <path d="M36 254 Q96 242 152 256 T216 254 L216 274 L36 274 Z" fill="${coverAccent}" opacity="0.92"/>
        <path d="M62 252 L66 234 L72 234 C76 226, 86 226, 90 236 L98 232 L102 222 L108 222 L106 234 L100 242 L98 254 L93 254 L93 244 L74 244 L70 254 Z" fill="${ink}"/>
      `;

    case 'wavelength':
      // Concentric crimson & coral psychic spectrum dial with rotating pointer
      return `
        <!-- Outer circular dial housing -->
        <circle cx="125" cy="212" r="76" fill="#0d1e36" stroke="#ffffff" stroke-width="1.8"/>
        <!-- Concentric spectrum wedge (top semicircle) -->
        <path d="M55 212 A70 70 0 0 1 195 212 Z" fill="#f7ebd2"/>
        <!-- Target scoring wedges (2-3-4-3-2) -->
        <path d="M125 212 L88 152 A70 70 0 0 1 106 144 Z" fill="#f5b841"/>
        <path d="M125 212 L106 144 A70 70 0 0 1 119 142 Z" fill="#ef6a42"/>
        <path d="M125 212 L119 142 A70 70 0 0 1 131 142 Z" fill="#2c7bb6"/>
        <path d="M125 212 L131 142 A70 70 0 0 1 144 144 Z" fill="#ef6a42"/>
        <path d="M125 212 L144 144 A70 70 0 0 1 162 152 Z" fill="#f5b841"/>
        <!-- Concentric signal arcs -->
        <path d="M72 212 A53 53 0 0 1 178 212" fill="none" stroke="#162f52" stroke-width="1" opacity="0.5"/>
        <path d="M90 212 A35 35 0 0 1 160 212" fill="none" stroke="#162f52" stroke-width="1" opacity="0.5"/>
        <!-- Bottom half navy shutter -->
        <path d="M52 212 L198 212 A73 73 0 0 1 52 212 Z" fill="#162f52" stroke="#ffffff" stroke-width="1.4"/>
        <!-- Crimson dial needle -->
        <line x1="125" y1="212" x2="146" y2="146" stroke="#ef6a42" stroke-width="4" stroke-linecap="round"/>
        <circle cx="125" cy="212" r="14" fill="#ef6a42" stroke="#ffffff" stroke-width="2"/>
        <circle cx="125" cy="212" r="5" fill="#ffffff"/>
        <!-- Frequency wave below -->
        <path d="M74 244 Q86 232 98 244 T122 244 T146 244 T170 244" fill="none" stroke="#ef6a42" stroke-width="2" stroke-linecap="round"/>
      `;

    case 'cat-mouth':
      // Playful geometric cat face, piercing eyes, open mouth target, & magnetic spheres
      return `
        <!-- Geometric Cat Ears -->
        <polygon points="56,184 68,128 106,158" fill="${coverAccent}" stroke="${ink}" stroke-width="1.5"/>
        <polygon points="194,184 182,128 144,158" fill="${coverAccent}" stroke="${ink}" stroke-width="1.5"/>
        <polygon points="66,174 72,142 94,160" fill="#f2b705"/>
        <polygon points="184,174 178,142 156,160" fill="#f2b705"/>
        <!-- Geometric Cat Head -->
        <ellipse cx="125" cy="202" rx="70" ry="56" fill="${coverAccent}" stroke="${ink}" stroke-width="2"/>
        <!-- Piercing Cat Eyes -->
        <ellipse cx="96" cy="186" rx="16" ry="14" fill="#fffaf0"/>
        <ellipse cx="154" cy="186" rx="16" ry="14" fill="#fffaf0"/>
        <ellipse cx="98" cy="186" rx="5.5" ry="11" fill="#1a1512"/>
        <ellipse cx="152" cy="186" rx="5.5" ry="11" fill="#1a1512"/>
        <!-- Pink nose & open circular mouth target -->
        <polygon points="125,204 117,196 133,196" fill="#e86f7c"/>
        <circle cx="125" cy="226" r="17" fill="#c9382b" stroke="#fffaf0" stroke-width="2"/>
        <!-- Whiskers -->
        <g stroke="#fffaf0" stroke-width="1.6" stroke-linecap="round">
          <line x1="42" y1="202" x2="72" y2="206"/>
          <line x1="40" y1="216" x2="72" y2="216"/>
          <line x1="178" y1="206" x2="208" y2="202"/>
          <line x1="178" y1="216" x2="210" y2="216"/>
        </g>
        <!-- Magnetic Pinball Spheres -->
        <circle cx="70" cy="264" r="9" fill="#fffaf0" stroke="${ink}" stroke-width="1.6"/>
        <circle cx="125" cy="226" r="8" fill="#f2b705" stroke="${ink}" stroke-width="1.4"/>
        <circle cx="180" cy="264" r="9" fill="#1a1512" stroke="#fffaf0" stroke-width="1.6"/>
      `;

    case 'kittens':
      // Fiery starburst explosion & mischievous wide-eyed kitten silhouette
      return `
        <!-- Dramatic comic starburst -->
        <polygon points="125,118 140,152 176,132 164,168 204,174 172,198 198,232 160,228 158,268 125,242 92,268 90,228 52,232 78,198 46,174 86,168 74,132 110,152"
                 fill="${coverAccent}" stroke="#1c0d0d" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="125,136 136,162 164,148 156,176 184,182 160,200 176,224 148,220 146,248 125,230 104,248 102,220 74,224 90,200 66,182 94,176 86,148 114,162"
                 fill="#fff2cc"/>
        <!-- Mischievous kitten silhouette -->
        <g fill="#1c0d0d">
          <polygon points="94,186 98,158 116,174"/>
          <polygon points="156,186 152,158 134,174"/>
          <ellipse cx="125" cy="198" rx="34" ry="28"/>
          <path d="M100 222 C96 244, 154 244, 150 222 Z"/>
        </g>
        <!-- Wide mischievous eyes & grin -->
        <circle cx="113" cy="194" r="6" fill="#ffffff"/>
        <circle cx="137" cy="194" r="6" fill="#ffffff"/>
        <circle cx="114" cy="194" r="2.6" fill="#1c0d0d"/>
        <circle cx="136" cy="194" r="2.6" fill="#1c0d0d"/>
        <path d="M115 208 Q125 216 135 208" fill="none" stroke="#f5b82e" stroke-width="2" stroke-linecap="round"/>
      `;

    case 'athlete':
      // Classical winged laurel wreath, magic star, & flowing track ribbons
      return `
        <!-- Arcane celestial rings -->
        <circle cx="125" cy="192" r="62" stroke="${coverAccent}" stroke-width="1" stroke-dasharray="3 4" opacity="0.6"/>
        <!-- Flowing diagonal sprint ribbons -->
        <path d="M32 232 C76 206, 174 206, 218 164" stroke="${coverAccent}" stroke-width="4" fill="none" opacity="0.5"/>
        <path d="M32 246 C76 220, 174 220, 218 178" stroke="#c89eff" stroke-width="2" fill="none" opacity="0.6"/>
        <!-- Classical Winged Laurel Wreath -->
        <g stroke="${coverAccent}" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <!-- Left wing -->
          <path d="M104 202 C74 198, 48 178, 42 152 C62 158, 78 170, 96 184" fill="${coverAccent}" fill-opacity="0.22"/>
          <path d="M100 214 C72 212, 52 198, 48 178 C66 184, 82 192, 98 202" fill="${coverAccent}" fill-opacity="0.18"/>
          <!-- Right wing -->
          <path d="M146 202 C176 198, 202 178, 208 152 C188 158, 172 170, 154 184" fill="${coverAccent}" fill-opacity="0.22"/>
          <path d="M150 214 C178 212, 198 198, 202 178 C184 184, 168 192, 152 202" fill="${coverAccent}" fill-opacity="0.18"/>
          <!-- Laurel crown arcs -->
          <path d="M116 244 C88 232, 82 184, 108 152"/>
          <path d="M134 244 C162 232, 168 184, 142 152"/>
        </g>
        <!-- Central Radiant 8-point Magic Star / Die Emblem -->
        <path d="M125 154 L132 180 L158 188 L132 196 L125 222 L118 196 L92 188 L118 180 Z"
              fill="${coverAccent}" stroke="#221740" stroke-width="1.5"/>
        <circle cx="125" cy="188" r="7" fill="#fdfaff"/>
      `;

    case 'athlete-2':
      // Second Wind: twin gilded wind swirls, winged laurel crest, & Roman II medallion
      return `
        <!-- Twin circuit track rings -->
        <ellipse cx="125" cy="196" rx="74" ry="44" transform="rotate(-14 125 196)" fill="none" stroke="${coverAccent}" stroke-width="1.4" stroke-dasharray="6 4" opacity="0.7"/>
        <ellipse cx="125" cy="196" rx="58" ry="32" transform="rotate(-14 125 196)" fill="none" stroke="#8bc0e0" stroke-width="1.1" opacity="0.65"/>
        <!-- Gusting Second-Wind calligraphic ribbons -->
        <g stroke="#fdffff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.85">
          <path d="M36 176 C68 164, 94 166, 114 156 C126 150, 124 138, 112 140"/>
          <path d="M214 218 C182 230, 156 228, 136 238 C124 244, 126 256, 138 254"/>
        </g>
        <!-- Gilded Winged Medallion -->
        <g stroke="${coverAccent}" stroke-width="1.6" stroke-linejoin="round">
          <path d="M96 196 L46 176 L62 196 L50 212 L96 206 Z" fill="${coverAccent}" fill-opacity="0.25"/>
          <path d="M154 196 L204 176 L188 196 L200 212 L154 206 Z" fill="${coverAccent}" fill-opacity="0.25"/>
          <circle cx="125" cy="196" r="32" fill="#13304d" stroke-width="2.2"/>
          <circle cx="125" cy="196" r="26" fill="none" stroke-width="0.9" stroke-dasharray="2 2"/>
        </g>
        <!-- Roman Numeral II for Second Wind -->
        <text x="125" y="207" text-anchor="middle" font-family="'Cormorant Garamond', Georgia, serif" font-size="34" font-weight="600" letter-spacing="2" fill="${coverAccent}">II</text>
      `;

    default: {
      // Exhaustive fallback safeguard
      const _exhaustive: never = game.motif;
      void _exhaustive;
      return `<circle cx="125" cy="196" r="46" stroke="${coverAccent}" stroke-width="1.5" fill="none" id="${uid}-fallback"/>`;
    }
  }
}

export function getGameBoxArtSvg(game: BoardGame): string {
  const realSrc = REAL_PACKSHOTS[game.id];
  if (realSrc) {
    return `<div class="bf-packshot-wrap" style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;">
      <img
        src="${realSrc}"
        alt="${escapeXml(game.title)} board game box"
        loading="lazy"
        style="width:100%;max-height:360px;object-fit:contain;display:block;border-radius:2px;filter:drop-shadow(0 18px 26px rgba(1,14,28,0.22));"
      />
    </div>`;
  }
  boxUidCounter += 1;
  const uid = `box-${game.id}-${boxUidCounter}`;
  const { coverBg, coverAccent, spine, ink } = game.palette;
  const { lines, fontSize } = splitTitle(game.title);
  const safePublisher = escapeXml(game.publisher);
  const safeSpineTitle = escapeXml(
    game.title.length > 22 ? `${game.title.slice(0, 21)}…` : game.title
  );

  const titleStartY = lines.length === 1 ? 74 : lines.length === 2 ? 60 : 52;
  const lineHeight = fontSize + 3;
  const titleSvg = lines
    .map(
      (line, idx) =>
        `<text x="125" y="${titleStartY + idx * lineHeight}" text-anchor="middle" font-family="'Cormorant Garamond', 'Instrument Serif', Georgia, serif" font-size="${fontSize}" font-weight="600" letter-spacing="0.4" fill="${ink}">${escapeXml(line)}</text>`
    )
    .join('\n      ');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 420" width="380" height="420" fill="none" role="img" aria-label="${escapeXml(game.title)} board game box cover" class="bf-game-box-svg">
  <defs>
    <!-- Soft grounded contact shadow -->
    <radialGradient id="${uid}-shadow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#041527" stop-opacity="0.52"/>
      <stop offset="58%" stop-color="#041527" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#041527" stop-opacity="0"/>
    </radialGradient>

    <!-- Subtle paper / linen sheen over the front cover -->
    <linearGradient id="${uid}-linen" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.14"/>
      <stop offset="42%" stop-color="#ffffff" stop-opacity="0.02"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0.2"/>
    </linearGradient>

    <!-- Spine depth gradient -->
    <linearGradient id="${uid}-spine-grad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#000000" stop-opacity="0.34"/>
      <stop offset="75%" stop-color="#000000" stop-opacity="0.06"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0.14"/>
    </linearGradient>

    <!-- Subtle crosshatch linen pattern -->
    <pattern id="${uid}-grain" width="6" height="6" patternUnits="userSpaceOnUse">
      <path d="M0 0 L6 0 M0 0 L0 6" stroke="#ffffff" stroke-width="0.35" opacity="0.06"/>
    </pattern>

    <clipPath id="${uid}-front-clip">
      <rect x="0" y="0" width="250" height="332" rx="3"/>
    </clipPath>
  </defs>

  <!-- 1. GROUNDED CONTACT SHADOW -->
  <ellipse cx="192" cy="390" rx="146" ry="18" fill="url(#${uid}-shadow)"/>
  <polygon points="36,376 92,356 344,374 294,394 64,392" fill="#041527" opacity="0.24"/>

  <!-- 2. LEFT 3D ANGLED BOX SPINE (x: 38..92, skewY -22.17deg) -->
  <g transform="translate(38, 46) skewY(-22.17)">
    <rect x="0" y="0" width="54" height="332" rx="2" fill="${spine}"/>
    <rect x="0" y="0" width="54" height="332" rx="2" fill="url(#${uid}-spine-grad)"/>
    <!-- Lid seam line along the spine -->
    <line x1="12" y1="0" x2="12" y2="332" stroke="#000000" stroke-width="1" opacity="0.28"/>
    <line x1="13" y1="0" x2="13" y2="332" stroke="#ffffff" stroke-width="0.6" opacity="0.16"/>
    <!-- Decorative top & bottom spine bands -->
    <rect x="17" y="18" width="26" height="3" fill="${coverAccent}" opacity="0.85"/>
    <rect x="17" y="310" width="26" height="3" fill="${coverAccent}" opacity="0.85"/>
    <!-- Vertical spine title strip -->
    <text x="30" y="166"
          text-anchor="middle"
          transform="rotate(-90 30 166)"
          font-family="'Cormorant Garamond', Georgia, serif"
          font-size="13"
          font-weight="600"
          letter-spacing="1.4"
          fill="${ink}"
          opacity="0.88">${safeSpineTitle}</text>
  </g>

  <!-- 3. FRONT 3D PERSPECTIVE BOX COVER (x: 92..342, skewY +4.12deg) -->
  <g transform="translate(92, 24) skewY(4.12)">
    <g clip-path="url(#${uid}-front-clip)">
      <!-- Base cover color & linen texture -->
      <rect x="0" y="0" width="250" height="332" fill="${coverBg}"/>
      <rect x="0" y="0" width="250" height="332" fill="url(#${uid}-grain)"/>
      <rect x="0" y="0" width="250" height="332" fill="url(#${uid}-linen)"/>

      <!-- Gilded outer & notched inner corner trim -->
      <rect x="10" y="10" width="230" height="312" rx="2" stroke="${coverAccent}" stroke-width="1.35" opacity="0.85"/>
      <path d="M22 16 L228 16 Q230 22 234 24 L234 308 Q230 310 228 316 L22 316 Q20 310 16 308 L16 24 Q20 22 22 16 Z"
            stroke="${coverAccent}" stroke-width="0.8" opacity="0.55"/>

      <!-- Tiny corner gilded diamonds -->
      <polygon points="18,18 21,15 24,18 21,21" fill="${coverAccent}"/>
      <polygon points="226,18 229,15 232,18 229,21" fill="${coverAccent}"/>
      <polygon points="18,314 21,311 24,314 21,317" fill="${coverAccent}"/>
      <polygon points="226,314 229,311 232,314 229,317" fill="${coverAccent}"/>

      <!-- Top micro-folio edition marker -->
      <text x="125" y="33"
            text-anchor="middle"
            font-family="'Plus Jakarta Sans', sans-serif"
            font-size="7.5"
            font-weight="600"
            letter-spacing="2.2"
            fill="${coverAccent}"
            opacity="0.9">${escapeXml(game.players.toUpperCase())}</text>

      <!-- Expressive Editorial Serif Title -->
      ${titleSvg}

      <!-- Subtle hairline rule under title -->
      <line x1="68" y1="${titleStartY + lines.length * lineHeight - 6}" x2="182" y2="${titleStartY + lines.length * lineHeight - 6}" stroke="${coverAccent}" stroke-width="0.9" opacity="0.6"/>

      <!-- Bespoke Engraved Motif Illustration -->
      ${renderMotifArtwork(game, uid)}

      <!-- Bottom Publisher Stamp -->
      <line x1="56" y1="292" x2="194" y2="292" stroke="${coverAccent}" stroke-width="0.7" opacity="0.45"/>
      <text x="125" y="307"
            text-anchor="middle"
            font-family="'Plus Jakarta Sans', sans-serif"
            font-size="8.2"
            font-weight="500"
            letter-spacing="1.4"
            fill="${ink}"
            opacity="0.78">${safePublisher.toUpperCase()}</text>
    </g>

    <!-- Front cover edge bevel highlight -->
    <rect x="0.5" y="0.5" width="249" height="331" rx="3" stroke="#ffffff" stroke-width="0.8" opacity="0.22"/>
  </g>

  <!-- 4. CRISP FRONT-LEFT CORNER HIGHLIGHT RIDGE -->
  <line x1="92" y1="24" x2="92" y2="356" stroke="#ffffff" stroke-width="1.2" opacity="0.35"/>
</svg>`;
}
