import { useNavigate } from 'react-router-dom';

// 사람 몸 그림에서 부위를 눌러 이동한다. 부위 이름(DB의 body_parts.name)으로 id를 찾는다.
// 등은 앞모습에서 보이지 않으므로 가슴 옆에 "등(뒤쪽)" 칩으로 따로 둔다.
const REGIONS = {
  front: [
    { name: '목', x: 88, y: 50, w: 24, h: 16, rx: 6 },
    { name: '어깨', x: 42, y: 66, w: 32, h: 30, rx: 14 },
    { name: '가슴', x: 76, y: 68, w: 48, h: 46, rx: 8 },
    { name: '팔', x: 28, y: 98, w: 20, h: 96, rx: 8, d: 'M53 72 Q42 74 40 90 Q36 118 34 140 L30 176 Q28 192 36 193 Q44 194 45 182 L49 146 Q54 118 60 96 Z' },
    { name: '허리', x: 78, y: 116, w: 44, h: 34, rx: 8 },
    { name: '엉덩이', x: 74, y: 152, w: 52, h: 36, rx: 12 },
    { name: '허벅지', x: 74, y: 190, w: 25, h: 80, rx: 10 },
    { name: '종아리', x: 76, y: 272, w: 21, h: 70, rx: 9 },
    { name: '발', x: 70, y: 344, w: 28, h: 20, rx: 8 },
    { name: '등', label: '등 (뒤쪽)', x: 126, y: 40, w: 62, h: 22, rx: 11, chip: true },
  ],
};

export default function BodyMap({ parts }) {
  const nav = useNavigate();
  const idOf = (name) => parts.find((p) => p.name === name)?.id;
  const regions = REGIONS.front.filter((r) => idOf(r.name) != null);
  return (
    <div className="bodymap">
      <svg viewBox="0 0 200 370" role="group" aria-label="몸 그림: 아픈 부위를 눌러 선택">
        <defs>
          <pattern id="bm-grid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" fill="none" stroke="#1d4a6e" strokeWidth="0.4" opacity="0.5" /></pattern>
          <pattern id="bm-dots" width="3" height="3" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="0.6" fill="#9ff7ff" /></pattern>
          <linearGradient id="bm-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#12708f" /><stop offset="1" stopColor="#0a3d5c" /></linearGradient>
          <filter id="bm-glow" x="-20%" y="-10%" width="140%" height="120%"><feGaussianBlur stdDeviation="2.2" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        </defs>
        <rect width="200" height="370" fill="url(#bm-grid)" />
        <g className="holo-out" filter="url(#bm-glow)">
          <circle cx="100" cy="30" r="19" />
          <rect x="91" y="44" width="18" height="20" rx="5" />
          <path d="M80 60 Q100 56 120 60 Q140 64 150 76 Q154 84 152 94 L132 98 L128 150 L132 188 L68 188 L72 150 L68 98 L48 94 Q46 84 50 76 Q60 64 80 60 Z" />
          <path d="M53 72 Q42 74 40 90 Q36 118 34 140 L30 176 Q28 192 36 193 Q44 194 45 182 L49 146 Q54 118 60 96 Z" />
          <path d="M147 72 Q158 74 160 90 Q164 118 166 140 L170 176 Q172 192 164 193 Q156 194 155 182 L151 146 Q146 118 140 96 Z" />
          <rect x="72" y="150" width="56" height="50" rx="16" />
          <rect x="74" y="190" width="25" height="82" rx="11" /><rect x="101" y="190" width="25" height="82" rx="11" />
          <rect x="76" y="272" width="21" height="72" rx="9" /><rect x="103" y="272" width="21" height="72" rx="9" />
          <rect x="70" y="344" width="28" height="20" rx="8" /><rect x="102" y="344" width="28" height="20" rx="8" />
        </g>
        <g className="holo-in">
          <circle cx="100" cy="30" r="19" />
          <rect x="91" y="44" width="18" height="20" rx="5" />
          <path d="M80 60 Q100 56 120 60 Q140 64 150 76 Q154 84 152 94 L132 98 L128 150 L132 188 L68 188 L72 150 L68 98 L48 94 Q46 84 50 76 Q60 64 80 60 Z" />
          <path d="M53 72 Q42 74 40 90 Q36 118 34 140 L30 176 Q28 192 36 193 Q44 194 45 182 L49 146 Q54 118 60 96 Z" />
          <path d="M147 72 Q158 74 160 90 Q164 118 166 140 L170 176 Q172 192 164 193 Q156 194 155 182 L151 146 Q146 118 140 96 Z" />
          <rect x="72" y="150" width="56" height="50" rx="16" />
          <rect x="74" y="190" width="25" height="82" rx="11" /><rect x="101" y="190" width="25" height="82" rx="11" />
          <rect x="76" y="272" width="21" height="72" rx="9" /><rect x="103" y="272" width="21" height="72" rx="9" />
          <rect x="70" y="344" width="28" height="20" rx="8" /><rect x="102" y="344" width="28" height="20" rx="8" />
        </g>
        <g className="holo-dots">
          <circle cx="100" cy="30" r="19" />
          <rect x="91" y="44" width="18" height="20" rx="5" />
          <path d="M80 60 Q100 56 120 60 Q140 64 150 76 Q154 84 152 94 L132 98 L128 150 L132 188 L68 188 L72 150 L68 98 L48 94 Q46 84 50 76 Q60 64 80 60 Z" />
          <path d="M53 72 Q42 74 40 90 Q36 118 34 140 L30 176 Q28 192 36 193 Q44 194 45 182 L49 146 Q54 118 60 96 Z" />
          <path d="M147 72 Q158 74 160 90 Q164 118 166 140 L170 176 Q172 192 164 193 Q156 194 155 182 L151 146 Q146 118 140 96 Z" />
          <rect x="72" y="150" width="56" height="50" rx="16" />
          <rect x="74" y="190" width="25" height="82" rx="11" /><rect x="101" y="190" width="25" height="82" rx="11" />
          <rect x="76" y="272" width="21" height="72" rx="9" /><rect x="103" y="272" width="21" height="72" rx="9" />
          <rect x="70" y="344" width="28" height="20" rx="8" /><rect x="102" y="344" width="28" height="20" rx="8" />
        </g>
        {regions.map((r, i) => {
          const go = () => nav(`/body-parts/${idOf(r.name)}`);
          return (
            <g key={`f-${i}`} className={`region${r.chip ? ' chip' : ''}`} role="link" tabIndex={0} aria-label={`${r.name} 스트레칭`}
               onClick={go} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }}>
              {r.d ? <path d={r.d} /> : <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={r.rx} />}
              <text className="region-label" x={r.x + r.w / 2} y={r.y + r.h / 2} textAnchor="middle" dominantBaseline="central">{r.label || r.name}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
