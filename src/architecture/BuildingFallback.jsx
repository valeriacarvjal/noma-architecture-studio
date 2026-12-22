import { useEffect } from 'react'
import { LEVELS } from './levels.js'

export function BuildingFallback({ selectedFloor, onReady }) {
  const active = LEVELS.findIndex((level) => level.id === selectedFloor)

  useEffect(() => {
    onReady?.()
  }, [onReady])

  return (
    <div className="building-fallback">
      <svg viewBox="0 0 760 620" role="img" aria-labelledby="fallback-title fallback-desc">
        <title id="fallback-title">NŌMA — architectural representation</title>
        <desc id="fallback-desc">Four-level elevation with a concrete structure, glazed facades, terraces and interior spaces.</desc>
        <g fill="none" stroke="#77736d" strokeWidth="1">
          <path d="M114 468 254 116h320l72 352H114Z" fill="#d2cbc0" />
          <path d="m254 116 118 68 274 0m-392 284 48-352m-112 352 54-352" />
          <path d="M152 382h492M176 294h448M202 206h405M233 164h367" />
          <path d="m254 116 128 352M574 116l70 352M307 184v284m116-284v284m120-284v284" />
          <path d="M307 400 398 316l92 84m-183 0h183v68H307z" />
          <path d="M363 451h15v-16h15v-16h15v-16h15v-16h15v-16h15" stroke="#78634d" />
          <path d="m165 468 74-42h154m-86 42 46-26m129 26-38-48h158" />
          {LEVELS.map((level, index) => (
            <g key={level.id} opacity={active === index ? 1 : 0.55}>
              <path d={`M${197 + index * 12} ${382 - index * 88}h435`} stroke={active === index ? '#8b6c4a' : '#77736d'} strokeWidth={active === index ? 3 : 1} />
              <path d={`M${236 + index * 6} ${372 - index * 88}h48v-32h-48zm222 0h54v-46h-54z`} fill={active === index ? '#b9aa94' : '#c5c0b7'} />
            </g>
          ))}
          <path d="M514 115v-42m64 42V73m-64 0h64m-50 0V46m37 27V46m-50 0h64" />
          <path d="M114 468h535" stroke="#171717" strokeWidth="2" />
          <path d="M160 468v51m31-51v51m-47 0h64" />
        </g>
        <g fill="#747968">
          <circle cx="158" cy="447" r="20" /><circle cx="174" cy="430" r="15" /><circle cx="141" cy="430" r="14" />
          <circle cx="640" cy="447" r="17" /><circle cx="650" cy="431" r="13" />
        </g>
      </svg>
      <p>Architectural preview · WebGL unavailable</p>
    </div>
  )
}
