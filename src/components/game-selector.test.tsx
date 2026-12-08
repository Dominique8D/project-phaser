import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('../config/game-config', () => ({
  GAME_ROUTES: [{ tKey: 'endlessGame', path: '/endless', value: 'endless_game' }],
}));

vi.mock('../custom-hooks/use-lang-translation', () => ({
  default: (namespace: string) => ({
    t: (key: string) => `${namespace}.${key}`,
  }),
}));

import GameSelector from './game-selector';

describe('GameSelector', () => {
  it('renders only the active game route with a translated accessible label', () => {
    const markup = renderToStaticMarkup(<GameSelector />);

    expect(markup).toContain('href="#/endless"');
    expect(markup).toContain('gameRoutes.endlessGame');
    expect(markup).toContain('aria-label="common.gameSelect"');
    expect(markup).not.toContain('/test');
  });
});
