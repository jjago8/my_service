/** Authorization 헤더에서 Bearer 토큰을 꺼낸다. 형식이 틀리면 null. */
export function extractBearer(req) {
  const m = /^Bearer ([^\s]+)$/i.exec(req.headers.authorization ?? '');
  return m ? m[1] : null;
}

export function unauthorized(res) {
  return res.status(401).json({ error: '인증이 필요합니다.' });
}
