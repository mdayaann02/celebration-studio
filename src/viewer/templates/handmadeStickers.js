/**
 * @file src/viewer/templates/handmadeStickers.js
 * @description Bespoke inline SVG sticker artwork for the Handmade Birthday Scrapbook template.
 */

export const HANDMADE_STICKERS = {
  intro: `
    <svg viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="hbEnvBody" x1="20" y1="45" x2="160" y2="155" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FFFDFC"/>
          <stop offset="100%" stop-color="#FFE7F0"/>
        </linearGradient>
        <linearGradient id="hbEnvFlap" x1="90" y1="44" x2="90" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FFD4E4"/>
          <stop offset="100%" stop-color="#F9B5CE"/>
        </linearGradient>
        <radialGradient id="hbWax" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stop-color="#F884A6"/>
          <stop offset="65%" stop-color="#DF5480"/>
          <stop offset="100%" stop-color="#B93B63"/>
        </radialGradient>
      </defs>
      <ellipse cx="90" cy="154" rx="58" ry="11" fill="#D89CB6" opacity=".25"/>
      <rect x="24" y="48" width="132" height="94" rx="16" fill="url(#hbEnvBody)" stroke="#F6B8CE" stroke-width="2.5"/>
      <path d="M26 54L90 105L154 54" fill="url(#hbEnvFlap)" opacity=".92"/>
      <path d="M26 54L90 105L154 54" stroke="#F19CBA" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M36 132H144" stroke="#F8CEDE" stroke-width="2" stroke-dasharray="4 5" stroke-linecap="round"/>
      <circle cx="90" cy="96" r="20" fill="url(#hbWax)" stroke="#FFEBF2" stroke-width="2"/>
      <path d="M90 104.5C90 104.5 79 97.6 79 91.5C79 88.2 81.5 85.8 84.7 85.8C86.9 85.8 88.8 87 90 88.9C91.2 87 93.1 85.8 95.3 85.8C98.5 85.8 101 88.2 101 91.5C101 97.6 90 104.5 90 104.5Z" fill="#FFF7FA"/>
      <path d="M36 32L38 38L44 40L38 42L36 48L34 42L28 40L34 38L36 32Z" fill="#F9B9CF"/>
      <path d="M148 28L150 33L155 35L150 37L148 42L146 37L141 35L146 33L148 28Z" fill="#D4BBF2"/>
      <circle cx="152" cy="128" r="4.5" fill="#FFD3AE"/>
    </svg>
  `,

  tapMe: `
    <svg viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="90" cy="156" rx="48" ry="10" fill="#D89CB6" opacity=".24"/>
      <!-- cute bunny ears -->
      <ellipse cx="64" cy="48" rx="14" ry="30" transform="rotate(-10 64 48)" fill="#FFFDFC" stroke="#F3BED2" stroke-width="3"/>
      <ellipse cx="65" cy="50" rx="7" ry="18" transform="rotate(-10 65 50)" fill="#FFD8E7"/>
      <ellipse cx="116" cy="48" rx="14" ry="30" transform="rotate(10 116 48)" fill="#FFFDFC" stroke="#F3BED2" stroke-width="3"/>
      <ellipse cx="115" cy="50" rx="7" ry="18" transform="rotate(10 115 50)" fill="#FFD8E7"/>
      <!-- head & body -->
      <circle cx="90" cy="96" r="44" fill="#FFFDFC" stroke="#F3BED2" stroke-width="3"/>
      <ellipse cx="67" cy="102" rx="8" ry="5" fill="#FFC2D8" opacity=".8"/>
      <ellipse cx="113" cy="102" rx="8" ry="5" fill="#FFC2D8" opacity=".8"/>
      <circle cx="74" cy="92" r="4.2" fill="#573B49"/>
      <circle cx="106" cy="92" r="4.2" fill="#573B49"/>
      <circle cx="72.6" cy="90.5" r="1.4" fill="#fff"/>
      <circle cx="104.6" cy="90.5" r="1.4" fill="#fff"/>
      <path d="M84 100C86.5 103.5 93.5 103.5 96 100" stroke="#573B49" stroke-width="2.6" stroke-linecap="round"/>
      <!-- held heart -->
      <path d="M90 146C90 146 66 132 66 118C66 111.5 71 107 77 107C81.6 107 85.8 109.7 90 114.2C94.2 109.7 98.4 107 103 107C109 107 114 111.5 114 118C114 132 90 146 90 146Z" fill="#F480AA" stroke="#fff" stroke-width="2.5"/>
      <path d="M77 115C74.5 116 73 118.5 73 121" stroke="#FFE4EE" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M35 66L37 72L43 74L37 76L35 82L33 76L27 74L33 72L35 66Z" fill="#FFD3AE"/>
      <path d="M145 58L147 64L153 66L147 68L145 74L143 68L137 66L143 64L145 58Z" fill="#D4BBF2"/>
    </svg>
  `,

  wishStar: `
    <svg viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="hbStarGrad" x1="40" y1="30" x2="140" y2="145" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FFF2B2"/>
          <stop offset="55%" stop-color="#FFD479"/>
          <stop offset="100%" stop-color="#F7A8B8"/>
        </linearGradient>
      </defs>
      <circle cx="90" cy="92" r="56" fill="#F4ECFF" opacity=".6"/>
      <path d="M90 28L107.5 64.5L148 70L118.5 98.2L125.6 138.5L90 119.3L54.4 138.5L61.5 98.2L32 70L72.5 64.5L90 28Z" fill="url(#hbStarGrad)" stroke="#EFA66C" stroke-width="2.5" stroke-linejoin="round"/>
      <ellipse cx="75" cy="96" rx="6" ry="4" fill="#FF9EBB" opacity=".7"/>
      <ellipse cx="105" cy="96" rx="6" ry="4" fill="#FF9EBB" opacity=".7"/>
      <circle cx="79" cy="87" r="3.4" fill="#573B49"/>
      <circle cx="101" cy="87" r="3.4" fill="#573B49"/>
      <path d="M85.5 94C87.8 97 92.2 97 94.5 94" stroke="#573B49" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="42" cy="40" r="4" fill="#D4BBF2"/>
      <circle cx="144" cy="42" r="3.5" fill="#F9B9CF"/>
    </svg>
  `,

  wishMagic: `
    <svg viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="90" cy="94" r="54" fill="#FFEAF2" opacity=".7"/>
      <path d="M52 134L114 72" stroke="#9F74D4" stroke-width="11" stroke-linecap="round"/>
      <path d="M52 134L114 72" stroke="#D9BFFD" stroke-width="4" stroke-linecap="round"/>
      <path d="M122 32L131 53L153 56L137 71L141 93L122 82L103 93L107 71L91 56L113 53L122 32Z" fill="#FFE79E" stroke="#F0A574" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M46 58L49 66L57 69L49 72L46 80L43 72L35 69L43 66L46 58Z" fill="#F495B5"/>
      <path d="M142 110L145 117L152 120L145 123L142 130L139 123L132 120L139 117L142 110Z" fill="#A67CD9"/>
      <circle cx="72" cy="44" r="5" fill="#FFD3AE"/>
      <circle cx="102" cy="134" r="4.5" fill="#BFE0FF"/>
    </svg>
  `,

  wishSent: `
    <svg viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="90" cy="90" r="60" fill="#3B1C4B"/>
      <circle cx="90" cy="90" r="48" fill="#54296B"/>
      <path d="M42 118C68 110 100 84 128 52" stroke="#FFE7A6" stroke-width="3" stroke-dasharray="5 5" stroke-linecap="round"/>
      <path d="M126 36L132 51L148 53L136 64L139 80L126 72L113 80L116 64L104 53L120 51L126 36Z" fill="#FFE49D"/>
      <path d="M56 54C56 46 62 40 70 40C65 44 65 53 71 58C76 62 84 61 88 57C86 66 78 72 69 70C61 68 56 62 56 54Z" fill="#FFF2D6"/>
      <circle cx="62" cy="126" r="4" fill="#FFA9C8"/>
      <circle cx="132" cy="116" r="3" fill="#E8DAFB"/>
      <circle cx="104" cy="134" r="2.5" fill="#FFEAB0"/>
    </svg>
  `,

  things: [
    // 1: Your smile
    `<svg viewBox="0 0 140 140" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="70" cy="70" r="46" fill="#FFE2AE" stroke="#F4A86E" stroke-width="3"/>
      <ellipse cx="49" cy="78" rx="8" ry="5" fill="#FF9BBA" opacity=".75"/>
      <ellipse cx="91" cy="78" rx="8" ry="5" fill="#FF9BBA" opacity=".75"/>
      <path d="M48 64C50 58 58 58 60 64" stroke="#573B49" stroke-width="3" stroke-linecap="round"/>
      <path d="M80 64C82 58 90 58 92 64" stroke="#573B49" stroke-width="3" stroke-linecap="round"/>
      <path d="M54 81C61 93 79 93 86 81Z" fill="#EE6A95" stroke="#573B49" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M22 36L25 43L32 46L25 49L22 56L19 49L12 46L19 43L22 36Z" fill="#F9B9CF"/>
      <path d="M116 32L118 37L123 39L118 41L116 46L114 41L109 39L114 37L116 32Z" fill="#D4BBF2"/>
    </svg>`,
    // 2: Your kindness
    `<svg viewBox="0 0 140 140" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M36 62H96V96C96 109 85 118 72 118H60C47 118 36 109 36 96V62Z" fill="#FFFDF9" stroke="#E8A6BD" stroke-width="3"/>
      <path d="M96 70H106C113 70 118 75 118 82C118 89 113 94 106 94H96" stroke="#E8A6BD" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="66" cy="62" rx="30" ry="7" fill="#F8C8DA"/>
      <path d="M66 100C66 100 52 91 52 83C52 79 55 76 59 76C62 76 64.5 77.8 66 80.5C67.5 77.8 70 76 73 76C77 76 80 79 80 83C80 91 66 100 66 100Z" fill="#F0739E"/>
      <path d="M54 46C51 39 56 32 54 25" stroke="#F495B5" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M74 44C71 37 76 30 74 23" stroke="#D4BBF2" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`,
    // 3: Your random talks
    `<svg viewBox="0 0 140 140" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="20" y="34" width="70" height="48" rx="18" fill="#E8DAFB" stroke="#B798E3" stroke-width="2.8"/>
      <path d="M34 80L28 96L48 82" fill="#E8DAFB" stroke="#B798E3" stroke-width="2.8" stroke-linejoin="round"/>
      <circle cx="43" cy="58" r="4" fill="#7C5A96"/>
      <circle cx="56" cy="58" r="4" fill="#7C5A96"/>
      <circle cx="69" cy="58" r="4" fill="#7C5A96"/>
      <rect x="52" y="64" width="68" height="44" rx="17" fill="#FFE2EE" stroke="#F094B7" stroke-width="2.8"/>
      <path d="M104 106L112 120L92 108" fill="#FFE2EE" stroke="#F094B7" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M86 96C86 96 76 89 76 83.5C76 80.5 78.3 78.2 81.2 78.2C83.2 78.2 85 79.4 86 81.2C87 79.4 88.8 78.2 90.8 78.2C93.7 78.2 96 80.5 96 83.5C96 89 86 96 86 96Z" fill="#EC6995"/>
    </svg>`,
    // 4: Making everyone happy
    `<svg viewBox="0 0 140 140" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M30 88H110V110C110 114 107 118 102 118H38C33 118 30 114 30 110V88Z" fill="#FFD3AE" stroke="#EFA66C" stroke-width="2.6"/>
      <path d="M32 82C32 76 37 72 44 72H96C103 72 108 76 108 82V88H32V82Z" fill="#FFB9D2" stroke="#E882A8" stroke-width="2.6"/>
      <rect x="66" y="46" width="8" height="26" rx="3" fill="#FFFDF9" stroke="#F094B7" stroke-width="2"/>
      <path d="M70 28C74 34 76 38 76 41C76 44.5 73.3 47 70 47C66.7 47 64 44.5 64 41C64 38 66 34 70 28Z" fill="#FFAF40"/>
      <circle cx="48" cy="80" r="3" fill="#FFFDF9"/>
      <circle cx="70" cy="80" r="3" fill="#FFFDF9"/>
      <circle cx="92" cy="80" r="3" fill="#FFFDF9"/>
      <path d="M24 52L27 58L33 61L27 64L24 70L21 64L15 61L21 58L24 52Z" fill="#F9B9CF"/>
      <path d="M114 48L117 54L123 57L117 60L114 66L111 60L105 57L111 54L114 48Z" fill="#A67CD9"/>
    </svg>`,
    // 5: The little things you do
    `<svg viewBox="0 0 140 140" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="70" cy="48" r="14" fill="#FFD4E3"/>
      <circle cx="52" cy="60" r="14" fill="#FFE1EB"/>
      <circle cx="88" cy="60" r="14" fill="#E8DAFB"/>
      <circle cx="58" cy="78" r="14" fill="#FFD9C2"/>
      <circle cx="82" cy="78" r="14" fill="#FFD4E3"/>
      <circle cx="70" cy="64" r="12" fill="#FFE699" stroke="#E8B85B" stroke-width="2"/>
      <path d="M46 92H94L85 118H55L46 92Z" fill="#FFF6EA" stroke="#E6B89C" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M58 98C64 103 76 103 82 98" stroke="#F080A8" stroke-width="3" stroke-linecap="round"/>
    </svg>`,
    // 6: Your energy
    `<svg viewBox="0 0 140 140" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M70 22L81 54L115 54L88 74L98 106L70 86L42 106L52 74L25 54L59 54L70 22Z" fill="#FFE69D" stroke="#F0A365" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M70 82C70 82 57 73 57 65C57 61 60 58 64 58C66.8 58 68.8 59.5 70 62C71.2 59.5 73.2 58 76 58C80 58 83 61 83 65C83 73 70 82 70 82Z" fill="#EE6A95"/>
      <circle cx="30" cy="36" r="4" fill="#F495B5"/>
      <circle cx="110" cy="36" r="4" fill="#A67CD9"/>
      <circle cx="112" cy="102" r="4.5" fill="#BFE0FF"/>
    </svg>`
  ]
};
