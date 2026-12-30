export const FALL_WIND_CONFIG = {
  maximumSpeedRatio: 1,
  plummetSpeedRatio: 0.7,
  animationBaseRate: 0.00018,
  animationSpeedRate: 0.00075,
  sideStreakOffsets: [-0.65, -0.9, -1.15, 0.65, 0.9, 1.15],
  verticalTravelRatio: 0.6,
  centeredPhaseOffset: 0.5,
  halfLengthScale: 0.5,
  aboveStreakOffsets: [-0.75, -0.45, -0.15, 0.15, 0.45, 0.75],
  playerHalfHeightRatio: 0.5,
  aboveHeadGapRatio: 0.03,
  aboveVerticalTravelRatio: 0.12,
  aboveStreakLengthScale: 1.5,
  squiggleSegmentCount: 8,
  squiggleBaseAmplitudeWidthRatio: 0.035,
  squiggleRandomAmplitudeWidthRatio: 0.085,
  squiggleBaseFrequency: 1.5,
  squiggleRandomFrequencyRange: 1.5,
  sideSquiggleAmplitudeScale: 1,
  aboveSquiggleAmplitudeScale: 0.3,
  streakBaseLengthRatio: 0.25,
  streakSpeedLengthScale: 0.25,
  plummetStreakLengthBonus: 0.2,
  lineBaseWidth: 1.5,
  lineSpeedWidthScale: 1.5,
  plummetLineWidthBonus: 0.75,
  alphaBase: 0.18,
  alphaSpeedScale: 0.58,
  plummetAlphaBonus: 0.2,
  phaseAlphaMinimum: 0.65,
  phaseAlphaRange: 0.35,
} as const;

export type FallWindStrength = {
  speedRatio: number;
  plummetStrength: number;
};

export function getFallWindStrength(
  isFalling: boolean,
  verticalSpeed: number,
  maxFallSpeed: number,
): FallWindStrength {
  if (!isFalling || maxFallSpeed <= 0) {
    return { speedRatio: 0, plummetStrength: 0 };
  }

  const speedRatio = Math.min(
    Math.abs(verticalSpeed) / maxFallSpeed,
    FALL_WIND_CONFIG.maximumSpeedRatio,
  );
  const plummetSpeedRange = FALL_WIND_CONFIG.maximumSpeedRatio - FALL_WIND_CONFIG.plummetSpeedRatio;
  const plummetStrength = Math.max(
    0,
    Math.min(
      (speedRatio - FALL_WIND_CONFIG.plummetSpeedRatio) / plummetSpeedRange,
      FALL_WIND_CONFIG.maximumSpeedRatio,
    ),
  );

  return { speedRatio, plummetStrength };
}
