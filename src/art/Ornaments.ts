/**
 * Editorial SVG printmaking ornaments, book-plate crests, notched card frames,
 * and the classical gilded Hero Muse illustration for BOARD FOLIO.
 */

let ornamentUid = 0;
function nextUid(prefix: string): string {
  ornamentUid += 1;
  return `${prefix}-${ornamentUid}`;
}

export function getCrestSvg(
  tone: 'gold' | 'navy' | 'azure' = 'gold',
  size = 56
): string {
  const palette = {
    gold: {
      primary: '#f7b538',
      secondary: '#c98f2e',
      highlight: '#fde29c',
      tint: 'rgba(247, 181, 56, 0.08)',
    },
    navy: {
      primary: '#08335d',
      secondary: '#145a86',
      highlight: '#08335d',
      tint: 'rgba(8, 51, 93, 0.06)',
    },
    azure: {
      primary: '#fdffff',
      secondary: '#8bc0e0',
      highlight: '#f7b538',
      tint: 'rgba(253, 255, 255, 0.08)',
    },
  }[tone];

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="${size}" height="${size}" fill="none" aria-hidden="true" class="bf-crest-svg bf-crest--${tone}">
  <!-- Outer Victorian octagonal filigree cartouche -->
  <path d="M36 10 L84 10 Q88 22 100 26 L110 36 L110 84 L100 94 Q88 98 84 110 L36 110 Q32 98 20 94 L10 84 L10 36 L20 26 Q32 22 36 10 Z"
        fill="${palette.tint}" stroke="${palette.primary}" stroke-width="1.5" stroke-linejoin="round"/>
  <!-- Inner parallel hairline cartouche -->
  <path d="M40 16 L80 16 Q84 26 94 30 L104 40 L104 80 L94 90 Q84 94 80 104 L40 104 Q36 94 26 90 L16 80 L16 40 L26 30 Q36 26 40 16 Z"
        stroke="${palette.secondary}" stroke-width="0.9" stroke-dasharray="2 1.5" opacity="0.9"/>
  <!-- Crisp inner diamond-cut octagon -->
  <polygon points="44,23 76,23 97,44 97,76 76,97 44,97 23,76 23,44"
           stroke="${palette.primary}" stroke-width="1.05" opacity="0.85"/>

  <!-- Scroll flourishes: Top & Bottom -->
  <path d="M46 10 C50 3, 56 3, 60 6 C64 3, 70 3, 74 10" stroke="${palette.primary}" stroke-width="1.2" stroke-linecap="round"/>
  <path d="M46 110 C50 117, 56 117, 60 114 C64 117, 70 117, 74 110" stroke="${palette.primary}" stroke-width="1.2" stroke-linecap="round"/>
  <!-- Scroll flourishes: Left & Right -->
  <path d="M10 46 C3 50, 3 56, 6 60 C3 64, 3 70, 10 74" stroke="${palette.primary}" stroke-width="1.2" stroke-linecap="round"/>
  <path d="M110 46 C117 50, 117 56, 114 60 C117 64, 117 70, 110 74" stroke="${palette.primary}" stroke-width="1.2" stroke-linecap="round"/>

  <!-- Corner filigree dots -->
  <circle cx="24" cy="24" r="1.6" fill="${palette.highlight}"/>
  <circle cx="96" cy="24" r="1.6" fill="${palette.highlight}"/>
  <circle cx="24" cy="96" r="1.6" fill="${palette.highlight}"/>
  <circle cx="96" cy="96" r="1.6" fill="${palette.highlight}"/>

  <!-- 4 Playing-Card Suits at N / S / W / E -->
  <!-- Top: Spade -->
  <g transform="translate(60, 31) scale(0.72)" fill="${palette.primary}">
    <path d="M0 -8 C-3 -3, -7 -1, -7 2.5 C-7 5, -4.8 6.4, -2.5 5.4 C-1.5 5, -0.8 4.4, -0.5 3.6 L-2.4 7.8 L2.4 7.8 L0.5 3.6 C0.8 4.4, 1.5 5, 2.5 5.4 C4.8 6.4, 7 5, 7 2.5 C7 -1, 3 -3, 0 -8 Z"/>
  </g>
  <!-- Bottom: Club -->
  <g transform="translate(60, 89) scale(0.72)" fill="${palette.primary}">
    <circle cx="0" cy="-3.6" r="3.4"/>
    <circle cx="-3.8" cy="1.8" r="3.2"/>
    <circle cx="3.8" cy="1.8" r="3.2"/>
    <path d="M-0.9 2.4 L-2.5 7.6 L2.5 7.6 L0.9 2.4 Z"/>
  </g>
  <!-- Left: Diamond -->
  <g transform="translate(30, 60) scale(0.72)" fill="${palette.highlight}">
    <path d="M0 -7.5 C1.5 -3.5, 3.5 -1.5, 6.2 0 C3.5 1.5, 1.5 3.5, 0 7.5 C-1.5 3.5, -3.5 1.5, -6.2 0 C-3.5 -1.5, -1.5 -3.5, 0 -7.5 Z"/>
  </g>
  <!-- Right: Heart -->
  <g transform="translate(90, 60) scale(0.72)" fill="${palette.primary}">
    <path d="M0 7 C-2 4.5, -7 1.4, -7 -2.4 C-7 -5.2, -4.8 -6.8, -2.6 -6.8 C-1 -6.8, -0.2 -5.7, 0 -4.8 C0.2 -5.7, 1 -6.8, 2.6 -6.8 C4.8 -6.8, 7 -5.2, 7 -2.4 C7 1.4, 2 4.5, 0 7 Z"/>
  </g>

  <!-- Central classical serif BF monogram -->
  <text x="60" y="71"
        text-anchor="middle"
        font-family="'Cormorant Garamond', 'Instrument Serif', Georgia, serif"
        font-size="34"
        font-weight="600"
        letter-spacing="-1.5"
        fill="${palette.primary}">BF</text>
  <!-- Hairline horizontal accent ticks flanking monogram -->
  <line x1="39" y1="60" x2="43" y2="60" stroke="${palette.secondary}" stroke-width="0.9"/>
  <line x1="77" y1="60" x2="81" y2="60" stroke="${palette.secondary}" stroke-width="0.9"/>
</svg>`;
}

export function getDiamondSeparatorSvg(tone: 'gold' | 'navy' = 'gold'): string {
  const lineColor = tone === 'gold' ? '#c98f2e' : '#08335d';
  const lineOpacity = tone === 'gold' ? '0.65' : '0.32';
  const dotColor = tone === 'gold' ? '#f7b538' : '#145a86';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 18" width="100%" height="18" preserveAspectRatio="xMidYMid meet" fill="none" aria-hidden="true" class="bf-diamond-sep bf-diamond-sep--${tone}">
  <line x1="8" y1="9" x2="108" y2="9" stroke="${lineColor}" stroke-width="1" opacity="${lineOpacity}"/>
  <line x1="152" y1="9" x2="252" y2="9" stroke="${lineColor}" stroke-width="1" opacity="${lineOpacity}"/>
  <circle cx="8" cy="9" r="1.4" fill="${dotColor}" opacity="0.8"/>
  <circle cx="252" cy="9" r="1.4" fill="${dotColor}" opacity="0.8"/>
  <!-- Tiny flanking pips -->
  <polygon points="114,9 117,6.5 120,9 117,11.5" fill="${lineColor}" opacity="0.8"/>
  <polygon points="140,9 143,6.5 146,9 143,11.5" fill="${lineColor}" opacity="0.8"/>
  <!-- Centered 4-point warm gold diamond -->
  <path d="M130 1.2 L132.4 6.6 L137.8 9 L132.4 11.4 L130 16.8 L127.6 11.4 L122.2 9 L127.6 6.6 Z" fill="#f7b538"/>
  <polygon points="130,5.4 132.6,9 130,12.6 127.4,9" fill="#fde29c"/>
</svg>`;
}

export function getNotchedFrameSvg(
  tone: 'gold' | 'navy' = 'gold',
  doubleBorder = true
): string {
  const outerStroke = tone === 'gold' ? '#f7b538' : '#08335d';
  const innerStroke = tone === 'gold' ? '#c98f2e' : '#145a86';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 520" preserveAspectRatio="none" fill="none" aria-hidden="true" class="bf-notched-frame bf-notched-frame--${tone}">
  <!-- Outer notched playing-card / museum border -->
  <path d="M22 4 L378 4 Q380 18 396 22 L396 498 Q380 502 378 516 L22 516 Q20 502 4 498 L4 22 Q20 18 22 4 Z"
        stroke="${outerStroke}" stroke-width="1.4" vector-effect="non-scaling-stroke"/>
  ${
    doubleBorder
      ? `<path d="M28 11 L372 11 Q375 23 389 28 L389 492 Q375 497 372 509 L28 509 Q25 497 11 492 L11 28 Q25 23 28 11 Z"
        stroke="${innerStroke}" stroke-width="0.85" opacity="0.68" vector-effect="non-scaling-stroke"/>`
      : ''
  }
  <!-- Corner registration hairlines -->
  <path d="M10 10 L18 18 M390 10 L382 18 M10 510 L18 502 M390 510 L382 502"
        stroke="${outerStroke}" stroke-width="0.9" opacity="0.6" vector-effect="non-scaling-stroke"/>
</svg>`;
}

export function getHeroMuseSvg(): string {
  return `<div class="bf-hero-muse-art" style="position:relative;width:100%;max-width:680px;margin:0 auto;display:flex;justify-content:center;align-items:flex-end;pointer-events:none;">
    <img
      src="./assets/muse-hero.jpg"
      alt="Classical gilded illustration of the Board Folio Muse"
      style="width:100%;height:auto;display:block;object-fit:contain;-webkit-mask-image:radial-gradient(ellipse 72% 76% at 50% 50%, #000 58%, transparent 100%);mask-image:radial-gradient(ellipse 72% 76% at 50% 50%, #000 58%, transparent 100%);filter:contrast(1.03) saturate(1.04);"
    />
  </div>`;
}

export function _legacyHeroMuseSvgUnused(): string {
  const uid = nextUid('muse');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 760" width="820" height="760" fill="none" role="img" aria-label="Classical gilded illustration of the Board Folio Muse crowned with lilies, playing cards, chess pieces, dice, and a storybook" class="bf-hero-muse-svg">
  <defs>
    <!-- Warm cream-gold porcelain skin -->
    <radialGradient id="${uid}-skin" cx="48%" cy="38%" r="60%">
      <stop offset="0%" stop-color="#fdf0d5"/>
      <stop offset="52%" stop-color="#f7dfbc"/>
      <stop offset="84%" stop-color="#e8bc84"/>
      <stop offset="100%" stop-color="#c98f2e"/>
    </radialGradient>

    <linearGradient id="${uid}-neck" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#c98f2e"/>
      <stop offset="28%" stop-color="#e8bc84"/>
      <stop offset="72%" stop-color="#f7dfbc"/>
      <stop offset="100%" stop-color="#e4b67d"/>
    </linearGradient>

    <!-- Golden-ochre flowing hair gradients -->
    <linearGradient id="${uid}-hair-main" x1="15%" y1="0%" x2="85%" y2="100%">
      <stop offset="0%" stop-color="#fbe19c"/>
      <stop offset="30%" stop-color="#f0b94b"/>
      <stop offset="68%" stop-color="#c98f2e"/>
      <stop offset="100%" stop-color="#7c5015"/>
    </linearGradient>

    <linearGradient id="${uid}-hair-deep" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#b57a20"/>
      <stop offset="55%" stop-color="#8b5a17"/>
      <stop offset="100%" stop-color="#53320a"/>
    </linearGradient>

    <linearGradient id="${uid}-gold-foil" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fff0bc"/>
      <stop offset="35%" stop-color="#f7b538"/>
      <stop offset="75%" stop-color="#c98f2e"/>
      <stop offset="100%" stop-color="#8a5a14"/>
    </linearGradient>

    <linearGradient id="${uid}-lily-petal" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#fffdf7"/>
      <stop offset="55%" stop-color="#f7ebd2"/>
      <stop offset="100%" stop-color="#dfb26c"/>
    </linearGradient>

    <linearGradient id="${uid}-card-face" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fffcf2"/>
      <stop offset="65%" stop-color="#f5e4c2"/>
      <stop offset="100%" stop-color="#dfb774"/>
    </linearGradient>

    <linearGradient id="${uid}-drape" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#f7e7c8"/>
      <stop offset="48%" stop-color="#dfb574"/>
      <stop offset="100%" stop-color="#9e6d23"/>
    </linearGradient>

    <radialGradient id="${uid}-halo" cx="50%" cy="46%" r="48%">
      <stop offset="0%" stop-color="#f7b538" stop-opacity="0.22"/>
      <stop offset="55%" stop-color="#c98f2e" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="#08335d" stop-opacity="0"/>
    </radialGradient>

    <radialGradient id="${uid}-blush" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#d88656" stop-opacity="0.32"/>
      <stop offset="100%" stop-color="#d88656" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <!-- 1. CELESTIAL ASTROLABE HALO & ENGRAVED RAYS -->
  <g opacity="0.9">
    <circle cx="410" cy="360" r="320" fill="url(#${uid}-halo)"/>
    <circle cx="410" cy="340" r="245" stroke="#f7b538" stroke-width="0.9" stroke-dasharray="3 6" opacity="0.45"/>
    <circle cx="410" cy="340" r="218" stroke="#c98f2e" stroke-width="0.7" opacity="0.35"/>
    <!-- Delicate radial copperplate sunburst rays -->
    <g stroke="#f7b538" stroke-width="0.85" opacity="0.32">
      <line x1="410" y1="54" x2="410" y2="112"/>
      <line x1="286" y1="84" x2="314" y2="136"/>
      <line x1="534" y1="84" x2="506" y2="136"/>
      <line x1="184" y1="158" x2="228" y2="196"/>
      <line x1="636" y1="158" x2="592" y2="196"/>
      <line x1="126" y1="262" x2="178" y2="280"/>
      <line x1="694" y1="262" x2="642" y2="280"/>
      <line x1="112" y1="382" x2="162" y2="376"/>
      <line x1="708" y1="382" x2="658" y2="376"/>
    </g>
  </g>

  <!-- 2. BACK LAYER OF FLOWING WAVY GOLDEN-OCHRE HAIR -->
  <g stroke="#2b1b0e" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">
    <!-- Deep shadow hair sweep left -->
    <path d="M350 180 C250 165, 152 215, 118 312 C90 392, 134 468, 78 552 C142 568, 206 534, 244 484 C274 532, 232 612, 168 656 C248 666, 314 618, 344 552 Z"
          fill="url(#${uid}-hair-deep)"/>
    <!-- Deep shadow hair sweep right -->
    <path d="M470 180 C570 165, 668 215, 702 312 C730 392, 686 468, 742 552 C678 568, 614 534, 576 484 C546 532, 588 612, 652 656 C572 666, 506 618, 476 552 Z"
          fill="url(#${uid}-hair-deep)"/>
  </g>

  <!-- 3. FANNED ENGRAVED GOLD PLAYING CARDS (tucked behind left & right hair) -->
  <!-- Left Card Fan: Ace of Spades & Gold Filigree Back -->
  <g transform="translate(158, 224) rotate(-26)">
    <rect x="0" y="0" width="84" height="118" rx="7" fill="url(#${uid}-gold-foil)" stroke="#2b1b0e" stroke-width="1.6"/>
    <rect x="7" y="7" width="70" height="104" rx="4" fill="none" stroke="#2b1b0e" stroke-width="1" stroke-dasharray="2 2"/>
    <polygon points="42,24 58,59 42,94 26,59" fill="none" stroke="#2b1b0e" stroke-width="1.1"/>
    <circle cx="42" cy="59" r="9" fill="#fdf0d5" stroke="#2b1b0e" stroke-width="1"/>
  </g>
  <g transform="translate(192, 198) rotate(-12)">
    <rect x="0" y="0" width="86" height="120" rx="7" fill="url(#${uid}-card-face)" stroke="#2b1b0e" stroke-width="1.6"/>
    <rect x="6" y="6" width="74" height="108" rx="4" fill="none" stroke="#c98f2e" stroke-width="1"/>
    <text x="14" y="25" font-family="'Cormorant Garamond', Georgia, serif" font-size="18" font-weight="600" fill="#2b1b0e">A</text>
    <!-- Central Engraved Spade -->
    <g transform="translate(43, 60) scale(1.75)" fill="#2b1b0e">
      <path d="M0 -10 C-4 -4, -9 -1, -9 3 C-9 6.2, -6 7.8, -3 6.5 C-1.8 6, -1 5.2, -0.6 4.4 L-3 9.5 L3 9.5 L0.6 4.4 C1 5.2, 1.8 6, 3 6.5 C6 7.8, 9 6.2, 9 3 C9 -1, 4 -4, 0 -10 Z"/>
    </g>
    <circle cx="43" cy="58" r="2.2" fill="#f7b538"/>
  </g>

  <!-- Right Card: Queen of Diamonds -->
  <g transform="translate(566, 212) rotate(17)">
    <rect x="0" y="0" width="86" height="120" rx="7" fill="url(#${uid}-card-face)" stroke="#2b1b0e" stroke-width="1.6"/>
    <rect x="6" y="6" width="74" height="108" rx="4" fill="none" stroke="#c98f2e" stroke-width="1"/>
    <text x="13" y="25" font-family="'Cormorant Garamond', Georgia, serif" font-size="17" font-weight="600" fill="#8b3220">Q</text>
    <path d="M43 34 L58 60 L43 86 L28 60 Z" fill="#f7b538" stroke="#2b1b0e" stroke-width="1.3"/>
    <path d="M43 44 L51 60 L43 76 L35 60 Z" fill="#fffdf7" stroke="#c98f2e" stroke-width="0.9"/>
  </g>

  <!-- 4. CHESS KING (Right Crown) & D20 POLYHEDRAL DIE (Upper Right) -->
  <!-- Gilded Chess King rising from right crown -->
  <g transform="translate(514, 128) rotate(16)" stroke="#2b1b0e" stroke-width="1.5" stroke-linejoin="round">
    <!-- Cross finial -->
    <path d="M22 0 L22 14 M16 6 L28 6" stroke-width="2.2" stroke-linecap="round"/>
    <!-- Crown & head -->
    <path d="M12 16 L32 16 L29 28 L15 28 Z" fill="url(#${uid}-gold-foil)"/>
    <ellipse cx="22" cy="30" rx="10" ry="3.2" fill="#fde29c"/>
    <!-- Tapered body -->
    <path d="M15 33 C14 48, 10 60, 7 74 L37 74 C34 60, 30 48, 29 33 Z" fill="url(#${uid}-gold-foil)"/>
    <line x1="22" y1="36" x2="22" y2="70" stroke="#fff0bc" stroke-width="1.1" opacity="0.7"/>
    <!-- Pedestal base -->
    <path d="M4 74 L40 74 L42 82 L2 82 Z" fill="#c98f2e"/>
  </g>

  <!-- Polyhedral d20 Icosahedron -->
  <g transform="translate(612, 344) rotate(14)" stroke="#2b1b0e" stroke-width="1.4" stroke-linejoin="round">
    <polygon points="34,0 64,17 64,51 34,68 4,51 4,17" fill="url(#${uid}-gold-foil)"/>
    <polygon points="34,11 54,46 14,46" fill="#fdf0d5"/>
    <line x1="34" y1="0" x2="34" y2="11"/>
    <line x1="64" y1="17" x2="34" y2="11"/>
    <line x1="4" y1="17" x2="34" y2="11"/>
    <line x1="64" y1="17" x2="54" y2="46"/>
    <line x1="64" y1="51" x2="54" y2="46"/>
    <line x1="34" y1="68" x2="54" y2="46"/>
    <line x1="34" y1="68" x2="14" y2="46"/>
    <line x1="4" y1="51" x2="14" y2="46"/>
    <line x1="4" y1="17" x2="14" y2="46"/>
    <text x="34" y="38" text-anchor="middle" font-family="'Cormorant Garamond', Georgia, serif" font-size="14" font-weight="700" fill="#2b1b0e" stroke="none">20</text>
  </g>

  <!-- 5. MAIN FLOWING GOLDEN-OCHRE HAIR WAVES (Mid Layer) -->
  <g stroke="#2b1b0e" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round">
    <!-- Left lush cascading waves -->
    <path d="M410 154 C324 148, 240 198, 206 286 C178 358, 204 428, 152 496 C126 530, 108 564, 134 606 C178 594, 224 552, 256 492 C282 442, 286 382, 314 338 C326 266, 360 212, 410 206 Z"
          fill="url(#${uid}-hair-main)"/>
    <!-- Right lush cascading waves -->
    <path d="M410 154 C496 148, 580 198, 614 286 C642 358, 616 428, 668 496 C694 530, 712 564, 686 606 C642 594, 596 552, 564 492 C538 442, 534 382, 506 338 C494 266, 460 212, 410 206 Z"
          fill="url(#${uid}-hair-main)"/>
  </g>

  <!-- Engraved copperplate hair-strand linework -->
  <g stroke="#2b1b0e" stroke-width="1" opacity="0.65" fill="none" stroke-linecap="round">
    <path d="M350 182 C276 196, 226 254, 212 332 C202 392, 214 446, 166 516"/>
    <path d="M332 208 C264 234, 238 304, 232 372 C226 434, 204 494, 158 552"/>
    <path d="M312 248 C272 292, 268 356, 256 418 C244 476, 204 534, 176 574"/>
    <path d="M222 252 C176 296, 158 358, 148 418"/>
    <path d="M470 182 C544 196, 594 254, 608 332 C618 392, 606 446, 654 516"/>
    <path d="M488 208 C556 234, 582 304, 588 372 C594 434, 616 494, 662 552"/>
    <path d="M508 248 C548 292, 552 356, 564 418 C576 476, 616 534, 644 574"/>
    <path d="M598 252 C644 296, 662 358, 672 418"/>
  </g>
  <!-- Gilded highlight ribbons in hair -->
  <g stroke="#fff0bc" stroke-width="1.35" opacity="0.55" fill="none" stroke-linecap="round">
    <path d="M342 192 C282 212, 238 268, 224 334"/>
    <path d="M478 192 C538 212, 582 268, 596 334"/>
    <path d="M214 396 C198 446, 178 486, 146 530"/>
    <path d="M606 396 C622 446, 642 486, 674 530"/>
  </g>

  <!-- 6. NECK, SHOULDERS, CLASSICAL DRAPERY & PEARL NECKLACE -->
  <g stroke="#2b1b0e" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">
    <!-- Sculpted shoulders & classical bust -->
    <path d="M364 452 L364 518 C326 530, 282 558, 256 618 C292 646, 352 664, 410 664 C468 664, 528 646, 564 618 C538 558, 494 530, 456 518 L456 452 Z"
          fill="url(#${uid}-neck)"/>
    <!-- Classical pleated mantle / drapery over shoulders -->
    <path d="M254 618 C286 574, 332 554, 366 572 C392 586, 428 586, 454 572 C488 554, 534 574, 566 618 C534 658, 474 686, 410 686 C346 686, 286 658, 254 618 Z"
          fill="url(#${uid}-drape)"/>
    <!-- Drapery folds -->
    <path d="M294 592 C338 618, 376 628, 410 628 C444 628, 482 618, 526 592" fill="none" stroke="#2b1b0e" stroke-width="1.1" opacity="0.7"/>
    <path d="M312 624 C354 644, 384 650, 410 650 C436 650, 466 644, 508 624" fill="none" stroke="#2b1b0e" stroke-width="1.05" opacity="0.6"/>
    <!-- Clavicle engraving lines -->
    <path d="M332 544 C356 538, 380 544, 396 552" fill="none" stroke="#8a5a14" stroke-width="1.1"/>
    <path d="M488 544 C464 538, 440 544, 424 552" fill="none" stroke="#8a5a14" stroke-width="1.1"/>
    <!-- Shadow hatching under chin -->
    <path d="M372 478 C394 494, 426 494, 448 478" fill="none" stroke="#8a5a14" stroke-width="1.1" opacity="0.75"/>
    <path d="M378 488 C398 500, 422 500, 442 488" fill="none" stroke="#8a5a14" stroke-width="0.9" opacity="0.6"/>
  </g>

  <!-- Pearl Necklace & Gilded Diamond Pendant -->
  <g stroke="#2b1b0e" stroke-width="1.1">
    <path d="M352 522 Q410 562 468 522" fill="none" stroke="#c98f2e" stroke-width="1.2"/>
    <circle cx="358" cy="527" r="4.2" fill="#fffdf7"/>
    <circle cx="368" cy="534" r="4.5" fill="#fffdf7"/>
    <circle cx="379" cy="540" r="4.8" fill="#fffdf7"/>
    <circle cx="391" cy="545" r="5" fill="#fffdf7"/>
    <circle cx="403" cy="548" r="5.2" fill="#fffdf7"/>
    <circle cx="417" cy="548" r="5.2" fill="#fffdf7"/>
    <circle cx="429" cy="545" r="5" fill="#fffdf7"/>
    <circle cx="441" cy="540" r="4.8" fill="#fffdf7"/>
    <circle cx="452" cy="534" r="4.5" fill="#fffdf7"/>
    <circle cx="462" cy="527" r="4.2" fill="#fffdf7"/>
    <!-- Central gilded diamond drop -->
    <path d="M410 552 L420 568 L410 586 L400 568 Z" fill="url(#${uid}-gold-foil)"/>
    <path d="M410 558 L415 568 L410 578 L405 568 Z" fill="#fffdf7" stroke="none"/>
  </g>

  <!-- 7. EARS & GILDED TEARDROP EARRINGS -->
  <g stroke="#2b1b0e" stroke-width="1.4" stroke-linejoin="round">
    <!-- Left ear & teardrop -->
    <path d="M312 344 C298 346, 296 374, 310 388" fill="#e8bc84"/>
    <line x1="306" y1="388" x2="306" y2="399" stroke="#f7b538" stroke-width="1.6"/>
    <path d="M306 398 C301 408, 297 418, 306 426 C315 418, 311 408, 306 398 Z" fill="url(#${uid}-gold-foil)"/>
    <circle cx="306" cy="414" r="2.2" fill="#fffdf7" stroke="none"/>
    <!-- Right ear & teardrop -->
    <path d="M508 344 C522 346, 524 374, 510 388" fill="#e8bc84"/>
    <line x1="514" y1="388" x2="514" y2="399" stroke="#f7b538" stroke-width="1.6"/>
    <path d="M514 398 C509 408, 505 418, 514 426 C523 418, 519 408, 514 398 Z" fill="url(#${uid}-gold-foil)"/>
    <circle cx="514" cy="414" r="2.2" fill="#fffdf7" stroke="none"/>
  </g>

  <!-- 8. SERENE CLASSICAL FACE PORTRAIT (Closed Eyes, Sculpted Features) -->
  <g>
    <!-- Classical oval face contour -->
    <path d="M314 314 C312 248, 352 214, 410 214 C468 214, 508 248, 506 314 C504 378, 480 434, 444 464 C428 477, 420 482, 410 482 C400 482, 392 477, 376 464 C340 434, 316 378, 314 314 Z"
          fill="url(#${uid}-skin)" stroke="#2b1b0e" stroke-width="1.75"/>

    <!-- Subtle sculpted cheek warmth -->
    <ellipse cx="352" cy="378" rx="28" ry="18" fill="url(#${uid}-blush)"/>
    <ellipse cx="468" cy="378" rx="28" ry="18" fill="url(#${uid}-blush)"/>

    <!-- Temple & jaw copperplate contour shading -->
    <path d="M326 356 C332 406, 354 442, 386 464" stroke="#c98f2e" stroke-width="1.1" opacity="0.5" fill="none"/>
    <path d="M494 356 C488 406, 466 442, 434 464" stroke="#c98f2e" stroke-width="1.1" opacity="0.5" fill="none"/>

    <!-- Delicate arched brows -->
    <path d="M336 320 C352 308, 374 308, 392 318" stroke="#2b1b0e" stroke-width="1.9" stroke-linecap="round" fill="none"/>
    <path d="M484 320 C468 308, 446 308, 428 318" stroke="#2b1b0e" stroke-width="1.9" stroke-linecap="round" fill="none"/>

    <!-- Sculpted eyelid creases -->
    <path d="M342 336 C356 328, 374 329, 388 338" stroke="#9e6d23" stroke-width="1" fill="none" opacity="0.75"/>
    <path d="M478 336 C464 328, 446 329, 432 338" stroke="#9e6d23" stroke-width="1" fill="none" opacity="0.75"/>

    <!-- Serene closed eyes with delicate downward-swept lashes -->
    <path d="M340 344 C354 356, 376 356, 390 346" stroke="#2b1b0e" stroke-width="2.2" stroke-linecap="round" fill="none"/>
    <path d="M344 348 L337 353 M354 352 L349 358 M366 354 L364 360 M378 352 L380 357" stroke="#2b1b0e" stroke-width="1.2" stroke-linecap="round"/>

    <path d="M480 344 C466 356, 444 356, 430 346" stroke="#2b1b0e" stroke-width="2.2" stroke-linecap="round" fill="none"/>
    <path d="M476 348 L483 353 M466 352 L471 358 M454 354 L456 360 M442 352 L440 357" stroke="#2b1b0e" stroke-width="1.2" stroke-linecap="round"/>

    <!-- Classical nose bridge & delicate tip -->
    <path d="M401 324 C400 352, 397 374, 394 388 C392 394, 396 398, 403 398" stroke="#2b1b0e" stroke-width="1.35" stroke-linecap="round" fill="none"/>
    <path d="M419 324 C420 352, 422 374, 424 386" stroke="#c98f2e" stroke-width="1" stroke-linecap="round" fill="none" opacity="0.65"/>
    <path d="M398 398 C404 402, 416 402, 422 398" stroke="#2b1b0e" stroke-width="1.35" stroke-linecap="round" fill="none"/>
    <path d="M404 395 Q410 398 416 395" stroke="#8a5a14" stroke-width="0.9" fill="none"/>

    <!-- Gentle Renaissance lips -->
    <path d="M382 426 C392 420, 402 421, 410 424 C418 421, 428 420, 438 426 C428 431, 418 431, 410 430 C402 431, 392 431, 382 426 Z"
          fill="#d99a6c" stroke="#2b1b0e" stroke-width="1.25" stroke-linejoin="round"/>
    <path d="M386 427 C396 439, 424 439, 434 427" fill="#e5ab7f" stroke="#2b1b0e" stroke-width="1.25"/>
    <!-- Subtle chin dimple shadow -->
    <path d="M402 454 Q410 458 418 454" stroke="#b57a20" stroke-width="1.1" stroke-linecap="round" fill="none"/>
  </g>

  <!-- 9. PARTED FOREHEAD HAIR LOCKS FRAMING THE FACE -->
  <g stroke="#2b1b0e" stroke-width="1.55" stroke-linejoin="round">
    <path d="M410 208 C374 214, 336 244, 314 294 C306 254, 336 202, 410 190 Z" fill="url(#${uid}-hair-main)"/>
    <path d="M410 208 C446 214, 484 244, 506 294 C514 254, 484 202, 410 190 Z" fill="url(#${uid}-hair-main)"/>
  </g>

  <!-- 10. BOTANICAL CREAM-AND-GOLD LILIES WOVEN INTO HER CROWN & HAIR -->
  <!-- Crown Centerpiece Lily -->
  <g transform="translate(410, 174)" stroke="#2b1b0e" stroke-width="1.35" stroke-linejoin="round">
    <!-- Laurel leaves behind -->
    <path d="M-18 14 C-44 6, -66 -12, -82 -26 C-56 -22, -32 -8, -14 8 Z" fill="#c98f2e"/>
    <path d="M18 14 C44 6, 66 -12, 82 -26 C56 -22, 32 -8, 14 8 Z" fill="#c98f2e"/>
    <!-- 6-petal classical lily -->
    <path d="M0 0 C-14 -24, -12 -52, 0 -66 C12 -52, 14 -24, 0 0 Z" fill="url(#${uid}-lily-petal)"/>
    <path d="M0 0 C-26 -14, -50 -24, -62 -16 C-50 0, -26 8, 0 0 Z" fill="url(#${uid}-lily-petal)"/>
    <path d="M0 0 C26 -14, 50 -24, 62 -16 C50 0, 26 8, 0 0 Z" fill="url(#${uid}-lily-petal)"/>
    <path d="M0 0 C-28 6, -46 24, -44 38 C-26 34, -10 18, 0 0 Z" fill="url(#${uid}-lily-petal)"/>
    <path d="M0 0 C28 6, 46 24, 44 38 C26 34, 10 18, 0 0 Z" fill="url(#${uid}-lily-petal)"/>
    <path d="M0 0 C-10 18, -8 34, 0 42 C8 34, 10 18, 0 0 Z" fill="url(#${uid}-lily-petal)"/>
    <!-- Engraved petal midribs -->
    <line x1="0" y1="-6" x2="0" y2="-52" stroke="#c98f2e" stroke-width="0.9"/>
    <line x1="-6" y1="-2" x2="-46" y2="-13" stroke="#c98f2e" stroke-width="0.9"/>
    <line x1="6" y1="-2" x2="46" y2="-13" stroke="#c98f2e" stroke-width="0.9"/>
    <!-- Gilded stamens -->
    <path d="M0 0 Q-12 -18 -18 -26 M0 0 Q12 -18 18 -26 M0 0 L0 -32" stroke="#8a5a14" stroke-width="1.1" fill="none"/>
    <ellipse cx="-18" cy="-27" rx="3.2" ry="1.8" transform="rotate(-30 -18 -27)" fill="#f7b538"/>
    <ellipse cx="18" cy="-27" rx="3.2" ry="1.8" transform="rotate(30 18 -27)" fill="#f7b538"/>
    <ellipse cx="0" cy="-33" rx="3.2" ry="1.8" fill="#f7b538"/>
    <circle cx="0" cy="0" r="4" fill="#f7b538"/>
  </g>

  <!-- Left Temple Lily -->
  <g transform="translate(292, 248) rotate(-32) scale(0.78)" stroke="#2b1b0e" stroke-width="1.4" stroke-linejoin="round">
    <path d="M0 0 C-14 -22, -12 -48, 0 -62 C12 -48, 14 -22, 0 0 Z" fill="url(#${uid}-lily-petal)"/>
    <path d="M0 0 C-24 -12, -46 -22, -58 -14 C-46 0, -24 8, 0 0 Z" fill="url(#${uid}-lily-petal)"/>
    <path d="M0 0 C24 -12, 46 -22, 58 -14 C46 0, 24 8, 0 0 Z" fill="url(#${uid}-lily-petal)"/>
    <path d="M0 0 C-24 8, -38 24, -36 36 C-20 32, -8 18, 0 0 Z" fill="url(#${uid}-lily-petal)"/>
    <path d="M0 0 C24 8, 38 24, 36 36 C20 32, 8 18, 0 0 Z" fill="url(#${uid}-lily-petal)"/>
    <circle cx="0" cy="0" r="4.5" fill="#f7b538"/>
  </g>

  <!-- Right Temple Lily -->
  <g transform="translate(528, 248) rotate(32) scale(0.78)" stroke="#2b1b0e" stroke-width="1.4" stroke-linejoin="round">
    <path d="M0 0 C-14 -22, -12 -48, 0 -62 C12 -48, 14 -22, 0 0 Z" fill="url(#${uid}-lily-petal)"/>
    <path d="M0 0 C-24 -12, -46 -22, -58 -14 C-46 0, -24 8, 0 0 Z" fill="url(#${uid}-lily-petal)"/>
    <path d="M0 0 C24 -12, 46 -22, 58 -14 C46 0, 24 8, 0 0 Z" fill="url(#${uid}-lily-petal)"/>
    <path d="M0 0 C-24 8, -38 24, -36 36 C-20 32, -8 18, 0 0 Z" fill="url(#${uid}-lily-petal)"/>
    <path d="M0 0 C24 8, 38 24, 36 36 C20 32, 8 18, 0 0 Z" fill="url(#${uid}-lily-petal)"/>
    <circle cx="0" cy="0" r="4.5" fill="#f7b538"/>
  </g>

  <!-- 11. TABLETOP RELICS WOVEN INTO LOWER HAIR CASCADES -->
  <!-- Engraved Chess Knight (Left Hair Wave) -->
  <g transform="translate(134, 364) rotate(-14)" stroke="#2b1b0e" stroke-width="1.5" stroke-linejoin="round">
    <path d="M22 6 C28 6, 36 12, 40 22 C44 32, 46 46, 42 60 L12 60 C12 48, 18 42, 22 36 C16 36, 10 38, 6 34 C4 30, 8 24, 14 20 L12 10 L20 14 Z"
          fill="url(#${uid}-gold-foil)"/>
    <circle cx="21" cy="21" r="1.8" fill="#2b1b0e"/>
    <path d="M8 60 L46 60 L48 68 L6 68 Z" fill="#c98f2e"/>
  </g>

  <!-- Miniature Gilded Storybook / Folio (Lower Left Hair Cascade) -->
  <g transform="translate(186, 514) rotate(-16)" stroke="#2b1b0e" stroke-width="1.5" stroke-linejoin="round">
    <!-- Back cover & gold-edged page block -->
    <path d="M8 6 L72 6 L72 88 L8 88 Z" fill="#8b5a17"/>
    <path d="M12 10 L76 10 L76 92 L12 92 Z" fill="#fdf0d5"/>
    <!-- Front gilded cover -->
    <path d="M0 14 L64 14 L64 96 L0 96 Z" fill="url(#${uid}-gold-foil)"/>
    <!-- Spine ribs -->
    <line x1="10" y1="14" x2="10" y2="96" stroke="#2b1b0e" stroke-width="1.2"/>
    <line x1="0" y1="30" x2="10" y2="30" stroke="#2b1b0e" stroke-width="1.1"/>
    <line x1="0" y1="55" x2="10" y2="55" stroke="#2b1b0e" stroke-width="1.1"/>
    <line x1="0" y1="80" x2="10" y2="80" stroke="#2b1b0e" stroke-width="1.1"/>
    <!-- Cover cartouche & ribbon bookmark -->
    <rect x="17" y="24" width="38" height="60" rx="2" fill="none" stroke="#2b1b0e" stroke-width="1"/>
    <polygon points="36,38 45,54 36,70 27,54" fill="#fdf0d5" stroke="#2b1b0e" stroke-width="1"/>
    <path d="M44 92 L44 114 L50 108 L56 114 L56 92 Z" fill="#c9382b"/>
  </g>

  <!-- Engraved Chess Pawn (Lower Left Accent) -->
  <g transform="translate(274, 578) rotate(8) scale(0.82)" stroke="#2b1b0e" stroke-width="1.5" stroke-linejoin="round">
    <circle cx="20" cy="14" r="10" fill="url(#${uid}-gold-foil)"/>
    <ellipse cx="20" cy="26" rx="11" ry="3" fill="#fde29c"/>
    <path d="M14 29 C13 40, 10 48, 6 56 L34 56 C30 48, 27 40, 26 29 Z" fill="url(#${uid}-gold-foil)"/>
    <rect x="4" y="56" width="32" height="7" rx="2" fill="#c98f2e"/>
  </g>

  <!-- Tilted Gilded D6 Die (Lower Right Hair Cascade) -->
  <g transform="translate(566, 514) rotate(16)" stroke="#2b1b0e" stroke-width="1.5" stroke-linejoin="round">
    <!-- Top face -->
    <polygon points="32,0 64,16 32,32 0,16" fill="#fff0bc"/>
    <!-- Left face -->
    <polygon points="0,16 32,32 32,66 0,50" fill="url(#${uid}-gold-foil)"/>
    <!-- Right face -->
    <polygon points="64,16 32,32 32,66 64,50" fill="#c98f2e"/>
    <!-- Pips -->
    <circle cx="32" cy="16" r="2.8" fill="#2b1b0e" stroke="none"/>
    <circle cx="11" cy="31" r="2.4" fill="#2b1b0e" stroke="none"/>
    <circle cx="21" cy="49" r="2.4" fill="#2b1b0e" stroke="none"/>
    <circle cx="43" cy="36" r="2.4" fill="#2b1b0e" stroke="none"/>
    <circle cx="48" cy="44" r="2.4" fill="#2b1b0e" stroke="none"/>
    <circle cx="53" cy="52" r="2.4" fill="#2b1b0e" stroke="none"/>
  </g>

  <!-- Lower Right Small Lily -->
  <g transform="translate(544, 444) rotate(48) scale(0.62)" stroke="#2b1b0e" stroke-width="1.5" stroke-linejoin="round">
    <path d="M0 0 C-14 -22, -12 -48, 0 -62 C12 -48, 14 -22, 0 0 Z" fill="url(#${uid}-lily-petal)"/>
    <path d="M0 0 C-24 -12, -46 -22, -58 -14 C-46 0, -24 8, 0 0 Z" fill="url(#${uid}-lily-petal)"/>
    <path d="M0 0 C24 -12, 46 -22, 58 -14 C46 0, 24 8, 0 0 Z" fill="url(#${uid}-lily-petal)"/>
    <path d="M0 0 C-24 8, -38 24, -36 36 C-20 32, -8 18, 0 0 Z" fill="url(#${uid}-lily-petal)"/>
    <path d="M0 0 C24 8, 38 24, 36 36 C20 32, 8 18, 0 0 Z" fill="url(#${uid}-lily-petal)"/>
    <circle cx="0" cy="0" r="4.5" fill="#f7b538"/>
  </g>

  <!-- 12. SCATTERED GILDED 4-POINT STARS & BOOKPLATE SPARKS -->
  <g fill="#f7b538">
    <path d="M254 114 L256.5 121.5 L264 124 L256.5 126.5 L254 134 L251.5 126.5 L244 124 L251.5 121.5 Z"/>
    <path d="M634 156 L636 162 L642 164 L636 166 L634 172 L632 166 L626 164 L632 162 Z"/>
    <path d="M108 456 L110 462 L116 464 L110 466 L108 472 L106 466 L100 464 L106 462 Z"/>
    <path d="M708 438 L710.5 445.5 L718 448 L710.5 450.5 L708 458 L705.5 450.5 L698 448 L705.5 445.5 Z"/>
    <circle cx="318" cy="112" r="2.2" opacity="0.85"/>
    <circle cx="496" cy="96" r="2.2" opacity="0.85"/>
    <circle cx="144" cy="296" r="2" opacity="0.7"/>
    <circle cx="688" cy="292" r="2" opacity="0.7"/>
    <circle cx="410" cy="706" r="2.4" opacity="0.8"/>
  </g>
</svg>`;
}
