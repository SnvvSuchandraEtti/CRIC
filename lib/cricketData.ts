import { computeWinProbability } from "./engines";

export type MatchFormat = "T20" | "ODI" | "WPL";

export interface VenueProfile {
  id: string;
  name: string;
  city: string;
  country: string;
  capacity: string;
  pitchType: "Batting" | "Balanced" | "Spin" | "Pace";
  t20Avg: number;
  odiAvg: number;
  batFirstWinPct: number;
  dewFactor: number; // 0-1
  spinRating: number; // 0-100
  paceRating: number; // 0-100
  homeTeam: string;
}

export interface OverPoint {
  over: number;
  teamARuns: number;
  teamBRuns: number;
  teamATotal: number;
  teamBTotal: number;
  winProbA: number;
}

export interface DemoMatch {
  id: string;
  title: string;
  format: MatchFormat;
  competition: "Men's International" | "Franchise League" | "Women's Cricket";
  statusLabel: string;
  venueId: string;
  teamA: string;
  teamB: string;
  teamAScore: string;
  teamBScore: string;
  target: number;
  currentScore: number;
  currentOver: number;
  wickets: number;
  oversLimit: number;
  note: string;
  timeline: OverPoint[];
}

export const DEMO_VENUES: VenueProfile[] = [
  { id: "wankhede", name: "Wankhede Stadium", city: "Mumbai", country: "India", capacity: "33,108", pitchType: "Batting", t20Avg: 174, odiAvg: 268, batFirstWinPct: 46, dewFactor: 0.78, spinRating: 44, paceRating: 64, homeTeam: "Mumbai" },
  { id: "eden", name: "Eden Gardens", city: "Kolkata", country: "India", capacity: "68,000", pitchType: "Balanced", t20Avg: 169, odiAvg: 259, batFirstWinPct: 51, dewFactor: 0.65, spinRating: 62, paceRating: 52, homeTeam: "Kolkata" },
  { id: "chepauk", name: "M. A. Chidambaram", city: "Chennai", country: "India", capacity: "38,200", pitchType: "Spin", t20Avg: 158, odiAvg: 244, batFirstWinPct: 58, dewFactor: 0.42, spinRating: 82, paceRating: 42, homeTeam: "Chennai" },
  { id: "chinnaswamy", name: "M. Chinnaswamy", city: "Bengaluru", country: "India", capacity: "40,000", pitchType: "Batting", t20Avg: 186, odiAvg: 282, batFirstWinPct: 41, dewFactor: 0.68, spinRating: 38, paceRating: 58, homeTeam: "Bengaluru" },
  { id: "mcg", name: "Melbourne Cricket Ground", city: "Melbourne", country: "Australia", capacity: "100,024", pitchType: "Pace", t20Avg: 156, odiAvg: 252, batFirstWinPct: 50, dewFactor: 0.25, spinRating: 40, paceRating: 78, homeTeam: "Australia" },
  { id: "lords", name: "Lord's Cricket Ground", city: "London", country: "England", capacity: "31,100", pitchType: "Pace", t20Avg: 161, odiAvg: 255, batFirstWinPct: 54, dewFactor: 0.22, spinRating: 42, paceRating: 76, homeTeam: "England" },
  { id: "uppal", name: "Rajiv Gandhi Intl.", city: "Hyderabad", country: "India", capacity: "55,000", pitchType: "Batting", t20Avg: 179, odiAvg: 274, batFirstWinPct: 47, dewFactor: 0.62, spinRating: 54, paceRating: 56, homeTeam: "Hyderabad" },
  { id: "ahmedabad", name: "Narendra Modi Stadium", city: "Ahmedabad", country: "India", capacity: "132,000", pitchType: "Balanced", t20Avg: 171, odiAvg: 263, batFirstWinPct: 52, dewFactor: 0.58, spinRating: 58, paceRating: 60, homeTeam: "Gujarat" },
  { id: "newlands", name: "Newlands", city: "Cape Town", country: "South Africa", capacity: "25,000", pitchType: "Pace", t20Avg: 162, odiAvg: 254, batFirstWinPct: 49, dewFactor: 0.30, spinRating: 45, paceRating: 74, homeTeam: "South Africa" },
  { id: "dubai", name: "Dubai Intl. Stadium", city: "Dubai", country: "UAE", capacity: "25,000", pitchType: "Balanced", t20Avg: 157, odiAvg: 242, batFirstWinPct: 44, dewFactor: 0.72, spinRating: 64, paceRating: 54, homeTeam: "UAE" },
  { id: "galle", name: "Galle Intl. Stadium", city: "Galle", country: "Sri Lanka", capacity: "35,000", pitchType: "Spin", t20Avg: 149, odiAvg: 236, batFirstWinPct: 57, dewFactor: 0.38, spinRating: 86, paceRating: 38, homeTeam: "Sri Lanka" },
  { id: "trentbridge", name: "Trent Bridge", city: "Nottingham", country: "England", capacity: "17,500", pitchType: "Batting", t20Avg: 178, odiAvg: 288, batFirstWinPct: 48, dewFactor: 0.28, spinRating: 36, paceRating: 68, homeTeam: "England" },
];

export const TEAMS = [
  "India",
  "Australia",
  "England",
  "South Africa",
  "New Zealand",
  "West Indies",
  "India Women",
  "Australia Women",
  "Mumbai",
  "Bengaluru",
  "Chennai",
  "Hyderabad",
];

function buildTimeline(
  aRates: number[],
  bRates: number[],
  wicketsAtOver: number[],
  target: number,
  oversLimit: number
): OverPoint[] {
  let aTotal = 0;
  let bTotal = 0;
  return aRates.map((ar, idx) => {
    const over = idx + 1;
    const br = bRates[idx] ?? 0;
    aTotal += ar;
    bTotal += br;
    const w = wicketsAtOver[idx] ?? 0;
    const prob = computeWinProbability(target, bTotal, over, w, oversLimit);
    return {
      over,
      teamARuns: ar,
      teamBRuns: br,
      teamATotal: aTotal,
      teamBTotal: bTotal,
      winProbA: prob.defendingPct,
    };
  });
}

export const DEMO_MATCHES: DemoMatch[] = [
  {
    id: "ind-aus-t20",
    title: "India vs Australia — T20 Showcase (Demo)",
    format: "T20",
    competition: "Men's International",
    statusLabel: "DEMO CHASE · 16.0 OV",
    venueId: "wankhede",
    teamA: "India",
    teamB: "Australia",
    teamAScore: "184/6 (20.0)",
    teamBScore: "146/4 (16.0)",
    target: 185,
    currentScore: 146,
    currentOver: 16,
    wickets: 4,
    oversLimit: 20,
    note: "Australia needs 39 runs from 24 balls with 6 wickets in hand. Evening dew favors chasing.",
    // aRates sums to 142 through 16 overs (finishing 184 in 20); bRates sums to exact 146
    timeline: buildTimeline(
      [8, 6, 12, 9, 10, 7, 8, 6, 9, 11, 7, 8, 10, 9, 12, 10],
      [7, 9, 11, 8, 9, 10, 6, 8, 12, 9, 7, 10, 9, 11, 8, 12],
      [0, 0, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4],
      185,
      20
    ),
  },
  {
    id: "hyd-che-t20",
    title: "Hyderabad vs Chennai — Franchise Demo",
    format: "T20",
    competition: "Franchise League",
    statusLabel: "DEMO CHASE · 14.0 OV",
    venueId: "chepauk",
    teamA: "Chennai",
    teamB: "Hyderabad",
    teamAScore: "164/7 (20.0)",
    teamBScore: "102/5 (14.0)",
    target: 165,
    currentScore: 102,
    currentOver: 14,
    wickets: 5,
    oversLimit: 20,
    note: "Chepauk grip slows scoring through the middle overs; required rate climbing above 10.5.",
    // bRates sums to exact 102
    timeline: buildTimeline(
      [6, 8, 7, 10, 9, 8, 6, 5, 7, 9, 8, 6, 9, 10],
      [9, 7, 10, 8, 6, 7, 5, 4, 8, 6, 7, 8, 9, 8],
      [0, 1, 1, 1, 2, 2, 3, 3, 4, 4, 4, 5, 5, 5],
      165,
      20
    ),
  },
  {
    id: "indw-ausw-wpl",
    title: "India Women vs Australia Women (Demo)",
    format: "WPL",
    competition: "Women's Cricket",
    statusLabel: "DEMO CHASE · 15.0 OV",
    venueId: "chinnaswamy",
    teamA: "Australia Women",
    teamB: "India Women",
    teamAScore: "172/5 (20.0)",
    teamBScore: "131/3 (15.0)",
    target: 173,
    currentScore: 131,
    currentOver: 15,
    wickets: 3,
    oversLimit: 20,
    note: "India Women pace the chase with 7 wickets intact on a flat Chinnaswamy deck.",
    // bRates sums to exact 131
    timeline: buildTimeline(
      [7, 8, 9, 11, 8, 10, 6, 7, 9, 8, 9, 11, 8, 10, 9],
      [8, 6, 10, 9, 11, 9, 8, 7, 9, 10, 8, 9, 10, 9, 8],
      [0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 3],
      173,
      20
    ),
  },
];
