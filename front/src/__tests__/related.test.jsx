import { describe, it, expect, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from '../App.jsx';
import { devAdapter } from '../auth/devAdapter.js';

const seed = JSON.parse(readFileSync(resolve(process.cwd(), '../db/seed.json'), 'utf8'));
const renderAt = (path) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
beforeEach(async () => {
  sessionStorage.clear();
  await devAdapter.signIn('t@t.co');
});

describe('연관 부위 카드 (F9)', () => {
  it('목 목록 화면에 시드의 연관 부위와 이유가 표시된다', async () => {
    renderAt('/body-parts/1');
    const card = (await screen.findByRole('heading', { name: '함께 풀어주면 좋은 부위' })).closest('section');
    for (const r of seed.body_parts[0].related) {
      expect(within(card).getByRole('link', { name: `${r.name} 스트레칭 보기` })).toBeInTheDocument();
      expect(within(card).getByText(r.reason)).toBeInTheDocument();
    }
  });
  it('연관 항목마다 근육 그림(image_alt)이 표시된다', async () => {
    renderAt('/body-parts/1');
    const card = (await screen.findByRole('heading', { name: '함께 풀어주면 좋은 부위' })).closest('section');
    for (const r of seed.body_parts[0].related) {
      const img = within(card).getByAltText(r.image_alt);
      expect(img).toHaveAttribute('src', r.image_url);
    }
  });
  it('카드를 누르면 그 부위의 스트레칭 목록으로 이동한다', async () => {
    renderAt('/body-parts/1');
    await userEvent.click(await screen.findByRole('link', { name: '가슴 스트레칭 보기' }));
    expect(await screen.findByRole('heading', { name: '가슴 스트레칭' })).toBeInTheDocument();
  });
  it('연관이 없으면(빈 시나리오) 카드를 숨긴다', async () => {
    sessionStorage.setItem('mockScenario', 'empty');
    renderAt('/body-parts/1');
    await screen.findByText('이 부위에 등록된 스트레칭이 없습니다.');
    expect(screen.queryByRole('heading', { name: '함께 풀어주면 좋은 부위' })).toBeNull();
  });
});
