'use client';

import type { CSSProperties } from 'react';

type MascotVariant = '404' | '500' | '503' | 'empty';

type Props = {
  variant: MascotVariant;
  className?: string;
};

const BODY = 'fill-[#ffffff] dark:fill-[#1b221b] stroke-[#3f7322] dark:stroke-matcha-400';
const STROKE = 'stroke-[#3f7322] dark:stroke-matcha-400';
const VISOR = 'fill-[#171a17] dark:fill-[#0c0f0c]';
const GLYPH_STROKE = 'stroke-matcha-400';
const GLYPH_FILL = 'fill-matcha-400';
const CENTERED: CSSProperties = { transformBox: 'fill-box', transformOrigin: 'center' };

const BODY_PATH =
  'M120 22C84 22 58 48 58 88V142C58 160 72 170 87 162C95 158 101 160 107 166C115 174 125 174 133 166C139 160 145 158 153 162C168 170 182 160 182 142V88C182 48 156 22 120 22Z';

function GhostBody() {
  return (
    <>
      <path d={BODY_PATH} className={BODY} strokeWidth={5} strokeLinejoin="round" />
      <path
        d="M170 96C170 64 154 42 134 36C150 52 160 74 160 100V138C160 150 152 157 141 160C158 158 170 149 170 137Z"
        className="fill-[#b8df9b] dark:fill-[#98cb74] opacity-60 dark:opacity-20"
      />
      <rect x="76" y="78" width="88" height="44" rx="16" className={VISOR} />
    </>
  );
}

function FocusedGlyphs() {
  return (
    <>
      <path d="M90 96L100 104L90 112" className={GLYPH_STROKE} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M106 111H115"
        className={`${GLYPH_STROKE} animate-terminal-blink`}
        strokeWidth={4}
        strokeLinecap="round"
      />
      <circle cx="139" cy="104" r="4.5" className={GLYPH_FILL} />
    </>
  );
}

export default function CourseHubMascot({ variant, className }: Props) {
  return (
    <svg
      viewBox="0 0 240 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className ?? 'w-56 h-auto'} overflow-visible`}
      aria-hidden="true"
      focusable="false"
    >
      {variant === '404' ? (
        <>
          <g className="animate-float-slow" style={CENTERED}>
            <path
              d="M62 114C44 112 33 102 27 88"
              className={STROKE}
              strokeWidth={9}
              strokeLinecap="round"
            />
            <path
              d="M178 114C196 112 207 102 213 88"
              className={STROKE}
              strokeWidth={9}
              strokeLinecap="round"
            />
            <GhostBody />
            <ellipse
              cx="25"
              cy="81"
              rx="10"
              ry="8"
              transform="rotate(-28 25 81)"
              className={BODY}
              strokeWidth={4.5}
            />
            <ellipse
              cx="215"
              cy="81"
              rx="10"
              ry="8"
              transform="rotate(28 215 81)"
              className={BODY}
              strokeWidth={4.5}
            />
            <path
              d="M90 86L100 89"
              className={GLYPH_STROKE}
              strokeWidth={3.5}
              strokeLinecap="round"
            />
            <path
              d="M150 86L140 89"
              className={GLYPH_STROKE}
              strokeWidth={3.5}
              strokeLinecap="round"
            />
            <path
              d="M90 96L100 104L90 112"
              className={GLYPH_STROKE}
              strokeWidth={4}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M106 111H115"
              className={`${GLYPH_STROKE} animate-terminal-blink`}
              strokeWidth={4}
              strokeLinecap="round"
            />
            <circle cx="139" cy="104" r="4.5" className={GLYPH_FILL} />
          </g>
          <g
            className="animate-bob-tilt"
            style={{ ...CENTERED, animationDelay: '0.2s' }}
          >
            <text
              x="207"
              y="54"
              textAnchor="middle"
              fontSize="42"
              fontWeight="800"
              fontFamily="Inter, system-ui, sans-serif"
              className="fill-forest-600 dark:fill-matcha-400"
            >
              ?
            </text>
          </g>
        </>
      ) : null}

      {variant === '500' ? (
        <>
          <g className="animate-bob-tilt" style={CENTERED}>
            <path
              d="M60 122C40 104 40 64 62 48"
              className={STROKE}
              strokeWidth={9}
              strokeLinecap="round"
            />
            <path
              d="M180 122C200 104 200 64 178 48"
              className={STROKE}
              strokeWidth={9}
              strokeLinecap="round"
            />
            <GhostBody />
            <ellipse
              cx="66"
              cy="44"
              rx="10"
              ry="8.5"
              transform="rotate(-25 66 44)"
              className={BODY}
              strokeWidth={4.5}
            />
            <ellipse
              cx="174"
              cy="44"
              rx="10"
              ry="8.5"
              transform="rotate(25 174 44)"
              className={BODY}
              strokeWidth={4.5}
            />
            <path
              d="M89 91L100 100L89 109"
              className={GLYPH_STROKE}
              strokeWidth={4}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M151 91L140 100L151 109"
              className={GLYPH_STROKE}
              strokeWidth={4}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <ellipse cx="120" cy="110" rx="4.5" ry="5.8" className={GLYPH_FILL} />
          </g>
          <g
            className="animate-float-slow"
            style={{ ...CENTERED, animationDelay: '0.3s' }}
          >
            <path
              d="M180 50C173 60 170 66 173 72C176 78 185 79 189 73C193 68 189 59 180 50Z"
              className="fill-[#bae6fd] dark:fill-[#7dd3fc] stroke-[#38bdf8] dark:stroke-[#0ea5e9]"
              strokeWidth={2.5}
              strokeLinejoin="round"
            />
          </g>
          <g className="animate-bob-tilt" style={{ ...CENTERED, animationDelay: '0.08s' }}>
            <path d="M24 92C20 100 20 110 24 118" className={STROKE} strokeWidth={3.5} strokeLinecap="round" />
            <path d="M36 86C32 98 32 112 36 124" className={STROKE} strokeWidth={3.5} strokeLinecap="round" />
            <path d="M48 92C44 100 44 110 48 118" className={STROKE} strokeWidth={3.5} strokeLinecap="round" />
          </g>
          <g
            className="animate-bob-tilt"
            style={{ ...CENTERED, animationDelay: '0.2s' }}
          >
            <text
              x="211"
              y="52"
              textAnchor="middle"
              fontSize="42"
              fontWeight="800"
              fontFamily="Inter, system-ui, sans-serif"
              className="fill-rose-500 dark:fill-rose-400"
            >
              !
            </text>
          </g>
        </>
      ) : null}

      {variant === '503' ? (
        <>
          <g className="animate-float-slow" style={CENTERED}>
            <path
              d="M58 112C48 120 48 130 56 138"
              className={STROKE}
              strokeWidth={9}
              strokeLinecap="round"
            />
            <path
              d="M182 112C192 120 192 130 184 138"
              className={STROKE}
              strokeWidth={9}
              strokeLinecap="round"
            />
            <GhostBody />
            <FocusedGlyphs />
          </g>

          <g>
            <rect
              x="68"
              y="128"
              width="104"
              height="54"
              rx="12"
              className="fill-[#b8df9b] dark:fill-[#3f5f33] stroke-[#3f7322] dark:stroke-matcha-400"
              strokeWidth={5}
            />
            <rect
              x="50"
              y="178"
              width="140"
              height="12"
              rx="6"
              className="fill-[#98cb74] dark:fill-[#2f4a27] stroke-[#3f7322] dark:stroke-matcha-400"
              strokeWidth={5}
            />
            <path
              d="M108 151L114 156L108 161"
              className="stroke-[#3f7322] dark:stroke-matcha-300"
              strokeWidth={3.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M120 161H128"
              className="stroke-[#3f7322] dark:stroke-matcha-300"
              strokeWidth={3.5}
              strokeLinecap="round"
            />
          </g>

          <g className="animate-type-tap" style={{ ...CENTERED, animationDelay: '0s' }}>
            <ellipse cx="62" cy="142" rx="9" ry="7.5" className={BODY} strokeWidth={4.5} />
          </g>
          <g className="animate-type-tap" style={{ ...CENTERED, animationDelay: '0.22s' }}>
            <ellipse cx="178" cy="142" rx="9" ry="7.5" className={BODY} strokeWidth={4.5} />
          </g>

          <g transform="translate(206 42)">
            <g className="animate-spin-slow" style={CENTERED}>
              {[0, 45, 90, 135].map((angle) => (
                <rect
                  key={angle}
                  x="-4"
                  y="-18"
                  width="8"
                  height="36"
                  rx="3"
                  transform={`rotate(${angle})`}
                  className="fill-[#facc15] dark:fill-[#eab308] stroke-[#ca8a04] dark:stroke-[#a16207]"
                  strokeWidth={2}
                />
              ))}
              <circle
                r="12"
                className="fill-[#fde047] dark:fill-[#facc15] stroke-[#ca8a04] dark:stroke-[#a16207]"
                strokeWidth={2.5}
              />
              <circle
                r="4.5"
                className="fill-[#ffffff] dark:fill-[#1b221b] stroke-[#ca8a04] dark:stroke-[#a16207]"
                strokeWidth={2.5}
              />
            </g>
          </g>
        </>
      ) : null}

      {variant === 'empty' ? (
        <>
          <g className="animate-float-slow" style={CENTERED}>
            <GhostBody />
            <FocusedGlyphs />
            <path
              d="M180 116C192 124 194 136 191 146"
              className={STROKE}
              strokeWidth={9}
              strokeLinecap="round"
            />
          </g>

          <g className="animate-bob-tilt" style={{ ...CENTERED, animationDelay: '0.15s' }}>
            <path
              d="M166 124L196 154"
              className={STROKE}
              strokeWidth={10}
              strokeLinecap="round"
            />
            <circle
              cx="145"
              cy="102"
              r="29"
              className="fill-[#bfe3ff] dark:fill-[#b8df9b] opacity-30 dark:opacity-10"
            />
            <circle
              cx="145"
              cy="102"
              r="29"
              className={STROKE}
              strokeWidth={8}
            />
            <path
              d="M127 92A22 22 0 0 1 142 80"
              className="stroke-white dark:stroke-matcha-300"
              strokeWidth={3.5}
              strokeLinecap="round"
              opacity="0.8"
            />
          </g>

          <circle cx="192" cy="150" r="8" className={BODY} strokeWidth={4.5} />
        </>
      ) : null}
    </svg>
  );
}
