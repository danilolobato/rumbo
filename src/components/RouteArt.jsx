const PATH = 'M50 300 C 110 90, 320 40, 410 170'

const PLANE =
  'M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z'

export default function RouteArt() {
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

  return (
    <svg className="rart" viewBox="0 0 460 360" fill="none" aria-hidden="true">
      <circle className="rart__sun" cx="330" cy="96" r="72" fill="var(--signal)" />
      <circle cx="330" cy="96" r="102" stroke="var(--signal)" strokeWidth="2" opacity=".35" />

      <g className="rart__cloud" fill="var(--surface)" stroke="var(--line)" strokeWidth="1.5">
        <rect x="40" y="86" width="110" height="30" rx="15" />
        <circle cx="76" cy="84" r="18" />
        <circle cx="108" cy="78" r="22" />
      </g>
      <g className="rart__cloud rart__cloud--b" fill="var(--surface)" stroke="var(--line)" strokeWidth="1.5">
        <rect x="230" y="236" width="100" height="26" rx="13" />
        <circle cx="262" cy="234" r="16" />
        <circle cx="292" cy="228" r="19" />
      </g>

      <path d={PATH} className="rart__dash" stroke="var(--ink)" strokeWidth="3" />

      <circle cx="50" cy="300" r="10" fill="var(--ink)" />
      <circle cx="410" cy="170" r="9" fill="var(--surface)" stroke="var(--ink)" strokeWidth="4" />

      <g>
        <rect x="22" y="318" width="56" height="28" rx="14" fill="var(--surface)" stroke="var(--line)" strokeWidth="1.5" />
        <text x="50" y="337" textAnchor="middle" className="rart__label">EZE</text>
        <rect x="382" y="188" width="56" height="28" rx="14" fill="var(--surface)" stroke="var(--line)" strokeWidth="1.5" />
        <text x="410" y="207" textAnchor="middle" className="rart__label">MAD</text>
      </g>

      {reduce ? (
        <g transform="translate(230 92) rotate(18)">
          <path transform="translate(-14 -14) scale(1.2) rotate(90 12 12)" d={PLANE} fill="var(--ink)" />
        </g>
      ) : (
        <g>
          <animateMotion
            dur="8s"
            repeatCount="indefinite"
            rotate="auto"
            path={PATH}
            calcMode="spline"
            keyPoints="0;1"
            keyTimes="0;1"
            keySplines=".45 0 .55 1"
          />
          <path transform="translate(-14 -14) scale(1.2) rotate(90 12 12)" d={PLANE} fill="var(--ink)" />
        </g>
      )}
    </svg>
  )
}