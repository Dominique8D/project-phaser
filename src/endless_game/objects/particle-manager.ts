import { GAME_COLORS } from '../../theme/game-colors';
import type { Player } from './player';
import { getImpactSpeedRatio } from '../utils/impact-shake';

const IMPACT_EFFECT = {
  minimumVisualScale: 0.4,
  minimumDebrisSpeedScale: 0.8,
  sizeMultiplier: { min: 1.5, max: 2.5 },
  particle: {
    texture: 'endless-impact-particle',
    size: 10,
    minimumCount: 4,
    count: 12,
    lifespan: 800,
    gravityY: 260,
    speed: { min: 120, max: 260 },
    scale: { start: 1.2, end: 0 },
  },
  dust: {
    texture: 'endless-impact-dust',
    textureSize: { width: 64, height: 40 },
    textureAlpha: 0.6,
    cloudPuffs: [
      { x: 16, y: 25, width: 32, height: 24 },
      { x: 32, y: 17, width: 38, height: 28 },
      { x: 49, y: 25, width: 30, height: 22 },
    ],
    count: 8,
    lifespan: 1200,
    gravityY: 20,
    speed: { min: 30, max: 75 },
    scale: { start: 0.8, end: 1.9 },
    alpha: { start: 0.95, end: 0.35 },
  },
  ground: {
    particleAngle: { min: 220, max: 320 },
    dustAngle: { min: 235, max: 305 },
    debrisColors: [
      GAME_COLORS.endlessGroundLightColor,
      GAME_COLORS.endlessGroundDebrisBrownColor,
    ],
    dustColors: [
      GAME_COLORS.endlessGroundDustDarkGrayColor,
      GAME_COLORS.endlessGroundDustBrownColor,
    ],
    yDirection: 1,
  },
  ceiling: {
    particleAngle: { min: 20, max: 160 },
    dustAngle: { min: 55, max: 125 },
    debrisColors: [
      GAME_COLORS.endlessCeilingHighlightColor,
      GAME_COLORS.endlessCeilingDebrisLightGrayColor,
    ],
    dustColors: [GAME_COLORS.endlessCeilingDustGrayColor],
    yDirection: -1,
  },
};

export class ParticleManager {
  constructor(private readonly scene: Phaser.Scene) {
    this.createParticleTextures();
  }

  emitGroundImpact(player: Player, impactSpeed: number, maxImpactSpeed: number) {
    this.emitImpact(player, IMPACT_EFFECT.ground, impactSpeed, maxImpactSpeed);
  }

  emitCeilingImpact(player: Player, impactSpeed: number, maxImpactSpeed: number) {
    this.emitImpact(player, IMPACT_EFFECT.ceiling, impactSpeed, maxImpactSpeed);
  }

  private createParticleTextures() {
    const particleSize = IMPACT_EFFECT.particle.size;
    this.createTexture(IMPACT_EFFECT.particle.texture, particleSize, particleSize, (graphics) => {
      graphics.fillStyle(GAME_COLORS.endlessCeilingHighlightColor, 1);
      graphics.fillCircle(particleSize / 2, particleSize / 2, particleSize / 2);
    });

    const { width, height } = IMPACT_EFFECT.dust.textureSize;
    this.createTexture(IMPACT_EFFECT.dust.texture, width, height, (graphics) => {
      graphics.fillStyle(
        GAME_COLORS.endlessCeilingHighlightColor,
        IMPACT_EFFECT.dust.textureAlpha,
      );
      IMPACT_EFFECT.dust.cloudPuffs.forEach(({ x, y, width: puffWidth, height: puffHeight }) => {
        graphics.fillEllipse(x, y, puffWidth, puffHeight);
      });
    });
  }

  private createTexture(
    key: string,
    width: number,
    height: number,
    draw: (graphics: Phaser.GameObjects.Graphics) => void,
  ) {
    if (this.scene.textures.exists(key)) return;

    const graphics = this.scene.add.graphics();
    draw(graphics);
    graphics.generateTexture(key, width, height);
    graphics.destroy();
  }

  private emitImpact(
    player: Player,
    surface: typeof IMPACT_EFFECT.ground,
    impactSpeed: number,
    maxImpactSpeed: number,
  ) {
    const impactStrength = getImpactSpeedRatio(impactSpeed, maxImpactSpeed);
    if (impactStrength === 0) return;

    const visualScale =
      IMPACT_EFFECT.minimumVisualScale +
      (1 - IMPACT_EFFECT.minimumVisualScale) * impactStrength;
    const debrisSpeedScale =
      IMPACT_EFFECT.minimumDebrisSpeedScale +
      (1 - IMPACT_EFFECT.minimumDebrisSpeedScale) * impactStrength;
    const sizeMultiplier =
      IMPACT_EFFECT.sizeMultiplier.min +
      (IMPACT_EFFECT.sizeMultiplier.max - IMPACT_EFFECT.sizeMultiplier.min) * impactStrength;
    const impactY = player.y + (player.displayHeight / 2) * surface.yDirection;
    const dust = this.scene.add.particles(player.x, impactY, IMPACT_EFFECT.dust.texture, {
      angle: surface.dustAngle,
      alpha: {
        start: IMPACT_EFFECT.dust.alpha.start * visualScale,
        end: IMPACT_EFFECT.dust.alpha.end * visualScale,
      },
      emitting: false,
      gravityY: IMPACT_EFFECT.dust.gravityY,
      lifespan: IMPACT_EFFECT.dust.lifespan,
      scale: {
        start: IMPACT_EFFECT.dust.scale.start * sizeMultiplier,
        end: IMPACT_EFFECT.dust.scale.end * sizeMultiplier,
      },
      speed: {
        min: IMPACT_EFFECT.dust.speed.min * visualScale,
        max: IMPACT_EFFECT.dust.speed.max * visualScale,
      },
      tint: surface.dustColors,
    });
    const debris = this.scene.add.particles(player.x, impactY, IMPACT_EFFECT.particle.texture, {
      angle: surface.particleAngle,
      emitting: false,
      gravityY: IMPACT_EFFECT.particle.gravityY,
      lifespan: IMPACT_EFFECT.particle.lifespan,
      scale: {
        start: IMPACT_EFFECT.particle.scale.start * sizeMultiplier,
        end: IMPACT_EFFECT.particle.scale.end * sizeMultiplier,
      },
      speed: {
        min: IMPACT_EFFECT.particle.speed.min * debrisSpeedScale,
        max: IMPACT_EFFECT.particle.speed.max * debrisSpeedScale,
      },
      tint: surface.debrisColors,
    });

    dust.explode(Math.ceil(IMPACT_EFFECT.dust.count * impactStrength));
    const debrisCount =
      IMPACT_EFFECT.particle.minimumCount +
      Math.round(
        (IMPACT_EFFECT.particle.count - IMPACT_EFFECT.particle.minimumCount) * impactStrength,
      );
    debris.explode(debrisCount);
    this.scene.time.delayedCall(IMPACT_EFFECT.dust.lifespan, () => {
      debris.destroy();
      dust.destroy();
    });
  }
}
