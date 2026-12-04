// VELA DRIFT — staged scenes for screenshots. One job: build the exact
// mid-game states the screenshots show. Every scene is a real state the game
// can reach by playing: the log lines match the actions that produced them,
// the numbers add up, and nothing on screen is faked.

import { createInitialState, logLine } from './state.js';

function base() {
  const s = createInitialState();
  s.log = [];
  return s;
}

// Cover: mid-burn to HALCYON DEEP, thrust visible, the margin on screen,
// relay window and flare both counting, a log full of finds.
export function sceneCover() {
  const s = base();
  s.sitesVisited = ['homestead', 'kethra', 'choir', 'sable'];
  s.sitesScanned = ['kethra', 'choir', 'sable'];
  s.relicsFound = ['bell'];
  s.data = 230; // scans 120+150+140 = 410, beamed 180
  s.banked = 180;
  s.samples = 9; // 3+4+2
  s.deltaV = 7.49; // 9.40 − burns 0.74+0.37+0.37+0.43
  s.power = 78;
  s.elapsed = 253;
  s.relayWindow = 347; // 05:47
  s.flareIn = 252; // 04:12
  s.atSiteId = 'sable';
  s.shipAu = 2.79;
  s.selectedSiteId = 'halcyon';
  s.flight = { fromAu: 2.4, toAu: 3.1, toSiteId: 'halcyon', progress: 0.55, cost: 0.43, duration: 2.0 };
  s.log = [
    'BURN 0.43 Δv → HALCYON DEEP. The eye of the storm pays for the burn.',
    'SCAN SABLE MOON: +140 DATA, +2 SAMPLES. RELIC RECOVERED — THE QUIET BELL.',
    'SCAN THE CHOIR BELT: +150 DATA, +4 SAMPLES. The rocks sing on the radio.',
    'BEAM: banked 180 DATA. Total banked 180.',
    'SCAN KETHRA-3: +120 DATA, +3 SAMPLES. Rust dunes, first footfall.',
    'WAYFARER clears HOMESTEAD GATE. Δv 9.40. The Reach is open.',
  ];
  return s;
}

// Scan: arrived at THE CHOIR BELT, the scan just answered with a named
// anomaly — WHISPER SIGNAL — and its priced choice is on the card.
export function sceneScan() {
  const s = base();
  s.sitesVisited = ['homestead', 'kethra', 'choir'];
  s.sitesScanned = ['kethra', 'choir'];
  s.relicsFound = [];
  s.data = 90; // scans 120+150 = 270, beamed 180
  s.banked = 180;
  s.samples = 7; // 3+4
  s.deltaV = 8.29; // 9.40 − burns 0.74+0.37
  s.power = 82;
  s.elapsed = 188;
  s.relayWindow = 412; // 06:52
  s.flareIn = 300; // 05:00
  s.atSiteId = 'choir';
  s.shipAu = 1.8;
  s.selectedSiteId = 'choir';
  s.anomaly = { anomalyId: 'whisper', siteId: 'choir' };
  s.log = [
    'SCAN THE CHOIR BELT: +150 DATA, +4 SAMPLES. Something answers the scan…',
    'BEAM: banked 180 DATA. Total banked 180.',
    'SCAN KETHRA-3: +120 DATA, +3 SAMPLES. Rust dunes, first footfall.',
    'ARRIVED THE CHOIR BELT (1.8 AU). Scan ready — the rocks sing.',
    'WAYFARER clears HOMESTEAD GATE. Δv 9.40. The Reach is open.',
  ];
  return s;
}

// Chart: the route planner open over the full map — all twelve sites with
// their distance, burn cost and yield, and the almanac totals underneath.
export function sceneChart() {
  const s = base();
  s.sitesVisited = ['homestead', 'kethra', 'choir', 'sable', 'halcyon'];
  s.sitesScanned = ['kethra', 'choir', 'sable', 'halcyon'];
  s.relicsFound = ['bell'];
  s.data = 230; // scans 120+150+140+180 = 590, beamed 360
  s.banked = 360;
  s.samples = 14; // 3+4+2+5
  s.deltaV = 7.49; // 9.40 − burns 0.74+0.37+0.37+0.43
  s.power = 71;
  s.elapsed = 320;
  s.relayWindow = 160; // 02:40 — beam soon or fly home
  s.flareIn = 0;
  s.flareHit = true;
  s.atSiteId = 'halcyon';
  s.shipAu = 3.1;
  s.selectedSiteId = 'farlight';
  s.showChart = true;
  s.log = [
    'SOLAR FLARE — shield held. Array warm, tape intact.',
    'SCAN HALCYON DEEP: +180 DATA, +5 SAMPLES. Scooped the calm eye.',
    'SCAN SABLE MOON: +140 DATA, +2 SAMPLES. RELIC RECOVERED — THE QUIET BELL.',
    'NAV RENN: "Further out, the map pays better." Far Light is 8.8 AU.',
    'WAYFARER clears HOMESTEAD GATE. Δv 9.40. The Reach is open.',
  ];
  return s;
}

// Hulk: docked at THE SILENT HULK, the derelict dreadnought — BOARD it for
// its relic or STRIP it from range. Relay window nearly shut: decide fast.
export function sceneHulk() {
  const s = base();
  s.sitesVisited = ['homestead', 'kethra', 'choir', 'sable', 'halcyon', 'ember', 'tarnished', 'frosthold', 'glass', 'albatross', 'hulk'];
  s.sitesScanned = ['kethra', 'choir', 'sable', 'halcyon', 'ember', 'tarnished', 'frosthold', 'glass', 'albatross'];
  s.relicsFound = ['bell', 'chart', 'crown', 'compass', 'log'];
  s.data = 810; // scans total 1,710, beamed 900
  s.banked = 900;
  s.samples = 36; // 3+4+2+5+3+4+4+5+6
  s.deltaV = 4.7; // 9.40 − ten burns 4.70; home needs 4.71 — one jettison from home
  s.power = 64;
  s.elapsed = 610;
  s.relayWindow = 96; // 01:36
  s.flareIn = 0;
  s.flareHit = true;
  s.atSiteId = 'hulk';
  s.shipAu = 7.6;
  s.selectedSiteId = 'hulk';
  s.log = [
    'ARRIVED THE SILENT HULK (7.6 AU). A dreadnought that never fired a shot.',
    'CDR VOSS: "Board it, or strip it from range. Either way, it costs."',
    'SCAN WRECK OF THE ALBATROSS: +260 DATA, +6 SAMPLES. RELIC — ALBATROSS LOG.',
    'SCAN THE GLASS SEA: +240 DATA, +5 SAMPLES. RELIC — THE HOLLOW COMPASS.',
    'BEAM: banked 900 DATA. Total banked 900.',
    'WAYFARER clears HOMESTEAD GATE. Δv 9.40. The Reach is open.',
  ];
  return s;
}

export function stageScene(name) {
  switch (name) {
    case 'cover': return sceneCover();
    case 'scan': return sceneScan();
    case 'chart': return sceneChart();
    case 'hulk': return sceneHulk();
    default: return createInitialState();
  }
}

export { logLine };
