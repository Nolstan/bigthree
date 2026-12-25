import React from 'react'

const paths = {
  down: <path d="M12 2v19m-7-7 7 7 7-7" />,
  flip: <path d="M8 16H5a3 3 0 0 1 0-6h14m-3-3 3 3-3 3M7 7V3h10v2m0 11v5H7v-2" />,
  play: <path d="M5 2.7 21 12 5 21.3Z" fill="currentColor" stroke="none" />,
  pause: <path d="M8 4v16M16 4v16" strokeWidth="4" />,
  arrow: <path d="M2.5 12h19m-7-7 7 7-7 7" />,

  menu: <path d="M0 8h24M5 16h19" />,
  close: <path d="M4 4l16 16M20 4 4 20" />,
  replay: <path d="M3 11a9 9 0 1 1 1.5 6M3 4v7h7" />,
  expand: <path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6" />,
  shrink: <path d="M9 3v6H3m18 0h-6V3M3 15h6v6m6 0v-6h6" />,

  1: (
    <g strokeWidth="1.6" strokeLinejoin="round">
      <path d="M4.6 13C5 7.9 7.4 5 12 5s7 2.9 7.4 8M5.2 10.2q6.8 2.1 13.6 0" />
      <path d="M4.8 12.9c-4.5 1.1-6.7 3.3 1 4.2 4.1.5 8.3.5 12.4 0 7.7-.9 5.5-3.1 1-4.2-4.5 1.2-9.9 1.2-14.4 0Z" />
    </g>
  ),
  3: (
    <path
      d="M2 19 6.3 8.9c2-4.6 7.4-5.5 11-3.1L22 3l-2.7 5.4c2.1 4.2.4 9.9-4.9 10.6H2Zm3.6-8.1c-1 6.7 6.4 10.4 10 6.1 3.2-3.8-.1-8.7-4.6-7.3-3.2 1-3.3 5.4.5 5.3 1.6 0 2.6-1.8.8-2.7"
      strokeLinejoin="round"
    />
  ),
  4: (
    <g strokeLinejoin="round">
      <path d="m15 6 4-4 3 3-4 4M4 17l9.5-10 3 3L7 20l-5 2zM12 5l7 7M7 14l3 3" />
      <path d="m3 3 4 1 3 4-2 2-4-3zm11 13 4 4 3 1-1-3-4-4M12 18l6-6" />
    </g>
  ),
}
export function Icon({ name, size = 24 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
    >
      {paths[name]}
    </svg>
  )
}
export function BrushButton({ icon, children, ...props }) {
  return (
    <button className="brush ts-button" {...props}>
      <svg className="paint" viewBox="0 0 300 72" preserveAspectRatio="none" aria-hidden="true">
        <path
          fill="currentColor"
          d="M3 19 28 13 8 14 63 8 39 7 218 5 283 2 266 5 298 5 278 11 295 10 275 16 287 16 278 21 289 20 280 23 284 26 277 29 293 27 276 32 282 33 273 38 281 37 270 43 285 42 270 47 275 50 267 52 293 51 259 56 277 57 256 61 105 65 38 70 57 67 7 69 28 63 5 63 20 59 2 60 23 54 15 52 24 50 13 48 22 45 16 43 26 41 11 39 27 34 6 33 28 28 11 28 23 25 15 23 31 18z"
        />
        <path
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          d="M52 5 190 2M1 52l67-11m61 25 137-3M2 22 56 12m219 31 25-3m-90-27 88-5"
        />
      </svg>
      <Icon name={icon} size={19} />
      <span>{children}</span>
    </button>
  )
}
