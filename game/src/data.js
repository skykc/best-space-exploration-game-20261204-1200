// VELA DRIFT — content data: the system, its sites, anomalies, relics and crew.
// One job: name everything the game shows. No logic lives here, only the
// fiction the other files play with.

export const GAME_TITLE = 'VELA DRIFT';
export const GAME_SUBTITLE = 'Chart the Vela Reach — one delta-v budget home';
export const SHIP_NAME = 'ISV WAYFARER';
export const STAR_NAME = 'VELA PRIME';
export const HOME_ID = 'homestead';

// The one number the whole game turns on: delta-v. The ship leaves home with
// DELTA_V_START km/s and every burn spends it. Going home always costs
// delta-v too, so the margin (left minus home) is the decision in every shot.
export const DELTA_V_START = 9.4;
export const DELTA_V_PER_AU = 0.62;
export const DELTA_V_MIN_BURN = 0.18;
export const SCAN_POWER_COST = 6;
export const BEAM_MIN_DATA = 10;
export const WIN_BANKED_DATA = 1200;
export const RELAY_WINDOW_SECONDS = 8 * 60;
export const FLARE_AT_SECONDS = 3 * 60 + 48;
export const JETTISON_SAMPLES = 5;
export const JETTISON_DELTA_V = 1.0;

// A site is worth reaching when it pays back more than the burn that got you
// there. cost is the delta-v from home in a straight line; the flight code
// charges by the leg you actually fly.
export const SITES = [
  { id: 'homestead', name: 'HOMESTEAD GATE', kind: 'home station', au: 0.0, color: '#ffd27a', size: 15, yieldSamples: 0, yieldData: 0, relic: null, note: 'Home. Docking banks every unbanked DATA.' },
  { id: 'kethra', name: 'KETHRA-3', kind: 'rocky world', au: 1.2, color: '#e07840', size: 13, yieldSamples: 3, yieldData: 120, relic: null, note: 'Rust dunes. First footfall pays for the burn.' },
  { id: 'choir', name: 'THE CHOIR BELT', kind: 'asteroid field', au: 1.8, color: '#c9a86a', size: 11, yieldSamples: 4, yieldData: 150, relic: null, note: 'The rocks sing on the radio. Scan twice.' },
  { id: 'sable', name: 'SABLE MOON', kind: 'dark moon', au: 2.4, color: '#9aa7bd', size: 10, yieldSamples: 2, yieldData: 140, relic: 'THE QUIET BELL', note: 'A bell that rings once a century. It rang yesterday.' },
  { id: 'halcyon', name: 'HALCYON DEEP', kind: 'gas giant', au: 3.1, color: '#e8b64c', size: 20, yieldSamples: 5, yieldData: 180, relic: null, note: 'Storm bands hide a calm eye. Scoop the eye.' },
  { id: 'ember', name: 'EMBER VEIL', kind: 'nebula', au: 3.9, color: '#d95f8e', size: 16, yieldSamples: 3, yieldData: 210, relic: 'VELA CROWN FRAGMENT', note: 'Pink dust, old light. Something glints inside.' },
  { id: 'tarnished', name: 'TARNISHED RELAY', kind: 'dead station', au: 4.6, color: '#8fa3b8', size: 11, yieldSamples: 4, yieldData: 190, relic: 'FIRST CHART', note: 'A relay that stopped answering in 2187. Its chart is still good.' },
  { id: 'frosthold', name: 'FROSTHOLD', kind: 'ice world', au: 5.3, color: '#a8d8e8', size: 12, yieldSamples: 4, yieldData: 220, relic: null, note: 'Cryovolcanoes. Land where the ice is blue, not white.' },
  { id: 'glass', name: 'THE GLASS SEA', kind: 'crystal flats', au: 6.0, color: '#7fe0c3', size: 12, yieldSamples: 5, yieldData: 240, relic: 'THE HOLLOW COMPASS', note: 'A sea that never moves. The compass spins here.' },
  { id: 'albatross', name: 'WRECK OF THE ALBATROSS', kind: 'wreck field', au: 6.8, color: '#b08a5a', size: 11, yieldSamples: 6, yieldData: 260, relic: 'ALBATROSS LOG', note: 'Her log ends mid-sentence. Find the sentence.' },
  { id: 'hulk', name: 'THE SILENT HULK', kind: 'derelict dreadnought', au: 7.6, color: '#c4553f', size: 22, yieldSamples: 8, yieldData: 320, relic: 'FAR LIGHT LENS', note: 'A dreadnought that never fired a shot. Board it, or strip it from range.' },
  { id: 'farlight', name: 'THE FAR LIGHT', kind: 'final beacon', au: 8.8, color: '#fff3c4', size: 14, yieldSamples: 6, yieldData: 400, relic: null, note: 'The last light in the Reach. Whoever lit it is gone.' },
];

// Every anomaly is a named thing with a named counter: what stops it, what it
// pays, what it costs. The scan card shows exactly one of these at a time.
export const ANOMALIES = [
  { id: 'whisper', name: 'WHISPER SIGNAL', counter: 'ANSWER IT', pay: '+120 DATA', cost: '−6 POWER', note: 'A voice counting down in a language no one speaks.' },
  { id: 'knot', name: 'GRAVITY KNOT', counter: 'SLINGSHOT IT', pay: '−0.30 Δv next burn', cost: '−8 POWER', note: 'A knot in space. Fly it right and it throws you.' },
  { id: 'ion', name: 'ION STORM', counter: 'SHIELD UP', pay: 'keeps 40 DATA', cost: '−12 POWER', note: 'Static that eats unshielded records. Shield or lose the tape.' },
  { id: 'echo', name: 'ECHO PULSE', counter: 'RIDE THE ECHO', pay: '+90 DATA', cost: '−4 POWER', note: 'Your own signal, bounced back from something ahead.' },
  { id: 'dark', name: 'DARK CURRENT', counter: 'CUT ACROSS', pay: '+2 SAMPLES', cost: '−0.20 Δv', note: 'A river with no banks. Crossing costs fuel, not time.' },
  { id: 'choir2', name: 'STATIC CHOIR', counter: 'TUNE IT OUT', pay: '+70 DATA', cost: '−5 POWER', note: 'The Belt, humming in four-part harmony.' },
  { id: 'cold', name: 'COLD FLARE', counter: 'WARM THE ARRAY', pay: 'keeps 60 DATA', cost: '−10 POWER', note: 'A flare that freezes instead of burns. Keep the array warm.' },
  { id: 'mirror', name: 'MIRROR FIELD', counter: 'BREAK THE IMAGE', pay: '+110 DATA', cost: '−7 POWER', note: 'You, flying beside you, slightly out of step.' },
  { id: 'void', name: 'VOID BLOOM', counter: 'HARVEST THE BLOOM', pay: '+3 SAMPLES', cost: '−9 POWER', note: 'A flower that grows in nothing. It is worth the power.' },
];

export const RELICS = [
  { id: 'chart', name: 'FIRST CHART', site: 'TARNISHED RELAY', note: 'The first map of the Reach, drawn by hand.' },
  { id: 'bell', name: 'THE QUIET BELL', site: 'SABLE MOON', note: 'It rings once a century. It rang yesterday.' },
  { id: 'crown', name: 'VELA CROWN FRAGMENT', site: 'EMBER VEIL', note: 'A piece of something that was worn, once.' },
  { id: 'compass', name: 'THE HOLLOW COMPASS', site: 'THE GLASS SEA', note: 'It points at whatever you have lost.' },
  { id: 'log', name: 'ALBATROSS LOG', site: 'WRECK OF THE ALBATROSS', note: 'Her log ends mid-sentence.' },
  { id: 'lens', name: 'FAR LIGHT LENS', site: 'THE SILENT HULK', note: 'A lens that sees the light it was made from.' },
];

// The crew: four named people, each with one job and one line the game quotes.
export const CREW = [
  { name: 'CDR MARA VOSS', role: 'PILOT', line: '"Burn clean, come home."' },
  { name: 'ENG ILYA KOR', role: 'ENGINEER', line: '"Every burn is a promise to the tanks."' },
  { name: 'DR SEN OKAFOR', role: 'XENOLOGIST', line: '"The Reach keeps receipts. We collect them."' },
  { name: 'NAV TALIA RENN', role: 'NAVIGATOR', line: '"Further out, the map pays better."' },
];

// Depth, proved on screen: the ALMANAC strip and the chart scene quote these.
export const ALMANAC = {
  sites: SITES.length,
  anomalies: ANOMALIES.length,
  relics: RELICS.length,
  crew: CREW.length,
};

export function siteById(id) {
  return SITES.find((s) => s.id === id) ?? null;
}

export function anomalyById(id) {
  return ANOMALIES.find((a) => a.id === id) ?? null;
}

export function relicBySite(siteId) {
  return RELICS.find((r) => {
    const site = SITES.find((s) => s.id === siteId);
    return site && r.site === site.name;
  }) ?? null;
}

// Delta-v of a leg between two distances from the star, in AU.
export function legCost(auA, auB) {
  return Math.max(DELTA_V_MIN_BURN, Math.abs(auA - auB) * DELTA_V_PER_AU);
}

export function formatDeltaV(v) {
  return `${v.toFixed(2)} Δv`;
}

export function formatClock(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}
