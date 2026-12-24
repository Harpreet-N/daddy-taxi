import { Car } from './Car';

const house = (x: number, w: number, h: number, fill: string) => (
  <rect key={x} x={x} y={250 - h} width={w} height={h} fill={fill} />
);

/** Links Wien, rechts das Marchfeld, dazwischen Papas Heimweg. */
export function Landscape() {
  return (
    <svg
      viewBox="0 0 1600 330"
      preserveAspectRatio="xMidYMax slice"
      className="pointer-events-none relative -mb-px block h-[240px] w-full sm:h-[290px] lg:h-[330px]"
      aria-hidden="true"
    >
      <circle cx="1240" cy="196" r="92" fill="#FF7A33" />

      {/* Wien */}
      <g fill="#9DB08A">
        {house(0, 70, 88, '#9DB08A')}
        {house(78, 54, 118, '#9DB08A')}
        {house(140, 80, 74, '#9DB08A')}
        {/* Stephansdom */}
        <path d="M262 250v-92l9-20 9-62 9 62 9 20v28l12-16 60 0 14 20v60z" />
        {house(396, 62, 96, '#9DB08A')}
        {house(464, 40, 66, '#9DB08A')}
        {/* Donauturm */}
        <path d="M716 250l4-168h-16v-9l10-8h7l3-44 3 44h7l10 8v9h-16l4 168z" />
      </g>
      {/* Riesenrad */}
      <g stroke="#7E956E" strokeWidth="3" fill="none">
        <circle cx="590" cy="166" r="70" />
        <path d="M590 166l-34 86M590 166l34 86" strokeWidth="5" />
        {Array.from({ length: 6 }, (_, i) => {
          const a = (i * Math.PI) / 6;
          const [dx, dy] = [70 * Math.cos(a), 70 * Math.sin(a)].map((n) => Number(n.toFixed(2)));
          return <path key={i} d={`M${590 - dx} ${166 - dy}L${590 + dx} ${166 + dy}`} strokeWidth="1.5" />;
        })}
      </g>
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 6;
        const x = Number((590 + 70 * Math.cos(a) - 6).toFixed(2));
        const y = Number((166 + 70 * Math.sin(a) - 4).toFixed(2));
        return <rect key={i} x={x} y={y} width="12" height="9" rx="1" fill="#D9581A" />;
      })}

      {/* Marchfeld */}
      <path d="M760 250c180-40 420-46 840-30v40H760z" fill="#7E9F5C" />
      {[
        [1370, 92, 58],
        [1480, 70, 70],
        [1580, 128, 42],
      ].map(([x, y, r]) => (
        <g key={x}>
          <path d={`M${x - 3} 235l2-${235 - y}h2l2 ${235 - y}z`} fill="#F4F7EA" />
          <g className="rotor" style={{ transformOrigin: `${x}px ${y}px` }}>
            {[0, 120, 240].map((deg) => (
              <path key={deg} d={`M${x - 2} ${y}l2-${r} 3 ${r}z`} fill="#F4F7EA" transform={`rotate(${deg + 15} ${x} ${y})`} />
            ))}
          </g>
        </g>
      ))}
      {/* Kirche und Häuser */}
      <g transform="translate(70 0)">
      <path d="M1070 238v-58l11-30 11 30v22h46v36z" fill="#F4F7EA" />
      <path d="M1070 180l11-34 11 34zM1090 204l8-14h36l8 14z" fill="#B03F06" />
      <path d="M1160 238v-22l17-13 17 13v22zM1208 238v-18l15-12 15 12v18z" fill="#F4F7EA" />
      <path d="M1155 218l22-18 22 18zM1203 222l20-16 20 16z" fill="#B03F06" />
      </g>

      {/* Feldreihen und Straße */}
      <path d="M0 246h1600v84H0z" fill="#1D4B35" />
      <path d="M900 246h700v18H930z" fill="#4C7A43" />
      {Array.from({ length: 16 }, (_, i) => (
        <path key={i} d={`M${960 + i * 42} 246l${i * 5 - 14} 18`} stroke="#8DB05F" strokeWidth="4" />
      ))}
      <path d="M0 268h1600v62H0z" fill="#12261C" />
      <path d="M0 312h1600" stroke="#DFE9C6" strokeWidth="4" strokeDasharray="44 36" opacity=".55" />

      <g className="car">
        <g className="car-body" transform="translate(700 210)">
          <Car />
        </g>
      </g>
    </svg>
  );
}
