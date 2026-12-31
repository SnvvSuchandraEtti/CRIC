import type { MatchFormat, VenueProfile } from "./cricketData";

export interface TossResult {
  recommendedCall: "Bat First" | "Bowl First";
  decisionConfidence: number;
  teamAEdge: number; // %
  reasoning: string[];
}

export function predictToss(
  teamA: string,
  teamB: string,
  venue: VenueProfile,
  format: MatchFormat
): TossResult {
  const dewBias = format === "T20" || format === "WPL" ? venue.dewFactor * 0.25 : venue.dewFactor * 0.12;
  const pitchBias = venue.pitchType === "Spin" ? -0.1 : venue.pitchType === "Batting" ? 0.08 : 0.02;
  const chasePreference = (100 - venue.batFirstWinPct) / 100 + dewBias + pitchBias;
  const bowlFirst = chasePreference >= 0.56;

  let edge = 50;
  if (venue.homeTeam === teamA || venue.country === teamA) edge += 6;
  if (venue.homeTeam === teamB || venue.country === teamB) edge -= 6;
  edge += Math.round((venue.batFirstWinPct - 50) * 0.2);
  edge = Math.max(36, Math.min(64, edge));

  const decisionConfidence = Math.min(
    84,
    Math.max(54, Math.round(50 + Math.abs(chasePreference - 0.5) * 90))
  );

  const reasoning = [
    `Pitch profile at ${venue.name} is ${venue.pitchType} (Spin ${venue.spinRating}/100 · Pace ${venue.paceRating}/100).`,
    `Demo dew factor is ${Math.round(venue.dewFactor * 100)}% — ${venue.dewFactor >= 0.55 ? "wet outfield favors chasing under lights." : "minimal dew keeps first-innings conditions fair."}`,
    `Illustrative historical split: batting first wins ${venue.batFirstWinPct}% vs chasing ${100 - venue.batFirstWinPct}%.`,
    venue.homeTeam === teamA || venue.country === teamA
      ? `${teamA} holds familiar home-condition edge at this ground.`
      : venue.homeTeam === teamB || venue.country === teamB
      ? `${teamB} holds familiar home-condition edge at this ground.`
      : "Neutral fixture — no home-ground adjustment applied.",
  ];

  return {
    recommendedCall: bowlFirst ? "Bowl First" : "Bat First",
    decisionConfidence,
    teamAEdge: edge,
    reasoning,
  };
}

export interface ScoreProjectionResult {
  currentRunRate: number;
  projectedTotal: number;
  lowRange: number;
  highRange: number;
  parForVenue: number;
}

export function projectScore(
  runs: number,
  overs: number,
  wickets: number,
  oversLimit: number,
  venue: VenueProfile
): ScoreProjectionResult {
  const safeOvers = Math.max(1, overs);
  const crr = runs / safeOvers;
  const remaining = Math.max(0, oversLimit - overs);
  const wicketsInHand = Math.max(0, 10 - wickets);
  const wicketFactor = 0.55 + (wicketsInHand / 10) * 0.58;
  const phaseBoost = overs >= oversLimit - 5 ? 1.18 : overs < 6 ? 1.04 : 1.08;
  const parForVenue = oversLimit === 50 ? venue.odiAvg : venue.t20Avg;
  const venueMult = Math.max(0.86, Math.min(1.16, parForVenue / (oversLimit === 50 ? 260 : 168)));

  const extra = remaining * crr * wicketFactor * phaseBoost * venueMult;
  const projectedTotal = Math.round(runs + extra);
  const spread = Math.max(6, Math.round(remaining * (1.2 + wickets * 0.14)));

  return {
    currentRunRate: Number(crr.toFixed(2)),
    projectedTotal,
    lowRange: Math.max(runs, projectedTotal - spread),
    highRange: projectedTotal + spread,
    parForVenue,
  };
}

export interface WinProbResult {
  chasingPct: number;
  defendingPct: number;
  requiredRR: number;
  runsNeeded: number;
  ballsLeft: number;
  pressureLabel: "Cruising" | "Balanced" | "High Pressure" | "Steep Climb";
}

export function computeWinProbability(
  target: number,
  runs: number,
  overs: number,
  wickets: number,
  oversLimit: number
): WinProbResult {
  const runsNeeded = Math.max(0, target - runs);
  const ballsLeft = Math.max(0, Math.round((oversLimit - overs) * 6));
  const oversLeft = Math.max(0.16, ballsLeft / 6);
  const requiredRR = runsNeeded === 0 ? 0 : runsNeeded / oversLeft;
  const wicketsInHand = Math.max(0, 10 - wickets);

  if (runsNeeded === 0) {
    return { chasingPct: 99, defendingPct: 1, requiredRR: 0, runsNeeded: 0, ballsLeft, pressureLabel: "Cruising" };
  }
  if (ballsLeft === 0 || wicketsInHand === 0) {
    return { chasingPct: 1, defendingPct: 99, requiredRR: 99, runsNeeded, ballsLeft, pressureLabel: "Steep Climb" };
  }

  const rrNorm = requiredRR / (oversLimit === 50 ? 6.5 : 9.6);
  const logit = 2.1 - rrNorm * 2.8 + (wicketsInHand / 10) * 1.9 + (oversLeft / oversLimit) * 0.55;
  const prob = Math.max(2, Math.min(98, Math.round((1 / (1 + Math.exp(-logit))) * 100)));

  const pressureLabel =
    prob >= 68 ? "Cruising" : prob >= 45 ? "Balanced" : prob >= 25 ? "High Pressure" : "Steep Climb";

  return {
    chasingPct: prob,
    defendingPct: 100 - prob,
    requiredRR: Number(requiredRR.toFixed(2)),
    runsNeeded,
    ballsLeft,
    pressureLabel,
  };
}
