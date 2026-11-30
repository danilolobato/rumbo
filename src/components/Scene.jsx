import './Scene.css'

export default function Scene({ kind = 'city', tone = '#CFE8FF' }) {
  return (
    <svg className="scene" viewBox="0 0 200 130" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="200" height="130" fill={tone} />
      <circle cx="150" cy="38" r="15" fill="#FFD60A" />

      {kind === 'mountain' && (
        <>
          <path d="M-10 130 L55 42 L100 100 L135 62 L210 130Z" fill="#101418" opacity=".85" />
          <path d="M55 42 L40.2 62 L48 57 L55 65 L63 57 L70.5 62Z" fill="#fff" />
          <path d="M-10 130 L40 92 L92 130Z" fill="#101418" opacity=".45" />
        </>
      )}

      {kind === 'city' && (
        <>
          <rect x="18" y="62" width="30" height="68" fill="#101418" opacity=".85" />
          <rect x="52" y="44" width="28" height="86" fill="#101418" />
          <rect x="84" y="72" width="34" height="58" fill="#101418" opacity=".7" />
          <rect x="122" y="56" width="28" height="74" fill="#101418" opacity=".9" />
          <rect x="154" y="82" width="30" height="48" fill="#101418" opacity=".6" />
          <g fill="#FFD60A">
            <rect x="58" y="54" width="5" height="6" />
            <rect x="69" y="54" width="5" height="6" />
            <rect x="58" y="68" width="5" height="6" />
            <rect x="69" y="68" width="5" height="6" />
            <rect x="128" y="66" width="5" height="6" />
            <rect x="139" y="66" width="5" height="6" />
            <rect x="25" y="74" width="5" height="6" />
            <rect x="36" y="74" width="5" height="6" />
          </g>
        </>
      )}

      {kind === 'beach' && (
        <>
          <rect y="76" width="200" height="54" fill="#101418" opacity=".16" />
          <path d="M0 90 Q12.5 83 25 90 T50 90 T75 90 T100 90 T125 90 T150 90 T175 90 T200 90" fill="none" stroke="#101418" strokeWidth="2" opacity=".5" />
          <path d="M0 104 Q12.5 97 25 104 T50 104 T75 104 T100 104 T125 104 T150 104 T175 104 T200 104" fill="none" stroke="#101418" strokeWidth="2" opacity=".35" />
          <path d="M0 130 L0 116 Q60 100 120 116 T200 110 L200 130Z" fill="#101418" opacity=".85" />
        </>
      )}

      {kind === 'house' && (
        <>
          <rect y="108" width="200" height="22" fill="#101418" opacity=".8" />
          <path d="M22 110 L34 76 L46 110Z" fill="#101418" opacity=".7" />
          <path d="M158 110 L170 80 L182 110Z" fill="#101418" opacity=".7" />
          <rect x="62" y="66" width="76" height="44" fill="#fff" />
          <path d="M54 68 L100 34 L146 68Z" fill="#101418" opacity=".9" />
          <rect x="92" y="84" width="16" height="26" fill="#101418" />
          <rect x="70" y="78" width="14" height="12" fill="#FFD60A" />
          <rect x="116" y="78" width="14" height="12" fill="#FFD60A" />
        </>
      )}
    </svg>
  )
}