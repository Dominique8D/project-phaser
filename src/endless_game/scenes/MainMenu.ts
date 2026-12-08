import { GameObjects, Scene } from 'phaser';
import { EventBus } from '../EventBus';
import { EventTypes } from '../EventTypes';
import { Translations } from '../../game-consts/game-interfaces';
import { MAIN_GAME_ID } from '../../game-consts/game-consts';
import { ENDLESS_FONT_FAMILIES } from '../../theme/theme-consts';
import { SoundManager } from '../utils/sound-manager';
import { MusicManager } from '../utils/music-manager';
import { setupAudioManagers } from '../utils/game-utils';
import { GAME_COLORS } from '../../theme/game-colors';

export class MainMenu extends Scene {
  title!: GameObjects.Text;
  startPrompt!: GameObjects.Text;
  soundManager!: SoundManager;
  musicManager!: MusicManager;

  constructor() {
    super('MainMenu');
  }

  create() {
    ({ soundManager: this.soundManager, musicManager: this.musicManager } =
      setupAudioManagers(this));

    const centerX = this.cameras.main.width / 2;
    const centerY = this.cameras.main.height / 2;
    this.cameras.main.setBackgroundColor(GAME_COLORS.backgroundTitle);
    this.createTitleBackdrop(centerX, centerY);

    this.title = this.add
      .text(centerX, centerY - 100, '', {
        fontFamily: ENDLESS_FONT_FAMILIES.title,
        fontSize: 56,
        color: GAME_COLORS.text,
        stroke: GAME_COLORS.menuOutline,
        strokeThickness: 4,
        align: 'center',
      })
      .setOrigin(0.5)
      .setDepth(100)
      .setInteractive({ useHandCursor: true });

    const startGame = () => {
      this.scene.start(MAIN_GAME_ID);
      EventBus.emit(EventTypes.SELECT_MENU_ITEM);
    };
    this.title.on('pointerdown', startGame);

    const buttonY = centerY + 85;
    const buttonBackground = this.add.graphics().setPosition(centerX, buttonY).setDepth(100);
    const drawButton = (fillColor: number) => {
      buttonBackground.clear();
      buttonBackground.fillStyle(fillColor, 1);
      buttonBackground.fillRoundedRect(-120, -30, 240, 60, 30);
      buttonBackground.lineStyle(2, 0xffffff, 0.9);
      buttonBackground.strokeRoundedRect(-120, -30, 240, 60, 30);
    };
    drawButton(0xf3f5fa);
    buttonBackground.setInteractive(
      new Phaser.Geom.Rectangle(-120, -30, 240, 60),
      Phaser.Geom.Rectangle.Contains,
    );
    buttonBackground.input!.cursor = 'pointer';

    this.startPrompt = this.add
      .text(centerX, buttonY, '', {
        fontFamily: ENDLESS_FONT_FAMILIES.main,
        fontSize: 20,
        color: '#081b36',
        align: 'center',
      })
      .setOrigin(0.5)
      .setDepth(101);

    buttonBackground.on('pointerdown', startGame);
    buttonBackground.on('pointerover', () => drawButton(0xdceeff));
    buttonBackground.on('pointerout', () => drawButton(0xf3f5fa));

    EventBus.on(EventTypes.UPDATE_TRANSLATIONS, (translations: Translations) => {
      if (translations.title) {
        this.title.setText(translations.title);
      }
      if (translations.startPrompt) {
        this.startPrompt.setText(translations.startPrompt);
      }
    });

    this.events.once('shutdown', () => {
      EventBus.off(EventTypes.UPDATE_TRANSLATIONS);
    });

    EventBus.emit(EventTypes.SCENE_READY, this);
  }

  createTitleBackdrop(centerX: number, centerY: number) {
    const graphics = this.add.graphics().setDepth(-1);
    const moonY = centerY - 235;

    for (let i = 0; i < 36; i += 1) {
      const x = (i * 173 + 47) % this.cameras.main.width;
      const y = (i * 97 + 31) % this.cameras.main.height;
      const radius = i % 5 === 0 ? 2 : 1;
      graphics.fillStyle(0xc9e7ff, i % 3 === 0 ? 0.85 : 0.5);
      graphics.fillCircle(x, y, radius);
    }

    for (let radius = 126; radius > 56; radius -= 2) {
      const falloff = (126 - radius) / 70;
      const whiteFalloff = Math.max(0, (90 - radius) / 34);
      const alpha = 0.004 + falloff * 0.007 + whiteFalloff ** 2 * 0.035;
      graphics.fillStyle(0xf4fbff, alpha);
      graphics.fillCircle(centerX, moonY, radius);
    }

    this.add.circle(centerX, moonY, 54, 0xffffff).setDepth(0);
  }
}
