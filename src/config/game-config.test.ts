import { describe, expect, it, vi } from 'vitest';
import { DutchLang } from '../utils/dutch-lang';
import { EnglishLang } from '../utils/english-lang';

vi.mock('../pages/endless', () => ({
  default: vi.fn(),
}));

import { GAME_ROUTES } from './game-config';

describe('game routes', () => {
  it('only exposes the active Endless game route', () => {
    expect(GAME_ROUTES.map(({ path }) => path)).toEqual(['/endless']);
  });

  it('has a route label in both supported languages', () => {
    for (const { tKey } of GAME_ROUTES) {
      expect(EnglishLang.gameRoutes).toHaveProperty(tKey);
      expect(DutchLang.gameRoutes).toHaveProperty(tKey);
    }
  });
});
