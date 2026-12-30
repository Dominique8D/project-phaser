import { GAME_COLORS } from '../../theme/game-colors';
import type { Player } from './player';
import { getImpactSpeedRatio } from '../utils/impact-shake';
import { FALL_WIND_CONFIG, getFallWindStrength } from '../utils/fall-wind';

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
    debrisColors: [GAME_COLORS.endlessGroundLightColor, GAME_COLORS.endlessGroundDebrisBrownColor],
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
  private readonly fallWindGraphics: Phaser.GameObjects.Graphics;
  private readonly windStreakRandomness: number[];
  private fallWindOffset = 0;

  constructor(private readonly scene: Phaser.Scene) {
    this.createParticleTextures();
    this.fallWindGraphics = this.scene.add.graphics().setDepth(-0.25);
    this.windStreakRandomness = Array.from(
      {
        length:
          FALL_WIND_CONFIG.sideStreakOffsets.length + FALL_WIND_CONFIG.aboveStreakOffsets.length,
      },
      () => Math.random(),
    );
  }

  updateFallWind(player: Player, delta: number) {
    this.fallWindGraphics.clear();

    const { speedRatio, plummetStrength } = getFallWindStrength(
      player.isFalling,
      player.bodyRef.velocity.y,
      player.maxFallSpeed,
    );
    if (speedRatio === 0) return;

    this.fallWindOffset =
      (this.fallWindOffset +
        delta *
          (FALL_WIND_CONFIG.animationBaseRate + speedRatio * FALL_WIND_CONFIG.animationSpeedRate)) %
      FALL_WIND_CONFIG.maximumSpeedRatio;

    const streakLength =
      player.displayHeight *
      (FALL_WIND_CONFIG.streakBaseLengthRatio +
        speedRatio * FALL_WIND_CONFIG.streakSpeedLengthScale +
        plummetStrength * FALL_WIND_CONFIG.plummetStreakLengthBonus);

    for (let index = 0; index < FALL_WIND_CONFIG.sideStreakOffsets.length; index += 1) {
      const phase =
        (this.fallWindOffset + index / FALL_WIND_CONFIG.sideStreakOffsets.length) %
        FALL_WIND_CONFIG.maximumSpeedRatio;
      const x = player.x + FALL_WIND_CONFIG.sideStreakOffsets[index] * player.displayWidth;
      const centerY =
        player.y +
        (phase - FALL_WIND_CONFIG.centeredPhaseOffset) *
          player.displayHeight *
          FALL_WIND_CONFIG.verticalTravelRatio;
      const halfStreakLength = streakLength * FALL_WIND_CONFIG.halfLengthScale;
      this.drawFallWindStreak(
        player.displayWidth,
        x,
        centerY - halfStreakLength,
        centerY + halfStreakLength,
        phase,
        speedRatio,
        plummetStrength,
        this.windStreakRandomness[index],
        FALL_WIND_CONFIG.sideSquiggleAmplitudeScale,
      );
    }

    for (let index = 0; index < FALL_WIND_CONFIG.aboveStreakOffsets.length; index += 1) {
      const phase =
        (this.fallWindOffset + index / FALL_WIND_CONFIG.aboveStreakOffsets.length) %
        FALL_WIND_CONFIG.maximumSpeedRatio;
      const x = player.x + FALL_WIND_CONFIG.aboveStreakOffsets[index] * player.displayWidth;
      const headGap =
        FALL_WIND_CONFIG.aboveHeadGapRatio + phase * FALL_WIND_CONFIG.aboveVerticalTravelRatio;
      const endY =
        player.y - player.displayHeight * (FALL_WIND_CONFIG.playerHalfHeightRatio + headGap);

      this.drawFallWindStreak(
        player.displayWidth,
        x,
        endY - streakLength * FALL_WIND_CONFIG.aboveStreakLengthScale,
        endY,
        phase,
        speedRatio,
        plummetStrength,
        this.windStreakRandomness[FALL_WIND_CONFIG.sideStreakOffsets.length + index],
        FALL_WIND_CONFIG.aboveSquiggleAmplitudeScale,
      );
    }
  }

  private drawFallWindStreak(
    playerWidth: number,
    x: number,
    startY: number,
    endY: number,
    phase: number,
    speedRatio: number,
    plummetStrength: number,
    randomness: number,
    squiggleAmplitudeScale: number,
  ) {
    const alpha =
      (FALL_WIND_CONFIG.alphaBase +
        speedRatio * FALL_WIND_CONFIG.alphaSpeedScale +
        plummetStrength * FALL_WIND_CONFIG.plummetAlphaBonus) *
      (FALL_WIND_CONFIG.phaseAlphaMinimum + phase * FALL_WIND_CONFIG.phaseAlphaRange);

    this.fallWindGraphics.lineStyle(
      FALL_WIND_CONFIG.lineBaseWidth +
        speedRatio * FALL_WIND_CONFIG.lineSpeedWidthScale +
        plummetStrength * FALL_WIND_CONFIG.plummetLineWidthBonus,
      GAME_COLORS.endlessWindColor,
      alpha,
    );
    this.fallWindGraphics.beginPath();
    this.fallWindGraphics.moveTo(x, startY);

    const wiggleAmplitude =
      playerWidth *
      (FALL_WIND_CONFIG.squiggleBaseAmplitudeWidthRatio +
        randomness * FALL_WIND_CONFIG.squiggleRandomAmplitudeWidthRatio) *
      squiggleAmplitudeScale;
    const wiggleFrequency =
      FALL_WIND_CONFIG.squiggleBaseFrequency +
      randomness * FALL_WIND_CONFIG.squiggleRandomFrequencyRange;

    for (let segment = 1; segment <= FALL_WIND_CONFIG.squiggleSegmentCount; segment += 1) {
      const progress = segment / FALL_WIND_CONFIG.squiggleSegmentCount;
      const squiggleX =
        x + Math.sin((progress * wiggleFrequency + phase) * Math.PI * 2) * wiggleAmplitude;
      const y = startY + (endY - startY) * progress;
      this.fallWindGraphics.lineTo(squiggleX, y);
    }

    this.fallWindGraphics.strokePath();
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
      graphics.fillStyle(GAME_COLORS.endlessCeilingHighlightColor, IMPACT_EFFECT.dust.textureAlpha);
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
      IMPACT_EFFECT.minimumVisualScale + (1 - IMPACT_EFFECT.minimumVisualScale) * impactStrength;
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
