import { IMPACT_SPEED_EXPONENT } from './game-consts';

export type ImpactShakeConfig = {
  minIntensity: number;
  maxIntensity: number;
  springLandingIntensity: number;
  springLandingMaxSpeedRatio: number;
  intensityExponent: number;
};

export function getImpactSpeedRatio(
  impactSpeed: number,
  maxFallSpeed: number,
  exponent: number = IMPACT_SPEED_EXPONENT,
): number {
  const speedRatio = Math.min(Math.abs(impactSpeed) / maxFallSpeed, 1);
  return speedRatio ** exponent;
}

export function getImpactShakeIntensity(
  impactSpeed: number,
  maxFallSpeed: number,
  config: ImpactShakeConfig,
  isSpringLanding: boolean = false,
): number {
  const speedRatio = Math.min(Math.abs(impactSpeed) / maxFallSpeed, 1);
  if (isSpringLanding && speedRatio <= config.springLandingMaxSpeedRatio) {
    return config.springLandingIntensity;
  }

  const impactStrength = getImpactSpeedRatio(
    impactSpeed,
    maxFallSpeed,
    config.intensityExponent,
  );
  return config.minIntensity + (config.maxIntensity - config.minIntensity) * impactStrength;
}
