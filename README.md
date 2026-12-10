# Orbital Clock

An animated solar system wall clock — the positions of the planets tell the time and date.

![Solar System animated SVG](res/img/preview.png)

---

## Concept

Each planet's orbital period is mapped to a unit of time:

| Planet | Orbital Period | Clock Unit |
|--------|---------------|------------|
| Mercury | 0.241 yr | — |
| Venus | 0.615 yr | — |
| **Earth** | **1 yr** | **1 year = 1 hour** |
| Mars | 1.881 yr | — |
| **Jupiter** | **11.86 yr** | **≈ 12 hours** (hour hand) |
| Saturn | 29.46 yr | — |
| Uranus | 84.01 yr | — |
| **Neptune** | **164.8 yr** | **≈ 7 days** (week dial) |

In **clock mode** (1 hour = 1 year), Jupiter completes almost exactly one orbit per 12-hour clock cycle, making it the hour hand of the solar system. Neptune completes one orbit in roughly a week, giving a day-of-week indicator.

---

## Files

```
src/solar-system.svg               Animated SVG (960×960)
src/solar-system.html              HTML wrapper with settings panel
src/planets.js                     Planet data (circular-orbit model), not used yet
src/stars.svg                      Star background fragment, not used yet
res/img/svg/                       Planet sprites (1-mercury to 8-neptune)
res/img/preview.png                Screenshot for this README
tools/make/build-standalone.sh     Build script (bash)
tools/make/build-standalone.ps1    Build script (PowerShell)
docs/index.html                    Generated single-file version
lab/PROMPTS.md                     Design prompts
lab/solar-system-v1.svg            Earlier prototype
Makefile                           `make build`, `make serve`
```

---

## Features

- **Animated orbits** — all 8 planets with correct relative periods, synced to J2000 epoch
- **Clock mode** — 1 hour of wall time = 1 Earth orbit year; planet positions encode the current time
- **Hour dial** — tick marks at Jupiter's orbit, labelled 1–12, drift-corrected over 1016-year cycle
- **Week dial** — tick marks at Neptune's orbit, labelled Mon–Sun, drift-corrected over 8652-year cycle
- **Saturn rings** — elliptical rings with correct front/back occlusion
- **Planet sprites** — custom SVGs for each planet with surface detail and axial spin animation
- **Moons** — Moon (Earth), Galilean moons (Jupiter), Titan (Saturn); Neptune shows Triton's orbit only
- **Orbital trails** — short arc fading behind each planet
- **Timeline** — 2000–2200 bar with animated marker; 2100 aligns with the Sun, 2200 with Neptune (30 AU)
- **Log distance scale** — logarithmic AU scale, shown on planet hover
- **Settings panel** — sliders for day, hour, minute, distance scale, label size and planet size; saves the display settings in the browser
- **Time buttons** — "Clock" encodes the current weekday and time, "Now" shows the planets at today's real positions, "Reset" restores the display defaults
- **Hover labels** — planet name, distance scale and timeline appear on mouse-over

---

## How to Run

Open `docs/index.html` in a modern browser (Chrome, Edge, Firefox). It is a single file and needs no server.

For development, `src/solar-system.html` loads the SVG via `fetch()`, so it needs a local HTTP server started in the repo root:

```bash
make serve
```

Then open `http://localhost:8080/src/solar-system.html`. Use `make serve PORT=9000` for another port.

---

## Build

```bash
make build
```

This runs `tools/make/build-standalone.sh`, which needs bash and `base64`. Without `make`, run the script directly. It writes `docs/index.html`, which can be published with GitHub Pages (source: `docs/` folder).

`tools/make/build-standalone.ps1` produces the same output with [PowerShell 7](https://learn.microsoft.com/powershell/scripting/install/installing-powershell): run `make build-ps`, or `make build-ps POWERSHELL=/path/to/pwsh` for a different executable.

Build inputs:

| File | Role |
|------|------|
| `src/solar-system.html` | Page, styles and controls |
| `src/solar-system.svg` | Inlined into the page; its own `<script>` is removed |
| `res/img/svg/[1-8]-*.svg` | The eight planet sprites, embedded as data URIs |

Both scripts contain a copy of the `fetch()` loader from the HTML page, so update them when you change it. The bash script stops with an error if the loader does not match or a sprite is missing. The PowerShell script does not check this, and also needs `src/solar-system.html` to use CRLF line endings.

---

## Technical Notes

### Distance scale
`updateOrbitScale(svgEl, px_min, px_max, exponent)` maps Mercury (0.387 AU) to `px_min` and Neptune (30.07 AU) to `px_max`. With `k` = `exponent` (default 2.0; 0 gives a linear scale):

$$r = px\_min + (px\_max - px\_min) \cdot \frac{\ln(1+k \cdot au) - \ln(1+k \cdot 0.387)}{\ln(1+k \cdot 30.07) - \ln(1+k \cdot 0.387)}$$

### Animation engine
All motion is pure CSS `animation` with a single custom property `--t` (Earth orbital period in seconds). Setting `--t = 3600` makes 1 hour of real time equal 1 orbital year. Setting `--t = 12` runs a fast preview (1 second ≈ 1 month).

### Time offset
`--offset` is the number of years elapsed since **J2000.0** (2000-01-01 12:00 TT) to the displayed moment. In clock mode it starts from a base of 8.625 years (August 2008):

- HTML page: `8.625 + day × 24 + hour + minute / 60`, with Monday as day 0
- SVG opened directly: `8.625 + hours on the 12-hour clock`
- "Now" button: the real number of years since J2000.0

### Coordinate system
The solar system group is centred at (480, 480) and pre-rotated by −56.3° so that planetary positions match their J2000 longitudes when `--offset = 0`. Orbit radii are on a logarithmic AU scale.

### Alignment: timeline ↔ log scale
The timeline and distance scale share the same SVG group origin (the Sun):
- **Year 2100** tick aligns with the Sun marker (x = 0)
- **Year 2200** tick aligns with Neptune / 30 AU (x = 460)
- Scale: **4.6 px / year**

---

## Dependencies

No runtime dependencies: vanilla SVG, CSS animations and JavaScript. Building needs bash (or PowerShell); `make serve` needs Python 3.

---

## License

Internal proof-of-concept. Not for distribution.
