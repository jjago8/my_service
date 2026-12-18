import { useNavigate } from 'react-router-dom';

// 사람 몸 그림에서 부위를 눌러 이동한다. 부위 이름(DB의 body_parts.name)으로 id를 찾는다.
// 등은 앞모습에서 보이지 않으므로 가슴 옆에 "등(뒤쪽)" 칩으로 따로 둔다.
const REGIONS = {
  front: [
    { name: '목', x: 88, y: 50, w: 24, h: 16, rx: 6 },
    { name: '어깨', x: 44, y: 68, w: 30, h: 26, rx: 12 },
    { name: '가슴', x: 76, y: 68, w: 48, h: 46, rx: 8 },
    { name: '팔', x: 32, y: 74, w: 14, h: 110, rx: 7 },
    { name: '허리', x: 78, y: 116, w: 44, h: 34, rx: 8 },
    { name: '엉덩이', x: 74, y: 152, w: 52, h: 36, rx: 12 },
    { name: '허벅지', x: 74, y: 190, w: 25, h: 80, rx: 10 },
    { name: '종아리', x: 76, y: 272, w: 21, h: 70, rx: 9 },
    { name: '발', x: 70, y: 344, w: 28, h: 20, rx: 8 },
    { name: '등', label: '등 (뒤쪽)', x: 126, y: 40, w: 62, h: 22, rx: 11, chip: true },
  ],
};

// 좌우 대칭 부위는 한쪽(그림 왼쪽)만 누르게 하고, 반대쪽은 눌리지 않는 모양만 둔다.
const DECO = [
  { x: 126, y: 68, w: 30, h: 26, rx: 12 },
  { x: 101, y: 190, w: 25, h: 80, rx: 10 },
  { x: 103, y: 272, w: 21, h: 70, rx: 9 },
  { x: 102, y: 344, w: 28, h: 20, rx: 8 },
];

export default function BodyMap({ parts }) {
  const nav = useNavigate();
  const idOf = (name) => parts.find((p) => p.name === name)?.id;
  const regions = REGIONS.front.filter((r) => idOf(r.name) != null);
  return (
    <div className="bodymap">
      <svg viewBox="0 0 200 370" role="group" aria-label="몸 그림: 아픈 부위를 눌러 선택">
        <circle className="body-deco" cx="100" cy="30" r="20" />
        <rect className="body-deco" x="154" y="74" width="14" height="110" rx="7" />
        {DECO.map((r, i) => <rect key={`d${i}`} className="body-deco" x={r.x} y={r.y} width={r.w} height={r.h} rx={r.rx} />)}
        {regions.map((r, i) => {
          const go = () => nav(`/body-parts/${idOf(r.name)}`);
          return (
            <g key={`f-${i}`} className={`region${r.chip ? ' chip' : ''}`} role="link" tabIndex={0} aria-label={`${r.name} 스트레칭`}
               onClick={go} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }}>
              <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={r.rx} />
            </g>
          );
        })}
        {regions.map((r, i) => {
                    return <text key={`tf-${i}`} className="region-label" x={r.x + r.w / 2} y={r.y + r.h / 2} textAnchor="middle" dominantBaseline="central">{r.label || r.name}</text>;
        })}
      </svg>
    </div>
  );
}
