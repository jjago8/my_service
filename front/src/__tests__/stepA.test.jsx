import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from '../App.jsx';
import { validatePassword } from '../auth/password.js';
import { devAdapter } from '../auth/devAdapter.js';
import { mockRequest } from '../mocks/index.js';

const seed = JSON.parse(readFileSync(resolve(process.cwd(), '../db/seed.json'), 'utf8'));

const renderAt = (path) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);

describe('비밀번호 규칙', () => {
  it('규칙을 만족하면 통과', () => expect(validatePassword('Abcdefg1')).toEqual([]));
  it.each([['Abc1', '8자'], ['abcdefg1', '대문자'], ['ABCDEFG1', '소문자'], ['Abcdefgh', '숫자']])('%s 거부', (pw, word) => {
    expect(validatePassword(pw).join(' ')).toContain(word);
  });
});

describe('개발용 인증 + 보호 라우트', () => {
  it('비로그인 / 접근 → /login 이동', async () => {
    renderAt('/');
    expect(await screen.findByRole('heading', { name: '로그인' })).toBeInTheDocument();
  });
  it('비로그인 상세 URL 직접 접근도 차단', async () => {
    renderAt('/stretches/1');
    expect(await screen.findByRole('heading', { name: '로그인' })).toBeInTheDocument();
  });
  it('개발용 인증 배지 표시', async () => {
    renderAt('/login');
    expect(await screen.findByText('개발용 인증')).toBeInTheDocument();
  });
  it('가입 시 약한 비밀번호는 오류 문구', async () => {
    renderAt('/signup');
    await userEvent.type(await screen.findByLabelText('이메일'), 'a@b.co');
    await userEvent.type(screen.getByLabelText('비밀번호'), 'abc');
    await userEvent.click(screen.getByRole('button', { name: '가입하기' }));
    expect(await screen.findByText(/8자 이상이어야/)).toBeInTheDocument();
    expect(screen.getByText(/대문자/, { selector: 'li' })).toBeInTheDocument();
    expect(await devAdapter.getSession()).toBeNull();
  });
  it('가입 성공 → 세션(dev-token) 저장 → 진입 → 로그아웃 후 재접근 차단', async () => {
    renderAt('/signup');
    await userEvent.type(await screen.findByLabelText('이메일'), 'a@b.co');
    await userEvent.type(screen.getByLabelText('비밀번호'), 'Abcdefg1');
    await userEvent.click(screen.getByRole('button', { name: '가입하기' }));
    await waitFor(async () => expect((await devAdapter.getSession())?.access_token).toBe('dev-token'));
    await userEvent.click(await screen.findByRole('button', { name: '로그아웃' }));
    expect(await screen.findByRole('heading', { name: '로그인' })).toBeInTheDocument();
    expect(await devAdapter.getSession()).toBeNull();
  });
  it('로그인은 입력값과 무관하게 dev 세션 생성', async () => {
    renderAt('/login');
    await userEvent.type(await screen.findByLabelText('이메일'), 'x@y.zz');
    await userEvent.type(screen.getByLabelText('비밀번호'), 'whatever');
    await userEvent.click(screen.getByRole('button', { name: '로그인' }));
    await waitFor(async () => expect(await devAdapter.getSession()).not.toBeNull());
  });
});

describe('목업 API', () => {
  it('토큰 없음/틀림 → 401', async () => {
    await expect(mockRequest('/api/body-parts', undefined, '')).rejects.toMatchObject({ status: 401 });
    await expect(mockRequest('/api/body-parts', 'bad', '')).rejects.toMatchObject({ status: 401 });
  });
  it('응답 형태', async () => {
    const parts = await mockRequest('/api/body-parts', 'dev-token', '');
    expect(parts.length).toBe(seed.body_parts.length);
    expect(Object.keys(parts[0]).sort()).toEqual(['id', 'name']);
    const list = await mockRequest('/api/body-parts/1/stretches', 'dev-token', '');
    expect(Object.keys(list[0]).sort()).toEqual(['duration_label', 'id', 'image_alt', 'image_url', 'name']);
    const d = await mockRequest('/api/stretches/1', 'dev-token', '');
    expect(Array.isArray(d.steps)).toBe(true);
  });
  it('400/404', async () => {
    await expect(mockRequest('/api/stretches/abc', 'dev-token', '')).rejects.toMatchObject({ status: 400 });
    await expect(mockRequest('/api/stretches/9999', 'dev-token', '')).rejects.toMatchObject({ status: 404 });
  });
});
