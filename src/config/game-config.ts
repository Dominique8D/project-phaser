import EndlessGamePage from '../pages/endless';

export type GameRoute = {
  tKey: string;
  value: string;
  path: string;
  component: React.FC;
};

export const GAME_ROUTES: GameRoute[] = [
  {
    tKey: 'endlessGame',
    value: 'endless_game',
    path: '/endless',
    component: EndlessGamePage,
  },
];
