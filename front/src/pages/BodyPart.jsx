import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { useFetch } from '../api/useFetch.js';
import { Empty, ErrorState, Loading } from '../components/States.jsx';
import StretchImage from '../components/StretchImage.jsx';

export default function BodyPart() {
  const { id } = useParams();
  const list = useFetch(() => api.listStretches(id), [id]);
  // 부위 이름은 부위 목록 API에서 찾는다 (스트레칭 목록 응답에는 부위 이름이 없다). 실패해도 목록 표시에는 영향 없음.
  const parts = useFetch(() => api.listBodyParts().catch(() => []), []);
  // 연관 부위는 부가 정보다. 실패하면 카드만 숨기고 목록 표시에는 영향 없음.
  const related = useFetch(() => api.listRelated(id).catch(() => []), [id]);
  const name = parts.data?.find((b) => String(b.id) === id)?.name;
  return (
    <>
      <p className="crumbs"><Link to="/">← 부위 목록</Link></p>
      <h1>{name ? `${name} 스트레칭` : '스트레칭'}</h1>
      {list.loading && <Loading />}
      {list.error && <ErrorState error={list.error} onRetry={list.error.status === 404 || list.error.status === 400 ? undefined : list.reload} />}
      {list.data && list.data.length === 0 && <Empty text="이 부위에 등록된 스트레칭이 없습니다." />}
      {list.data && list.data.length > 0 && (
        <ul className="list">
          {list.data.map((s) => (
            <li key={s.id}>
              <Link className="item" to={`/stretches/${s.id}`}>
                <StretchImage src={s.image_url} alt={s.image_alt} className="thumb" />
                <span>
                  <span className="name">{s.name}</span>
                  <br />
                  <span className="sub">{s.duration_label}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {related.data && related.data.length > 0 && (
        <section className="card related" aria-labelledby="related-title">
          <h2 id="related-title">함께 풀어주면 좋은 부위</h2>
          <ul className="related-list">
            {related.data.map((r) => (
              <li key={r.id}>
                <Link to={`/body-parts/${r.id}`} aria-label={`${r.name} 스트레칭 보기`}>{r.name}</Link>
                <span className="sub">{r.reason}</span>
                {r.image_url && <StretchImage className="related-img" src={r.image_url} alt={r.image_alt} />}
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
