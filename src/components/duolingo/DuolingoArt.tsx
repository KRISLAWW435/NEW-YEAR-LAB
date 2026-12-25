import React from 'react';

export function SnowmanMascot({
  mood = 'happy',
  className = 'h-16 w-16',
}: {
  mood?: 'happy' | 'cheer' | 'think';
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Soft snow circle backdrop */}
      <circle cx="48" cy="48" r="46" fill="#E1EFF6" stroke="#06B8BE" strokeWidth="3" />
      {/* Body */}
      <circle cx="48" cy="70" r="20" fill="#FFFFFF" stroke="#182834" strokeWidth="2.5" />
      {/* Head */}
      <circle cx="48" cy="42" r="15" fill="#FFFFFF" stroke="#182834" strokeWidth="2.5" />
      {/* Festive hat */}
      <path d="M35 31L48 11L61 31H35Z" fill="#FB3B5B" stroke="#182834" strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="32" y="28" width="32" height="6" rx="3" fill="#FFFFFF" stroke="#182834" strokeWidth="2" />
      <circle cx="48" cy="10" r="4" fill="#F4C914" stroke="#182834" strokeWidth="2" />
      {/* Scarf */}
      <rect x="35" y="53" width="26" height="7" rx="3.5" fill="#06B8BE" stroke="#182834" strokeWidth="2" />
      <path d="M54 58L60 72H52L49 60" fill="#06B8BE" stroke="#182834" strokeWidth="2" strokeLinejoin="round" />
      {/* Eyes */}
      <circle cx="42" cy="40" r="2.2" fill="#182834" />
      <circle cx="54" cy="40" r="2.2" fill="#182834" />
      {/* Carrot nose */}
      <path d="M48 42L56 44.5L48 46.5Z" fill="#F97316" stroke="#182834" strokeWidth="1.5" strokeLinejoin="round" />
      {/* Smile */}
      {mood === 'think' ? (
        <line x1="43" y1="49" x2="52" y2="49" stroke="#182834" strokeWidth="2.2" strokeLinecap="round" />
      ) : (
        <path d="M42 48C44.5 51 51.5 51 54 48" stroke="#182834" strokeWidth="2.2" strokeLinecap="round" />
      )}
      {mood === 'cheer' && (
        <>
          <circle cx="16" cy="24" r="3" fill="#F4C914" />
          <circle cx="80" cy="22" r="3" fill="#FB3B5B" />
          <circle cx="78" cy="70" r="2.5" fill="#06B8BE" />
        </>
      )}
    </svg>
  );
}

export function VariableBoxArt() {
  return (
    <svg viewBox="0 0 360 170" fill="none" className="w-full max-w-[380px] mx-auto" aria-hidden="true">
      {/* Left Box: lives = 3 */}
      <rect x="18" y="34" width="146" height="114" rx="18" fill="#E1EFF6" stroke="#06B8BE" strokeWidth="3" />
      <rect x="46" y="18" width="90" height="30" rx="10" fill="#182834" />
      <text x="91" y="38" textAnchor="middle" fill="#F4C914" fontSize="15" fontWeight="700" fontFamily="monospace">
        lives
      </text>
      <text x="91" y="92" textAnchor="middle" fontSize="30">❤️❤️❤️</text>
      <rect x="40" y="110" width="102" height="26" rx="8" fill="#FFFFFF" stroke="#C6DAE6" strokeWidth="2" />
      <text x="91" y="128" textAnchor="middle" fill="#182834" fontSize="14" fontWeight="700" fontFamily="monospace">
        lives = 3
      </text>

      {/* Right Box: title = "Ёлка" */}
      <rect x="196" y="34" width="146" height="114" rx="18" fill="#FDF5CC" stroke="#F4C914" strokeWidth="3" />
      <rect x="224" y="18" width="90" height="30" rx="10" fill="#182834" />
      <text x="269" y="38" textAnchor="middle" fill="#06B8BE" fontSize="15" fontWeight="700" fontFamily="monospace">
        title
      </text>
      <text x="269" y="88" textAnchor="middle" fill="#182834" fontSize="18" fontWeight="800">
        &quot;Снежок&quot;
      </text>
      <rect x="210" y="110" width="118" height="26" rx="8" fill="#FFFFFF" stroke="#E8D47A" strokeWidth="2" />
      <text x="269" y="128" textAnchor="middle" fill="#9A6700" fontSize="13" fontWeight="700" fontFamily="monospace">
        Слова в &quot;...&quot;
      </text>
    </svg>
  );
}

export function ForkChoiceArt() {
  return (
    <svg viewBox="0 0 380 175" fill="none" className="w-full max-w-[400px] mx-auto" aria-hidden="true">
      {/* Top Hero */}
      <rect x="128" y="8" width="124" height="38" rx="12" fill="#182834" />
      <text x="190" y="32" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="700">
        ⛄ Что поймал?
      </text>
      {/* Branches */}
      <path d="M150 46L95 76" stroke="#06B8BE" strokeWidth="4" strokeLinecap="round" />
      <path d="M230 46L285 76" stroke="#FB3B5B" strokeWidth="4" strokeLinecap="round" />

      {/* Left card: Gift */}
      <rect x="14" y="76" width="160" height="88" rx="16" fill="#E1EFF6" stroke="#06B8BE" strokeWidth="3" />
      <text x="94" y="108" textAnchor="middle" fontSize="28">🎁</text>
      <text x="94" y="132" textAnchor="middle" fill="#182834" fontSize="13" fontWeight="700" fontFamily="monospace">
        if item == &quot;gift&quot;:
      </text>
      <text x="94" y="152" textAnchor="middle" fill="#048085" fontSize="14" fontWeight="800">
        +10 очков ⭐
      </text>

      {/* Right card: Ice */}
      <rect x="206" y="76" width="160" height="88" rx="16" fill="#FEF3F2" stroke="#FB3B5B" strokeWidth="3" />
      <text x="286" y="108" textAnchor="middle" fontSize="28">❄️</text>
      <text x="286" y="132" textAnchor="middle" fill="#182834" fontSize="13" fontWeight="700" fontFamily="monospace">
        elif item == &quot;ice&quot;:
      </text>
      <text x="286" y="152" textAnchor="middle" fill="#B42318" fontSize="14" fontWeight="800">
        −1 сердце 💔
      </text>
    </svg>
  );
}

export function WinLoseScaleArt() {
  return (
    <svg viewBox="0 0 380 155" fill="none" className="w-full max-w-[400px] mx-auto" aria-hidden="true">
      {/* Win */}
      <rect x="10" y="16" width="112" height="124" rx="16" fill="#E1EFF6" stroke="#06B8BE" strokeWidth="3" />
      <text x="66" y="52" textAnchor="middle" fontSize="28">🏆</text>
      <text x="66" y="80" textAnchor="middle" fill="#182834" fontSize="12.5" fontWeight="700" fontFamily="monospace">
        score &gt;= 50
      </text>
      <text x="66" y="104" textAnchor="middle" fill="#048085" fontSize="13" fontWeight="800">
        Победа!
      </text>
      <text x="66" y="124" textAnchor="middle" fill="#546775" fontSize="11.5" fontFamily="monospace">
        &quot;win&quot;
      </text>

      {/* Lose */}
      <rect x="134" y="16" width="112" height="124" rx="16" fill="#FEF3F2" stroke="#FB3B5B" strokeWidth="3" />
      <text x="190" y="52" textAnchor="middle" fontSize="28">💔</text>
      <text x="190" y="80" textAnchor="middle" fill="#182834" fontSize="12.5" fontWeight="700" fontFamily="monospace">
        lives &lt;= 0
      </text>
      <text x="190" y="104" textAnchor="middle" fill="#B42318" fontSize="13" fontWeight="800">
        Конец игры
      </text>
      <text x="190" y="124" textAnchor="middle" fill="#546775" fontSize="11.5" fontFamily="monospace">
        &quot;lose&quot;
      </text>

      {/* Else */}
      <rect x="258" y="16" width="112" height="124" rx="16" fill="#FDF5CC" stroke="#F4C914" strokeWidth="3" />
      <text x="314" y="52" textAnchor="middle" fontSize="28">🎮</text>
      <text x="314" y="80" textAnchor="middle" fill="#182834" fontSize="12.5" fontWeight="700" fontFamily="monospace">
        else:
      </text>
      <text x="314" y="104" textAnchor="middle" fill="#9A6700" fontSize="13" fontWeight="800">
        Играем!
      </text>
      <text x="314" y="124" textAnchor="middle" fill="#546775" fontSize="11.5" fontFamily="monospace">
        &quot;play&quot;
      </text>
    </svg>
  );
}

export function LayerSandwichArt() {
  return (
    <svg viewBox="0 0 380 155" fill="none" className="w-full max-w-[400px] mx-auto" aria-hidden="true">
      {/* 4 visual layer cards with + signs */}
      <rect x="8" y="22" width="76" height="110" rx="14" fill="#182834" />
      <text x="46" y="64" textAnchor="middle" fontSize="28">🌌</text>
      <text x="46" y="96" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="700">1. Фон</text>
      <text x="46" y="114" textAnchor="middle" fill="#9EC1D4" fontSize="10.5">сплошной</text>

      <text x="95" y="82" textAnchor="middle" fill="#048085" fontSize="20" fontWeight="800">+</text>

      <rect x="106" y="22" width="76" height="110" rx="14" fill="#E1EFF6" stroke="#06B8BE" strokeWidth="2.5" />
      <text x="144" y="64" textAnchor="middle" fontSize="28">⛄</text>
      <text x="144" y="96" textAnchor="middle" fill="#182834" fontSize="13" fontWeight="700">2. Герой</text>
      <text x="144" y="114" textAnchor="middle" fill="#048085" fontSize="10.5">PNG без фона</text>

      <text x="193" y="82" textAnchor="middle" fill="#048085" fontSize="20" fontWeight="800">+</text>

      <rect x="204" y="22" width="76" height="110" rx="14" fill="#FDF5CC" stroke="#F4C914" strokeWidth="2.5" />
      <text x="242" y="64" textAnchor="middle" fontSize="28">🎁</text>
      <text x="242" y="96" textAnchor="middle" fill="#182834" fontSize="13" fontWeight="700">3. Бонус</text>
      <text x="242" y="114" textAnchor="middle" fill="#9A6700" fontSize="10.5">PNG без фона</text>

      <text x="291" y="82" textAnchor="middle" fill="#048085" fontSize="20" fontWeight="800">+</text>

      <rect x="302" y="22" width="72" height="110" rx="14" fill="#FEF3F2" stroke="#FB3B5B" strokeWidth="2.5" />
      <text x="338" y="64" textAnchor="middle" fontSize="28">❄️</text>
      <text x="338" y="96" textAnchor="middle" fill="#182834" fontSize="13" fontWeight="700">4. Лёд</text>
      <text x="338" y="114" textAnchor="middle" fill="#B42318" fontSize="10.5">PNG без фона</text>
    </svg>
  );
}
