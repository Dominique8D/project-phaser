import { EventBus } from '../EventBus';
import { Scene } from 'phaser';
import { Player } from '../objects/player';
import {
  generatePowerups,
  getGameWorldPamaters,
  setupAudioManagers,
} from '../utils/game-utils';
import { EventTypes } from '../EventTypes';
import { CAM_SCROLL_SPEED, MAX_SCORE, WORLD_HEIGHT, ZONE_CONFIG } from '../utils/game-consts';
import { PlayerHeightTracker } from '../objects/player-height-tracker';
import { BackgroundPipeline } from '../objects/background-pipeline';
import { getAssetPath } from '../../utils/phaser-asset-loader';
import { HUD_SCENE_ID, MAIN_GAME_ID } from '../../game-consts/game-consts';
import { REG_HIGHSCORE, REG_PLAYER_X } from '../utils/registy-keys';
import { SoundManager } from '../utils/sound-manager';
import { MusicManager } from '../utils/music-manager';
import { GAME_COLORS } from '../../theme/game-colors';

export class Game extends Scene {
  camera!: Phaser.Cameras.Scene2D.Camera;
  player!: Player;
  orbGroup!: Phaser.GameObjects.Group;
  pointer!: Phaser.Input.Pointer;
  score: number = 0;
  playerHeightTracker!: PlayerHeightTracker;
  bgPipeline!: BackgroundPipeline;
  soundManager!: SoundManager;
  musicManager!: MusicManager;

  constructor() {
    super(MAIN_GAME_ID);
  }

  preload() {
    this.load.atlas(
      'objects',
      getAssetPath('endless/obj-pack-texture.png'),
      getAssetPath('endless/obj-pack-texture.json'),
    );

    this.load.glsl('bgShader', getAssetPath('endless/shaders/background.frag'));

    const images = {
      enemy: 'enemy.png',
      enemy_warning: 'enemy_warning.png',
      player_idle: 'player_idle.png',
      player_fall: 'player_fall.png',
      player_jump: 'player_jump.png',
    };

    Object.entries(images).forEach(([key, file]) => {
      this.load.image(key, getAssetPath(`endless/${file}`));
    });
  }

  create() {
    ({ soundManager: this.soundManager, musicManager: this.musicManager } =
      setupAudioManagers(this));

    this.scene.launch(HUD_SCENE_ID);
    this.setupScore();

    const { screenWidth, screenHeight } = getGameWorldPamaters(this);

    this.setupGameWorld(screenWidth);
    this.createPlayer(screenWidth);
    this.setupCamera(screenWidth, screenHeight);
    this.setupBackgroundShader();
    this.createWorldDecorations(screenWidth);

    this.orbGroup = this.add.group();

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      this.pointer = pointer;
    });
    EventBus.emit(EventTypes.SCENE_READY, this);
    EventBus.on(EventTypes.PLAYER_LANDED, () => {
      this.resetSession();
    });

    EventBus.on(EventTypes.PLAYER_HIT_CEILING, () => {
      this.resetSession();
    });

    EventBus.on(EventTypes.ZONE_CHANGED, this.updateBackgroundColor, this);
    EventBus.on(EventTypes.GAME_PAUSE, this.handlePause, this);
    EventBus.on(EventTypes.GAME_RESUME, this.handleResume, this);

    this.events.once('shutdown', () => {
      EventBus.off(EventTypes.PLAYER_LANDED);
      EventBus.off(EventTypes.PLAYER_HIT_CEILING);
      EventBus.off(EventTypes.ZONE_CHANGED, this.updateBackgroundColor, this);
      EventBus.off(EventTypes.SCORE_INCREASE, this.handleScoreIncrease, this);
      EventBus.off(EventTypes.SCORE_DECREASE, this.handleScoreDecrease, this);
      EventBus.off(EventTypes.SCORE_RESET, this.handleScoreReset, this);
      EventBus.off(EventTypes.GAME_PAUSE, this.handlePause, this);
      EventBus.off(EventTypes.GAME_RESUME, this.handleResume, this);
    });
  }

  update(delta: number) {
    this.player.update(this.pointer);
    this.playerHeightTracker.update(this.player.y);
    this.camera.scrollY -= CAM_SCROLL_SPEED * (delta / 1000);
    this.registry.set(REG_PLAYER_X, this.player.x);
  }

  private handlePause() {
    this.scene.pause();
  }

  private handleResume() {
    this.scene.resume();
  }

  setupGameWorld(screenWidth: number) {
    this.physics.world.setBounds(0, 0, screenWidth, WORLD_HEIGHT);
  }

  setupScore() {
    this.score = 0;
    EventBus.on(EventTypes.SCORE_INCREASE, this.handleScoreIncrease, this);
    EventBus.on(EventTypes.SCORE_RESET, this.handleScoreReset, this);
    EventBus.on(EventTypes.SCORE_DECREASE, this.handleScoreDecrease, this);
  }

  handleScoreIncrease(increase: number) {
    this.score = Math.min(this.score + increase, MAX_SCORE);
    EventBus.emit(EventTypes.SCORE_UPDATED, this.score);
  }

  handleScoreDecrease(decrease: number) {
    this.score = Math.max(0, this.score - decrease);
    EventBus.emit(EventTypes.SCORE_UPDATED, this.score);
  }

  handleScoreReset() {
    const prevHighScore = this.registry.get(REG_HIGHSCORE) || 0;
    if (this.score > prevHighScore) {
      this.registry.set(REG_HIGHSCORE, this.score);
      EventBus.emit(EventTypes.HIGHSCORE_UPDATED, this.score);
    }

    this.score = 0;
    EventBus.emit(EventTypes.SCORE_UPDATED, this.score);
  }

  setupCamera(screenWidth: number, screenHeight: number) {
    this.camera = this.cameras.main;
    this.camera.setBounds(0, 0, screenWidth, WORLD_HEIGHT);
    this.camera.scrollY = WORLD_HEIGHT - screenHeight;
    this.camera.startFollow(this.player, false, 0, 1);
  }

  createPlayer(screenWidth: number) {
    const playerVerticalStartOffset = 300;
    const playerStartX = screenWidth / 2;
    const playerStartY = WORLD_HEIGHT - playerVerticalStartOffset;

    this.player = new Player(this, playerStartX, playerStartY, 'player_idle');
    this.player.setScale(2);

    this.playerHeightTracker = new PlayerHeightTracker(this.player.y);
  }

  setupBackgroundShader() {
    const renderer = this.renderer as Phaser.Renderer.WebGL.WebGLRenderer;
    this.bgPipeline = new BackgroundPipeline(this.game);
    renderer.pipelines.add('BackgroundPipeline', this.bgPipeline);

    this.add
      .rectangle(0, 0, this.scale.width, this.scale.height, 0xffffff)
      .setOrigin(0)
      .setPipeline('BackgroundPipeline')
      .setScrollFactor(0)
      .setDepth(-1);

    const initialTop = ZONE_CONFIG[0].colorTop as [number, number, number];
    const initialBottom = ZONE_CONFIG[0].colorBottom as [number, number, number];
    this.bgPipeline.setGradient(initialTop, initialBottom);
  }

  createWorldDecorations(screenWidth: number) {
    const graphics = this.add.graphics().setDepth(-0.5);
    const centerX = screenWidth / 2;

    for (let layer = 0; layer < 9; layer += 1) {
      const progress = layer / 8;
      const width = screenWidth + 240 - layer * 24;
      const height = 220 - layer * 16;
      const alpha = 0.035 + progress * 0.025;
      graphics.fillStyle(0xf4fbff, alpha);
      graphics.fillEllipse(centerX, -10, width, height);
    }

    graphics.fillStyle(GAME_COLORS.endlessCeilingColor, 1);
    graphics.beginPath();
    graphics.moveTo(0, 0);
    graphics.lineTo(screenWidth, 0);
    graphics.lineTo(screenWidth, 18);
    for (let x = screenWidth; x >= 0; x -= 16) {
      const curve = 18 + Math.sin((x / screenWidth) * Math.PI) * 24;
      graphics.lineTo(x, curve);
    }
    graphics.closePath();
    graphics.fillPath();

    graphics.fillStyle(GAME_COLORS.endlessGroundDarkColor, 1);
    graphics.fillRect(0, WORLD_HEIGHT - 9, screenWidth, 9);
    graphics.fillStyle(GAME_COLORS.endlessGroundColor, 1);
    graphics.fillRect(0, WORLD_HEIGHT - 5, screenWidth, 5);

    for (let x = 0; x < screenWidth; x += 12) {
      const variation = (x * 7 + 11) % 17;
      const height = 9 + variation;
      const bladeColor =
        variation > 10 ? GAME_COLORS.endlessGroundLightColor : GAME_COLORS.endlessGroundColor;

      graphics.fillStyle(bladeColor, 1);
      graphics.fillTriangle(
        x,
        WORLD_HEIGHT - 6,
        x + 4,
        WORLD_HEIGHT - 6 - height,
        x + 9,
        WORLD_HEIGHT - 6,
      );
      if (variation % 3 === 0) {
        graphics.fillStyle(GAME_COLORS.endlessGroundLightColor, 1);
        graphics.fillTriangle(
          x + 5,
          WORLD_HEIGHT - 6,
          x + 9,
          WORLD_HEIGHT - 10 - height * 0.6,
          x + 12,
          WORLD_HEIGHT - 6,
        );
      }
    }
  }

  updateBackgroundColor(zone: number) {
    const zoneData = ZONE_CONFIG[zone];
    this.bgPipeline?.fadeToGradient(
      zoneData.colorTop as [number, number, number],
      zoneData.colorBottom as [number, number, number],
      1000,
    );
  }

  resetSession() {
    EventBus.emit(EventTypes.SCORE_RESET, this.score);
    generatePowerups(this, this.player, this.orbGroup);
  }
}
