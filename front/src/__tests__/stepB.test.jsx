import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from '../App.jsx';
import { devAdapter } from '../auth/devAdapter.js';

const renderAt = (path) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
beforeEach(async () => {
  await devAdapter.signIn('t@t.co');
});

describe('데이터 화면 (목업)', () => {
  it('부위 → 목록 → 상세 3번 이내 클릭, 고지·단계·주의사항·시간 표시', async () => {
    renderAt('/');
    await userEvent.click(await screen.findByRole('link', { name: '목' })); // 1
    await userEvent.click(await screen.findByRole('link', { name: /목 옆으로 기울이기/ })); // 2
    expect(await screen.findByRole('heading', { name: '목 옆으로 기울이기' })).toBeInTheDocument();
    expect(screen.getByText(/의학적 조언이 아닙니다/)).toBeInTheDocument();
    expect(screen.getByText('한쪽 20초 x 2회')).toBeInTheDocument();
    expect(screen.getByText('주의사항')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem').length).toBeGreaterThanOrEqual(5);
  });
  it('이미지 누락(로드 실패) 시 플레이스홀더, 정상이면 image_alt', async () => {
    renderAt('/stretches/1');
    const img = await screen.findByAltText(/머리를 한쪽으로 기울여/);
    expect(img).toHaveAttribute('src', '/images/neck-side-tilt.jpg');
    img.dispatchEvent(new Event('error'));
    expect(await screen.findByText('이미지 준비 중')).toBeInTheDocument();
  });
  it('빈 목록 시나리오', async () => {
    sessionStorage.setItem('mockScenario', 'empty');
    renderAt('/');
    expect(await screen.findByText('등록된 부위가 없습니다.')).toBeInTheDocument();
  });
  it('오류 시나리오: 메시지 + 다시 시도', async () => {
    sessionStorage.setItem('mockScenario', 'error');
    renderAt('/');
    expect(await screen.findByRole('alert')).toHaveTextContent('서버 오류');
    expect(screen.getByRole('button', { name: '다시 시도' })).toBeInTheDocument();
  });
  it('401 시나리오: 로그아웃 처리 후 /login 이동', async () => {
    sessionStorage.setItem('mockScenario', '401');
    renderAt('/');
    expect(await screen.findByRole('heading', { name: '로그인' })).toBeInTheDocument();
    await waitFor(async () => expect(await devAdapter.getSession()).toBeNull());
  });
  it('없는 id → 오류 문구', async () => {
    renderAt('/stretches/9999');
    expect(await screen.findByRole('alert')).toHaveTextContent('찾을 수 없습니다');
  });
});
