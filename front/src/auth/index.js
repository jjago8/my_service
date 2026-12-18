import { AUTH_MODE } from '../config.js';
import { devAdapter } from './devAdapter.js';
import { supabaseAdapter } from './supabaseAdapter.js';

// 어댑터는 같은 인터페이스를 가진다. 선택은 VITE_AUTH_MODE 하나로만 한다.
// 운영 빌드(PROD)에서는 항상 supabase 어댑터 → devAdapter는 번들에서 제거된다.
export const auth = import.meta.env.PROD || AUTH_MODE === 'supabase' ? supabaseAdapter : devAdapter;
