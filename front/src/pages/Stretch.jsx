import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { useFetch } from '../api/useFetch.js';
import { ErrorState, Loading } from '../components/States.jsx';
import StretchImage from '../components/StretchImage.jsx';
import Disclaimer from '../components/Disclaimer.jsx';

export default function Stretch() {
  const { id } = useParams();
  const { data: s, error, loading, reload } = useFetch(() => api.getStretch(id), [id]);
  const [failedSrc, setFailedSrc] = useState(null);
  // 이미지가 없거나 로드 실패했거나, 출처가 아직 "출처 미정" 자리표시자면 출처 문구를 숨긴다.
  const showCredit = s && s.image_url && s.image_credit && failedSrc !== s.image_url && !s.image_credit.startsWith('출처 미정');
  return (
    <>
      <p className="crumbs">
        {s ? <Link to={`/body-parts/${s.body_part_id}`}>← 스트레칭 목록</Link> : <Link to="/">← 부위 목록</Link>}
      </p>
      {loading && <Loading />}
      {error && <ErrorState error={error} onRetry={error.status === 404 || error.status === 400 ? undefined : reload} />}
      {s && (
        <article>
          <h1>{s.name}</h1>
          <StretchImage src={s.image_url} alt={s.image_alt} className="hero" onStatus={() => setFailedSrc(s.image_url)} />
          {showCredit && <p className="credit">이미지 출처: {s.image_credit}</p>}
          <p>{s.description}</p>
          <p><span className="meta">{s.duration_label}</span></p>
          <h2>따라 하기</h2>
          <ol className="steps">{(s.steps || []).map((t, i) => <li key={i}>{t}</li>)}</ol>
          {s.cautions && (
            <>
              <h2>주의사항</h2>
              <p className="caution">{s.cautions}</p>
            </>
          )}
        </article>
      )}
      <Disclaimer />
    </>
  );
}
