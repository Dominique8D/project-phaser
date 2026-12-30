import Phaser from 'phaser';
import { EventTypes } from '../EventTypes';
import { EventBus } from '../EventBus';
import { getSfxVolume } from '../../state/audio-state';

type SoundConfig = {
  key: string;
  repeatOnce?: boolean;
};

export class SoundManager {
  private scene: Phaser.Scene;
  private soundMap: Record<string, SoundConfig>;
  private plummetSound?: Phaser.Sound.BaseSound;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;

    this.soundMap = {
      [EventTypes.SELECT_MENU_ITEM]: { key: 'select' },
      [EventTypes.PLAYER_LANDED]: { key: 'landing' },
      [EventTypes.PLAYER_JUMP]: { key: 'jump' },
      [EventTypes.SCORE_NO_CHANGE]: { key: 'item' },
      [EventTypes.SCORE_INCREASE]: { key: 'item-2' },
      [EventTypes.SCORE_DECREASE]: { key: 'hit' },
      [EventTypes.ENEMY_SPAWN]: { key: 'enemy', repeatOnce: true },
      [EventTypes.ENEMY_ENTER]: { key: 'enemy-2' },
    };

    this.registerListeners();
    this.registerCleanup();
  }

  private registerListeners(): void {
    for (const eventType of Object.keys(this.soundMap)) {
      EventBus.on(eventType, () => this.playSound(eventType));
    }
    EventBus.on(EventTypes.PLAYER_PLUMMET, this.startPlummetSound, this);
    EventBus.on(EventTypes.PLAYER_PLUMMET_END, this.stopPlummetSound, this);
  }

  private registerCleanup(): void {
    this.scene.events.once('shutdown', () => {
      for (const eventType of Object.keys(this.soundMap)) {
        EventBus.off(eventType);
      }
      EventBus.off(EventTypes.PLAYER_PLUMMET, this.startPlummetSound, this);
      EventBus.off(EventTypes.PLAYER_PLUMMET_END, this.stopPlummetSound, this);
      this.stopPlummetSound();
    });
  }

  private startPlummetSound(): void {
    if (this.plummetSound) return;

    this.plummetSound = this.scene.sound.add('wind');
    this.plummetSound.play({ volume: getSfxVolume(), loop: true });
  }

  private stopPlummetSound(): void {
    this.plummetSound?.stop();
    this.plummetSound?.destroy();
    this.plummetSound = undefined;
  }

  private playSound(eventType: string): void {
    const config = this.soundMap[eventType];
    if (!config) return;

    const sound = this.scene.sound.add(config.key);
    sound.play({ volume: getSfxVolume() });

    if (config.repeatOnce) {
      sound.once('complete', () => {
        sound.play({ volume: getSfxVolume() });
      });
    }
  }
}
