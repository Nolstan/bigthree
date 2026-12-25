import React from 'react'
import './prologue.css'

// Work in the drawings' 1122 × 1402 coordinates. The two cels overlap
// beneath the brim so the cap and gripping hand can pivot at the elbow.
function Hat() {
  return (
    <svg viewBox="0 0 1122 1402" aria-hidden="true">
      <defs>
        <clipPath id="coat" clipPathUnits="objectBoundingBox">
          <path transform="scale(.000891266 .000713267)"
            d="M-1 719L143 668 169 425Q254 390 342 302Q541 119 780 303L842 345Q885 364 930 422L985 459H1123V1403H-1Z" />
        </clipPath>
        <clipPath id="brim" clipPathUnits="objectBoundingBox">
          <path transform="scale(.000891266 .000713267)"
            d="M-1 -1H1123V467H985L930 430Q885 372 842 353L780 311Q541 127 342 310Q254 398 168 433L157 544Q150 616 165 721L27 791 -1 753Z" />
        </clipPath>
        <clipPath id="underBrim">
          <path d="M320 344Q555 184 827 367V560H320Z" />
        </clipPath>
      </defs>
      {/* The arc runs out into the hair so it crosses both cheeks cleanly. */}
      <g clipPath="url(#underBrim)">
        <path className="hatShadow" d="M309 100H845L804 350Q612 497 338 343Z" fill="#391726" />
      </g>
    </svg>
  )
}

function Reflection({ blade }) {
  return (
    <svg viewBox="0 0 1122 1402" aria-hidden="true">
      <defs>
        {!blade && <>
          <clipPath id="jacket" clipPathUnits="objectBoundingBox">
            <path transform="scale(.000891266 .000713267)"
              d="M0 0H1122V150L852 152 835 320 758 357 791 379 744 392 733 435 758 483 745 566 765 600H1122V1402H0Z" />
          </clipPath>
          <clipPath id="ties" clipPathUnits="objectBoundingBox">
            <path transform="scale(.000891266 .000713267)"
              d="M720 402L762 386 857 320 930 201Q1042 245 1119 313L1041 292 1087 321 1010 304 1002 390 973 415Q1093 423 1119 466L1070 463 1102 484 1057 488 1119 557Q1086 555 1063 538L901 586 768 508Z" />
          </clipPath>
        </>}
        <clipPath id={blade ? 'swordEdge' : 'foreheadPlate'}>
          <path d={blade
            ? 'M0 296L310 419 285 458 355 437 336 489 0 349Z'
            : 'M213 336Q257 280 390 253Q426 251 428 281L436 331Q437 345 418 349Q300 372 229 427Q214 437 213 336Z'} />
        </clipPath>
      </defs>
      <g clipPath={blade ? 'url(#swordEdge)' : 'url(#foreheadPlate)'}>
        <path className="reflection" fill="#fffceb"
          d="M0 230H45L-3 492H-85ZM60 230H74L15 492H3Z" />
      </g>
      {blade && <path className="eyeGlint" fill="#ff351b" d="M573 268L676 274 698 263 689 275 838 298 688 282 684 293 678 279Z" />}
    </svg>
  )
}

export function Prologue({ preview = false }) {
  const cel = name => {
    const file = '/art/prologue-' + name + '.webp'
    return <img src={preview ? file : undefined} data-src={file} width="1122" height="1402" alt="" draggable="false" />
  }
  return (
    <div className="prologue" aria-hidden="true">
      <div className="lens">
        <div className="dolly">
          <div className="plane kurosaki">
            <div className="drawing">
              {cel('ichigo')}
              {!preview && <Reflection blade />}
            </div>
          </div>
          <div className="plane uzumaki">
            <div className="drawing">
              {cel('naruto')}
              {!preview && <><Reflection />{cel('naruto')}</>}
            </div>
          </div>
          <div className="plane strawHat">
            <div className="drawing">
              {cel('luffy')}
              {!preview && <><Hat />{cel('luffy')}</>}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
