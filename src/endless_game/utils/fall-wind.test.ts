import { describe, expect, it } from 'vitest';
import { FALL_WIND_CONFIG, getFallWindStrength } from './fall-wind';

const MAX_FALL_SPEED = 3000;

describe('getFallWindStrength', () => {
  it('disables the wind effect when the player is not falling', () => {
    expect(getFallWindStrength(false, MAX_FALL_SPEED, MAX_FALL_SPEED)).toEqual({
      speedRatio: 0,
      plummetStrength: 0,
    });
  });

  it('keeps regular falls below the plummet threshold', () => {
    const speed = FALL_WIND_CONFIG.plummetSpeedRatio * MAX_FALL_SPEED;

    expect(getFallWindStrength(true, speed, MAX_FALL_SPEED)).toEqual({
      speedRatio: FALL_WIND_CONFIG.plummetSpeedRatio,
      plummetStrength: 0,
    });
  });

  it('ramps plummet strength up to maximum fall speed', () => {
    const startSpeed = FALL_WIND_CONFIG.plummetSpeedRatio * MAX_FALL_SPEED;
    const halfwaySpeed =
      ((FALL_WIND_CONFIG.plummetSpeedRatio + FALL_WIND_CONFIG.maximumSpeedRatio) * MAX_FALL_SPEED) /
      2;

    expect(getFallWindStrength(true, startSpeed, MAX_FALL_SPEED).plummetStrength).toBe(0);
    expect(getFallWindStrength(true, halfwaySpeed, MAX_FALL_SPEED).plummetStrength).toBeCloseTo(
      0.5,
    );
    expect(getFallWindStrength(true, MAX_FALL_SPEED, MAX_FALL_SPEED).plummetStrength).toBe(1);
  });
});
