import { API_BASE_URL, API_MOCK } from '../config.js';
import { auth } from '../auth/index.js';
import { mockRequest } from '../mocks/index.js';

let onUnauthorized = null;
export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn;
}

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const GENERIC = {
  400: '잘못된 요청입니다.',
  401: '로그인이 필요합니다.',
  404: '찾을 수 없습니다.',
};

async function request(path) {
  const session = await auth.getSession();
  const token = session?.access_token;
  try {
    if (API_MOCK) return await mockRequest(path, token);

    let res;
    try {
      res = await fetch(`${API_BASE_URL}${path}`, {
        headers: { Accept: 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      });
    } catch {
      throw new ApiError(0, '서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.');
    }
    if (!res.ok) {
      let msg;
      try {
        msg = (await res.json())?.error;
      } catch {
        /* 본문 없음 */
      }
      throw new ApiError(res.status, typeof msg === 'string' ? msg : GENERIC[res.status] || '서버 오류가 발생했습니다.');
    }
    return await res.json();
  } catch (e) {
    const err = e instanceof ApiError ? e : new ApiError(e.status ?? 0, e.message || '오류가 발생했습니다.');
    if (err.status === 401 && onUnauthorized) await onUnauthorized();
    throw err;
  }
}

export const api = {
  listBodyParts: () => request('/api/body-parts'),
  listStretches: (bodyPartId) => request(`/api/body-parts/${encodeURIComponent(bodyPartId)}/stretches`),
  listRelated: (bodyPartId) => request(`/api/body-parts/${encodeURIComponent(bodyPartId)}/related`),
  getStretch: (id) => request(`/api/stretches/${encodeURIComponent(id)}`),
};
