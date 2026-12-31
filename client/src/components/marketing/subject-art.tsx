/** Animated flat drawings for the three subject cards. SVG + CSS transforms only, so they cost almost nothing. */
export function SubjectArt({ subject }: { subject: string }) {
  return (
    <svg viewBox="0 0 320 150" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <g stroke="none" fill="currentColor">
        <circle cx="160" cy="75" r="72" opacity="0.1" />
        <circle cx="160" cy="75" r="52" opacity="0.1" />
        {[[30, 30, 3], [292, 26, 4.5], [272, 118, 3], [44, 116, 2.5], [160, 10, 2]].map(([x, y, r], i) => (
          <circle key={x} className="art-twinkle" style={{ animationDelay: `${i * 0.6}s` }} cx={x} cy={y} r={r} />
        ))}
      </g>
      {subject === "physics" ? (
        <>
          <path d="M62 22h92" strokeWidth="6" />
          <path d="M52 112q56 30 112 0" strokeDasharray="2 10" opacity="0.6" />
          <g className="art-swing" style={{ transformOrigin: "108px 22px" }}>
            <path d="M108 22v92" />
            <circle cx="108" cy="118" r="17" fill="currentColor" fillOpacity="0.45" stroke="currentColor" />
            <circle cx="102" cy="112" r="4" fill="currentColor" stroke="none" />
          </g>
          <g transform="translate(232 76)">
            <g className="art-spin">
              <ellipse rx="48" ry="17" /><ellipse rx="48" ry="17" transform="rotate(60)" /><ellipse rx="48" ry="17" transform="rotate(120)" />
              <circle cx="48" r="5" fill="currentColor" stroke="none" /><circle cx="-24" cy="-41.6" r="5" fill="currentColor" stroke="none" />
            </g>
            <circle r="11" fill="currentColor" fillOpacity="0.5" stroke="currentColor" />
          </g>
        </>
      ) : subject === "chemistry" ? (
        <>
          <path d="M100 92h66l14 27q5 13-9 13H95q-14 0-9-13z" fill="currentColor" fillOpacity="0.35" stroke="none" />
          <path d="M115 26h36M121 26v40l-37 57q-7 15 11 15h76q18 0 11-15l-37-57V26" />
          {[[120, 118, 6], [146, 124, 4], [133, 106, 5]].map(([x, y, r], i) => (
            <circle key={x} className="art-rise" style={{ animationDelay: `${i * 0.9}s` }} cx={x} cy={y} r={r} fill="currentColor" stroke="none" />
          ))}
          <g transform="rotate(12 226 80)">
            <path d="M213 82h30v36q0 15-15 15t-15-15z" fill="currentColor" fillOpacity="0.4" stroke="none" />
            <path d="M210 36v82q0 18 18 18t18-18V36M202 36h52" />
          </g>
          <circle className="art-rise" cx="232" cy="28" r="6" />
        </>
      ) : (
        <>
          <g className="art-float">
            <path d="M84 16c0 36 56 34 56 62s-56 26-56 58M140 16c0 36-56 34-56 62s56 26 56 58" />
            <path d="M90 32h44M97 46h30M97 108h30M90 124h44M100 77h24" opacity="0.75" strokeWidth="5" />
          </g>
          <g className="art-sway" style={{ transformOrigin: "188px 126px" }}>
            <path d="M188 126c-12-62 32-102 92-94 6 66-30 108-92 94z" fill="currentColor" fillOpacity="0.28" stroke="currentColor" />
            <path d="M188 126q34-46 70-72M214 94l1-24M234 76l24 2" />
          </g>
        </>
      )}
    </svg>
  );
}
