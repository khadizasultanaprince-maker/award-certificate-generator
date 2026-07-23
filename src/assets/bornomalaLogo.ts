// Official Logo SVG & Data URL for Bornomala Kindergarten (বর্ণমালা কিন্ডারগার্টেন, আড়াল, কাপাসিয়া, গাজীপুর)

export const BORNOMALA_LOGO_SVG_RAW = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300">
  <defs>
    <path id="outerTopArc" d="M 32 150 A 118 118 0 0 1 268 150" fill="none" />
    <path id="outerBottomArc" d="M 268 150 A 118 118 0 0 1 32 150" fill="none" />
    <path id="innerTopArc" d="M 64 150 A 86 86 0 0 1 236 150" fill="none" />
  </defs>

  <!-- Outer Green Circle Ring -->
  <circle cx="150" cy="150" r="144" fill="#0C8040" stroke="#065F2C" stroke-width="4" />

  <!-- Outer Ring Top White Text: বর্ণমালা কিন্ডারগার্টেন -->
  <text fill="#FFFFFF" font-family="'Kalpurush', 'Noto Serif Bengali', 'Anek Bangla', sans-serif" font-size="21" font-weight="900" letter-spacing="1">
    <textPath href="#outerTopArc" startOffset="50%" text-anchor="middle">
      বর্ণমালা কিন্ডারগার্টেন
    </textPath>
  </text>

  <!-- Outer Ring Bottom White Text: আড়াল , কাপাসিয়া , গাজীপুর -->
  <text fill="#FFFFFF" font-family="'Kalpurush', 'Noto Serif Bengali', 'Anek Bangla', sans-serif" font-size="17" font-weight="800" letter-spacing="0.5">
    <textPath href="#outerBottomArc" startOffset="50%" text-anchor="middle">
      আড়াল , কাপাসিয়া , গাজীপুর
    </textPath>
  </text>

  <!-- Red Side Accent Dots -->
  <circle cx="38" cy="150" r="13" fill="#DC2626" stroke="#991B1B" stroke-width="1.5" />
  <circle cx="262" cy="150" r="13" fill="#DC2626" stroke="#991B1B" stroke-width="1.5" />

  <!-- Inner Yellow Circle -->
  <circle cx="150" cy="150" r="96" fill="#FFE600" stroke="#0C8040" stroke-width="5" />

  <!-- Inner Yellow Circle Top Red Curved Motto -->
  <text fill="#CC0000" font-family="'Kalpurush', 'Noto Serif Bengali', 'Anek Bangla', sans-serif" font-size="15" font-weight="900">
    <textPath href="#innerTopArc" startOffset="50%" text-anchor="middle">
      “পড় তোমার প্রভুর নামে”
    </textPath>
  </text>

  <!-- Lit Candle Graphic -->
  <g transform="translate(150, 106)">
    <!-- Flame outer & inner -->
    <path d="M0 -22 C-7 -10 -5 0 0 6 C5 0 7 -10 0 -22 Z" fill="#2563EB" />
    <path d="M0 -18 C-3 -9 -2 0 0 4 C2 0 3 -9 0 -18 Z" fill="#FFE600" />
    <!-- Candle Stick -->
    <rect x="-7" y="6" width="14" height="28" fill="#FFFFFF" stroke="#1E293B" stroke-width="2" rx="1" />
  </g>

  <!-- Open Book Graphic -->
  <g transform="translate(150, 168)">
    <path d="M -65 10 Q -32 -4 0 8 Q 32 -4 65 10 L 65 48 Q 32 34 0 46 Q -32 34 -65 48 Z" fill="#FFFFFF" stroke="#1E293B" stroke-width="3.5" />
    <line x1="0" y1="8" x2="0" y2="46" stroke="#1E293B" stroke-width="3" />
    
    <!-- Left Page Text -->
    <text x="-32" y="26" fill="#1E3A8A" font-family="'Kalpurush', 'Noto Serif Bengali', sans-serif" font-size="20" font-weight="900" text-anchor="middle">অ</text>
    <text x="-32" y="44" fill="#1E3A8A" font-family="'Kalpurush', 'Noto Serif Bengali', sans-serif" font-size="20" font-weight="900" text-anchor="middle">ক</text>

    <!-- Right Page Text -->
    <text x="32" y="26" fill="#1E3A8A" font-family="'Kalpurush', 'Noto Serif Bengali', sans-serif" font-size="20" font-weight="900" text-anchor="middle">১</text>
    <text x="32" y="44" fill="#1E3A8A" font-family="'Anek Bangla', 'Arial', sans-serif" font-size="20" font-weight="900" text-anchor="middle">A</text>
  </g>

  <!-- Established Year Text -->
  <text x="150" y="230" fill="#000000" font-family="'Kalpurush', 'Noto Serif Bengali', sans-serif" font-size="16" font-weight="900" text-anchor="middle">
    স্থাপিত:২০০৫
  </text>
</svg>`;

export const BORNOMALA_LOGO_DATA_URL = `data:image/svg+xml;utf8,${encodeURIComponent(BORNOMALA_LOGO_SVG_RAW)}`;
