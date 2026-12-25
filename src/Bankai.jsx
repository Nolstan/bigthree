import React from 'react'

// A change in the balloon's tail lets the reader follow the same voice
// beside a landscape portrait and below the face on a phone.
const contour = 'M184 12 C263 8 310 81 307 181 C305 277 261 344 182 345 C139 345 106 318 86 277'
const wide = contour + ' Q58 305 5 316 Q56 292 74 246 C66 223 62 193 64 160 C68 73 113 14 184 12Z'
const tall = contour + ' C54 215 56 117 94 63 Q99 43 72 10 Q99 20 117 39 Q143 13 184 12Z'

export function Bankai() {
  return (
    <h2 className="bankaiSpeech" aria-label="Ichigo Kurosaki says “Bankai.”" hidden>
      <svg viewBox="0 0 320 360" aria-hidden="true" focusable="false">
        <defs>
          <pattern id="inkTone" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
            <circle cx="2" cy="2" r=".87" fill="#1d100e" />
          </pattern>
        </defs>
        <g fill="#fffdf6" stroke="#0b0707" strokeWidth="4.5" strokeLinejoin="round">
          <path className="tailWide" d={wide} />
          <path className="tailTall" d={tall} />
        </g>
        <path fill="url(#inkTone)" opacity=".56" d="M88 275Q128 346 191 340C270 335 300 253 304 188Q287 311 199 321Q139 333 88 275Z" />
        <g fill="#0d0806">
          <path d="M62 177C56 62 119 5 183 11C111 13 66 78 62 177ZM268 55Q302 100 298 178Q298 110 268 55ZM296 243Q271 351 177 347Q262 344 296 243ZM143 330Q112 319 94 278Q116 319 143 330Z" />
          <path d="M59 191Q54 153 63 118Q57 148 59 191ZM309 200Q315 158 308 130Q318 158 309 200ZM207 351Q242 345 260 320Q239 340 207 351Z" />
        </g>

        {/* A lighter, narrow pen for the first beat, then a broad dry nib. */}
        <g className="banInk" transform="translate(113 98) skewX(-6)" fill="#0b0708" fillRule="evenodd">
          <path d="M3 4Q11 -1 24 1C43 3 43 20 27 29C51 34 40 61 5 64ZM13 10L13 27C33 22 37 5 13 10ZM13 35L14 54C39 48 35 30 13 35Z" />
          <path d="M40 63L55 1L65 0L80 62L70 64L66 48L53 49L49 63ZM55 40L65 39L60 15Z" />
          <path d="M85 63L86 3L95 1L115 43L114 0L123 -1L123 61L114 63L94 21L94 62Z" />
          <g className="pauseDots">
            <circle cx="134" cy="58" r="4.5" />
            <circle cx="147" cy="57.5" r="4.7" />
            <circle cx="160" cy="57" r="4.3" />
          </g>
        </g>
        <g className="kaiInk" fill="#0b0708" fillRule="evenodd">
          <g transform="translate(114 177) skewX(-9) scale(.945 1)">
            <path d="M2 4L22 -1L20 33L48 -3L68 0L34 42L55 88L35 93L19 54L18 89L0 92ZM24 37L40 16L24 34Z" />
            <path d="M59 91L83 2L104 -2L122 88L102 92L99 72L83 73L78 91ZM85 57L98 55L92 23Z" />
            <path d="M127 2L151 -2L147 5L146 87L125 91L128 80Z" />
            <path d="M156 76Q166 73 172 77L171 90Q164 93 154 90Z"/>
            <path d="M-2 70L-4 92L-2 87ZM34 10L50 -8L47 -2ZM152 8L151 56L154 13Z" />
          </g>
        </g>
      </svg>
    </h2>
  )
}
