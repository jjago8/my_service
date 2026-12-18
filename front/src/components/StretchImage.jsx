import { useState } from 'react';

// 이미지가 없거나(url 없음) 로드에 실패하면 플레이스홀더를 보여준다. alt는 image_alt를 사용한다.
export default function StretchImage({ src, alt, className = '', onStatus }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className={`img-placeholder ${className}`} role="img" aria-label={alt ? `${alt} (이미지 준비 중)` : '이미지 준비 중'}>
        <span>이미지 준비 중</span>
      </div>
    );
  }
  return <img className={`stretch-img ${className}`} src={src} alt={alt || ''} loading="lazy" onError={() => { setFailed(true); onStatus?.('failed'); }} />;
}
