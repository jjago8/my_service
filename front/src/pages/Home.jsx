import { api } from '../api/client.js';
import { useFetch } from '../api/useFetch.js';
import BodyMap from '../components/BodyMap.jsx';
import { Empty, ErrorState, Loading } from '../components/States.jsx';

export default function Home() {
  const { data, error, loading, reload } = useFetch(() => api.listBodyParts(), []);
  return (
    <>
      <h1>어느 부위가 뻐근한가요?</h1>
      {loading && <Loading />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {data && data.length === 0 && <Empty text="등록된 부위가 없습니다." />}
      {data && data.length > 0 && <BodyMap parts={data} />}
    </>
  );
}
