import { describe, expect, it } from 'vitest';
import { getImpactShakeIntensity, getImpactSpeedRatio } from './impact-shake';
import {
  CAMERA_SHAKE_CONFIG,
  IMPACT_SPEED_EXPONENT,
  MAX_FALL_SPEED,
} from './game-consts';

describe('getImpactSpeedRatio', () => {
  it('uses the same cubic curve for particles and camera shake', () => {
    const halfMaxSpeed = MAX_FALL_SPEED / 2;
    expect(getImpactSpeedRatio(halfMaxSpeed, MAX_FALL_SPEED)).toBeCloseTo(
      0.5 ** IMPACT_SPEED_EXPONENT,
    );
    expect(getImpactSpeedRatio(MAX_FALL_SPEED, MAX_FALL_SPEED)).toBe(1);
  });
});

describe('getImpactShakeIntensity', () => {
  it('uses the minimum shake when the impact speed is zero', () => {
    expect(getImpactShakeIntensity(0, MAX_FALL_SPEED, CAMERA_SHAKE_CONFIG)).toBe(
      CAMERA_SHAKE_CONFIG.minIntensity,
    );
  });

  it('scales shake intensity with impact speed magnitude', () => {
    const impactSpeed = MAX_FALL_SPEED / 2;
    const positiveIntensity = getImpactShakeIntensity(
      impactSpeed,
      MAX_FALL_SPEED,
      CAMERA_SHAKE_CONFIG,
    );
    const negativeIntensity = getImpactShakeIntensity(
      -impactSpeed,
      MAX_FALL_SPEED,
      CAMERA_SHAKE_CONFIG,
    );

    expect(positiveIntensity).toBeGreaterThan(CAMERA_SHAKE_CONFIG.minIntensity);
    expect(positiveIntensity).toBeLessThan(CAMERA_SHAKE_CONFIG.maxIntensity);
    expect(negativeIntensity).toBe(positiveIntensity);
  });

  it('shakes harder for a fast impact than for a slow impact', () => {
    const slowSpeed = MAX_FALL_SPEED * CAMERA_SHAKE_CONFIG.springLandingMaxSpeedRatio;
    const fastSpeed = MAX_FALL_SPEED - slowSpeed;
    const slowImpact = getImpactShakeIntensity(slowSpeed, MAX_FALL_SPEED, CAMERA_SHAKE_CONFIG);
    const fastImpact = getImpactShakeIntensity(fastSpeed, MAX_FALL_SPEED, CAMERA_SHAKE_CONFIG);

    expect(fastImpact).toBeGreaterThan(slowImpact);
  });

  it('caps the intensity at the maximum for speeds above max fall speed', () => {
    expect(
      getImpactShakeIntensity(Number.POSITIVE_INFINITY, MAX_FALL_SPEED, CAMERA_SHAKE_CONFIG),
    ).toBe(CAMERA_SHAKE_CONFIG.maxIntensity);
  });

  it('uses minimal shake for a spring landing', () => {
    const springSpeed = MAX_FALL_SPEED * CAMERA_SHAKE_CONFIG.springLandingMaxSpeedRatio;
    expect(getImpactShakeIntensity(springSpeed, MAX_FALL_SPEED, CAMERA_SHAKE_CONFIG, true)).toBe(
      CAMERA_SHAKE_CONFIG.springLandingIntensity,
    );
  });

  it('scales a hard fall after a spring by impact speed', () => {
    const intensity = getImpactShakeIntensity(
      MAX_FALL_SPEED,
      MAX_FALL_SPEED,
      CAMERA_SHAKE_CONFIG,
      true,
    );

    expect(intensity).toBe(CAMERA_SHAKE_CONFIG.maxIntensity);
  });
});
