/**
 * planets.js � Solar system data (circular-orbit model)
 *
 * Sources:
 *   Orbit radii & periods : NASA Planetary Fact Sheets
 *                           https://nssdc.gsfc.nasa.gov/planetary/factsheet/
 *   Physical data         : NASA Planetary Fact Sheets (ibid.)
 *
 * Orbit model:
 *   Each planet travels on a perfect circle of radius `a` [AU].
 *   The circle centre is offset from the Sun by (cx_au, cy_au) [AU] to give
 *   a rough visual approximation of the orbit eccentricity.
 *   Angular speed = 360 / periodYears  [deg/yr].
 *
 * Fields:
 *   a            [AU]     orbit radius (= semi-major axis)
 *   cx_au        [AU]     x-offset of orbit centre from Sun  (+x = vernal equinox)
 *   cy_au        [AU]     y-offset of orbit centre from Sun  (+y = 90 deg ecliptic lon)
 *   lon0_deg     [deg]    heliocentric ecliptic longitude at J2000.0
 *   periodYears  [yr]     sidereal orbital period
 *   diamKm       [km]     mean equatorial diameter
 *   mass         [kg]     mass
 *   densityKgm3  [kg/m3]  mean density
 *   gravityMs2   [m/s2]   surface gravity (equatorial)
 *   escapeKms    [km/s]   escape velocity
 *   rotDays      [days]   sidereal rotation period (negative = retrograde)
 *   obliquityDeg [deg]    axial tilt to orbital plane
 *   color        [hex]    display colour hint
 */

"use strict";

// ---------------------------------------------------------------------------
// J2000.0 epoch as Julian Date  (2000-Jan-1.5 TT)
// ---------------------------------------------------------------------------
export const J2000 = 2451545.0;

// ---------------------------------------------------------------------------
// Convert a JavaScript Date (or Julian Date number) to decimal years since J2000
// ---------------------------------------------------------------------------
export function yearsSinceJ2000(dateOrJD) {
  const jd = (dateOrJD instanceof Date)
    ? (dateOrJD.getTime() / 86400000 + 2440587.5)
    : dateOrJD;
  return (jd - J2000) / 365.25;
}

// ---------------------------------------------------------------------------
// Planet data
//
// cx_au / cy_au  � orbit centre offset from the Sun, derived from
//                  cx = a * e * cos(lp)  and  cy = a * e * sin(lp)
//                  using JPL J2000 elements.  Kept as a static visual hint.
// lon0_deg       � mean ecliptic longitude at J2000.0 (from JPL mean longitude L).
// ---------------------------------------------------------------------------
export const PLANETS = [
  {
    // Mercury
    name:         'Mercury',
    color:        '#b5b5b5',
    a:             0.387,
    cx_au:         0.080,
    cy_au:        -0.078,
    lon0_deg:      252.25,
    periodYears:   0.240846,
    diamKm:        4879.4,
    mass:          3.3011e23,
    densityKgm3:   5427,
    gravityMs2:    3.7,
    escapeKms:     4.25,
    rotDays:       58.6462,
    obliquityDeg:  0.034,
  },
  {
    // Venus
    name:         'Venus',
    color:        '#e8cda0',
    a:             0.723,
    cx_au:         0.005,
    cy_au:        -0.003,
    lon0_deg:      181.98,
    periodYears:   0.615198,
    diamKm:        12103.6,
    mass:          4.8675e24,
    densityKgm3:   5243,
    gravityMs2:    8.87,
    escapeKms:     10.36,
    rotDays:      -243.0226,
    obliquityDeg:  177.36,
  },
  {
    // Earth
    name:         'Earth',
    color:        '#4fa3e0',
    a:             1.000,
    cx_au:        -0.016,
    cy_au:         0.003,
    lon0_deg:      100.46,
    periodYears:   1.000017,
    diamKm:        12756.2,
    mass:          5.9722e24,
    densityKgm3:   5514,
    gravityMs2:    9.80,
    escapeKms:     11.19,
    rotDays:       0.99726958,
    obliquityDeg:  23.4393,
  },
  {
    // Mars
    name:         'Mars',
    color:        '#c1440e',
    a:             1.524,
    cx_au:        -0.133,
    cy_au:         0.054,
    lon0_deg:      355.45,
    periodYears:   1.880848,
    diamKm:        6792.4,
    mass:          6.4171e23,
    densityKgm3:   3933,
    gravityMs2:    3.71,
    escapeKms:     5.03,
    rotDays:       1.02595676,
    obliquityDeg:  25.19,
  },
  {
    // Jupiter
    name:         'Jupiter',
    color:        '#c88b3a',
    a:             5.203,
    cx_au:        -0.245,
    cy_au:        -0.067,
    lon0_deg:      34.40,
    periodYears:   11.86223,
    diamKm:        142984,
    mass:          1.8982e27,
    densityKgm3:   1326,
    gravityMs2:    24.79,
    escapeKms:     59.5,
    rotDays:       0.41354,
    obliquityDeg:  3.13,
  },
  {
    // Saturn
    name:         'Saturn',
    color:        '#e4d191',
    a:             9.537,
    cx_au:         0.039,
    cy_au:        -0.511,
    lon0_deg:      49.95,
    periodYears:   29.4475,
    diamKm:        120536,
    mass:          5.6834e26,
    densityKgm3:   687,
    gravityMs2:    10.44,
    escapeKms:     35.5,
    rotDays:       0.44401,
    obliquityDeg:  26.73,
  },
  {
    // Uranus
    name:         'Uranus',
    color:        '#7de8e8',
    a:             19.191,
    cx_au:         0.358,
    cy_au:        -0.887,
    lon0_deg:      313.24,
    periodYears:   84.0107,
    diamKm:        51118,
    mass:          8.6810e25,
    densityKgm3:   1271,
    gravityMs2:    8.87,
    escapeKms:     21.3,
    rotDays:      -0.71833,
    obliquityDeg:  97.77,
  },
  {
    // Neptune
    name:         'Neptune',
    color:        '#4b70dd',
    a:             30.070,
    cx_au:        -0.253,
    cy_au:        -0.168,
    lon0_deg:      304.88,
    periodYears:   164.7913,
    diamKm:        49528,
    mass:          1.0241e26,
    densityKgm3:   1638,
    gravityMs2:    11.15,
    escapeKms:     23.5,
    rotDays:       0.67125,
    obliquityDeg:  28.32,
  },
];

// ---------------------------------------------------------------------------
// Heliocentric position on the circular orbit at `years` years after J2000.
//
// Returns:
//   lon_deg  � heliocentric ecliptic longitude [deg, 0�360]
//   r_au     � distance from the Sun [AU]  (varies with centre offset)
//   x_au     � cartesian x [AU]  (toward vernal equinox)
//   y_au     � cartesian y [AU]  (90 deg ahead in ecliptic)
// ---------------------------------------------------------------------------
export function circularPosition(planet, years) {
  const D2R = Math.PI / 180;

  // angle of the planet on its guide circle
  const ang = ((planet.lon0_deg + (360.0 / planet.periodYears) * years) % 360 + 360) % 360;

  // cartesian position (guide circle centre + radius vector)
  const x = planet.cx_au + planet.a * Math.cos(ang * D2R);
  const y = planet.cy_au + planet.a * Math.sin(ang * D2R);

  return {
    lon_deg: ((Math.atan2(y, x) * 180 / Math.PI) + 360) % 360,
    r_au:    Math.sqrt(x * x + y * y),
    x_au:    x,
    y_au:    y,
  };
}

// ---------------------------------------------------------------------------
// toPxLogScale(x_au, px_max, exponent)
//
// Maps a heliocentric distance x_au [0 .. MAX_AU] to a pixel value [0 .. px_max]
// using a tunable log-compression curve.
//
//   exponent = 0  →  linear:  px = px_max * x / MAX_AU
//   exponent > 0  →  log-compressed (higher = stronger):
//                    px = px_max * ln(1 + x * s) / ln(1 + MAX_AU * s)
//
// The two branches join smoothly: as s → 0 L'Hôpital gives the linear result.
//
// Parameters:
//   x_au     [AU]   distance to map (0 … MAX_AU)
//   px_max   [px]   output range maximum  (e.g. 480)
//   exponent [≥0]   compression strength  (0 = linear, 1 = default, >1 = stronger)
// ---------------------------------------------------------------------------
export const MAX_AU = 30.07;   // Neptune semi-major axis used as the scale end

export function toPxLogScale(x_au, px_max, exponent) {
  if (exponent <= 0) {
    // Linear mapping
    return px_max * x_au / MAX_AU;
  }
  return px_max * Math.log(1 + x_au * exponent) / Math.log(1 + MAX_AU * exponent);
}

// ---------------------------------------------------------------------------
// toPxPowerScale(r_km, px_max, exponent)
//
// Maps a planet diameter [km] to a pixel radius using a power (gamma) curve.
// Jupiter's diameter (142,984 km) always maps to px_max.
//
//   exponent = 1.0  →  linear   (tiny inner planets, huge gas giants)
//   exponent = 0.5  →  sqrt     (moderate compression)
//   exponent = 0.35 →  good visual balance (recommended default)
//   exponent → 0    →  all planets look the same size
//
// Formula:  px = px_max × (r_km / MAX_DIAM_KM) ^ exponent
//
// Parameters:
//   r_km     [km]   planet equatorial diameter
//   px_max   [px]   output value for Jupiter (the largest planet)
//   exponent [>0]   compression power  (0.35 recommended, 0.5 = sqrt, 1 = linear)
// ---------------------------------------------------------------------------
export const MAX_DIAM_KM = 142984;   // Jupiter equatorial diameter

export function toPxPowerScale(r_km, px_max, exponent) {
  return px_max * Math.pow(r_km / MAX_DIAM_KM, exponent);
}
