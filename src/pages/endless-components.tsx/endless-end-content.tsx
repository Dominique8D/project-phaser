import { MAIN_GAME_ID } from '../../game-consts/game-consts';
import StoryContext from './context-component/context-component';
import styles from './endless-end-content.module.css';

type EndlessStartContentProps = {
  scene: Phaser.Scene | null;
};

const EndlessEndContent = ({ scene }: EndlessStartContentProps) => {
  const isMainGame = scene?.scene.key === MAIN_GAME_ID;
  return (
    <div className={styles.content}>
      {isMainGame && <StoryContext />}
    </div>
  );
};

export default EndlessEndContent;
