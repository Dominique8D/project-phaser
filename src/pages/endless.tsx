import { useEffect, useRef, useState } from 'react';
import useLangTranslation from '../custom-hooks/use-lang-translation';
import { EndlessGame } from '../endless_game/EndlessGame';
import GameLayout from '../components/game-layout';
import { IRefPhaserGame } from '../game-consts/game-interfaces';
import EndlessStartContent from './endless-components.tsx/endless-start-content';
import { EventBus } from '../endless_game/EventBus';
import { EventTypes } from '../endless_game/EventTypes';
import { MAIN_GAME_ID } from '../game-consts/game-consts';
import EndlessEndContent from './endless-components.tsx/endless-end-content';

const EndlessGamePage = () => {
  const { t } = useLangTranslation('endlessGame');
  const phaserRef = useRef<IRefPhaserGame | null>(null);
  const [activeScene, setActiveScene] = useState<Phaser.Scene | null>(null);
  const [isPaused, setIsPaused] = useState(false);

  const currentScene = (scene: Phaser.Scene) => {
    setActiveScene(scene);
  };

  const gameTranslations = {
    title: t('title'),
    startPrompt: t('startPrompt'),
  };

  // Handle pause
  useEffect(() => {
    const handleInput = (event: PointerEvent) => {
      if (activeScene?.scene.key !== MAIN_GAME_ID) return;

      const target = event.target as HTMLElement;
      const isCanvas = target.closest('canvas') !== null;

      if (isCanvas) {
        if (isPaused) {
          EventBus.emit(EventTypes.GAME_RESUME);
          setIsPaused(false);
        }
      } else {
        if (!isPaused) {
          EventBus.emit(EventTypes.GAME_PAUSE);
          setIsPaused(true);
        }
      }
    };

    document.addEventListener('pointerdown', handleInput);

    return () => {
      document.removeEventListener('pointerdown', handleInput);
    };
  }, [activeScene, isPaused]);

  return (
    <GameLayout
      title={gameTranslations.title}
      startContent={<EndlessStartContent scene={activeScene} />}
      endContent={<EndlessEndContent scene={activeScene} />}
    >
      <EndlessGame
        ref={phaserRef}
        currentActiveScene={currentScene}
        translations={gameTranslations}
      />
    </GameLayout>
  );
};

export default EndlessGamePage;
