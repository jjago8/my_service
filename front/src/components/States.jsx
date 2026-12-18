export function Loading({ text = '불러오는 중…' }) {
  return <p className="state" role="status">{text}</p>;
}
export function ErrorState({ error, onRetry }) {
  return (
    <div className="state error" role="alert">
      <p>{error?.message || '오류가 발생했습니다.'}</p>
      {onRetry && <button type="button" className="btn" onClick={onRetry}>다시 시도</button>}
    </div>
  );
}
export function Empty({ text }) {
  return <p className="state">{text}</p>;
}
