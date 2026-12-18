import { Link } from 'react-router-dom';
export default function NotFound() {
  return (
    <div className="state">
      <p>페이지를 찾을 수 없습니다.</p>
      <Link to="/">처음으로</Link>
    </div>
  );
}
