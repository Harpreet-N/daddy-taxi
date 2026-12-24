/** Kompakter SUV von der Seite, gezeichnet für Daddy Taxi. Blickt nach rechts. 200 x 92 Einheiten. */
export function Car() {
  return (
    <g>
      <path className="lights" d="M190 46 262 40v36L190 56z" fill="#FFF3B8" opacity=".55" />
      {/* Dachschild */}
      <path d="M82 0h36l4 11H78z" fill="#FF7A33" />
      <text x="100" y="9.4" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#12261C" fontFamily="Barlow Semi Condensed, sans-serif">
        PAPA
      </text>
      {/* Karosserie */}
      <path
        d="M8 72V48c0-4 1-7 3-10l12-19c2-4 6-6 10-6h76c5 0 9 2 12 5l20 19 38 6c8 1 13 7 13 15v14c0 3-2 5-5 5H13c-3 0-5-2-5-5z"
        fill="#F4F7EA"
      />
      <path d="M8 62h184v10c0 3-2 5-5 5H13c-3 0-5-2-5-5z" fill="#4F6656" />
      {/* Fenster */}
      <path d="M26 37l9-14c1-2 3-3 5-3h28v17z" fill="#1D4B35" />
      <path d="M74 20h32c4 0 6 1 8 3l14 14H74z" fill="#1D4B35" />
      <path d="M71 40v34" stroke="#C4D0AE" strokeWidth="1.5" />
      <path d="M79 46h10M34 46h10" stroke="#12261C" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M178 45l12 4v6h-13z" fill="#FFE08A" />
      <path d="M8 44h7v9H8z" fill="#D9480F" />
      {/* Räder */}
      {[45, 153].map((x) => (
        <g key={x}>
          <circle cx={x} cy="75" r="17" fill="#12261C" />
          <circle cx={x} cy="75" r="8.5" fill="#C4D0AE" />
          <circle cx={x} cy="75" r="3" fill="#12261C" />
        </g>
      ))}
    </g>
  );
}
