# Lemon Leaf — from the leaf to photosynthesis

[Versão em português](README.md)

A 3D viewer with continuous zoom of a Rangpur lime leaf (*Citrus × limonia* Osbeck; limão-cravo in Brazil), from the
whole leaf (~9 cm) to the protein complexes of the thylakoid membrane (~10 nm): about 7 orders of magnitude. The visit
starts with the leaf on its twig, with the winged petiole, the veins and the oil glands (the translucent dots seen
against the light). Always looking at the leaf from above, the zoom goes down through the epidermis, opens a round window in
the blade, shows the tissues cut in steps (a paradermal section), enters an opened cell of the palisade parenchyma
with its organelles, dives into a chloroplast and ends at the membrane of a thylakoid, where the light reactions of
photosynthesis are animated step by step, like the firing of the action potential in Brain Zoom. The time of day can be
changed at any level, and an opened vein shows water arriving through the xylem and sugar leaving through the phloem.
You can also turn the leaf over and go down through its lower face to a stoma, and open an oil gland.

**Open in the browser:** <https://userhardt.github.io/LemonLeaf/?lang=en>

## How to run

There is nothing to install. On Windows, double-click:

```
iniciar.bat
```

On macOS, double-click:

```
iniciar.command
```

On Linux, in a terminal, inside the project folder:

```
./iniciar.sh
```

Or, in PowerShell (Windows):

```powershell
powershell -ExecutionPolicy Bypass -File serve.ps1          # opens http://localhost:8070
```

If port 8070 is busy, the server uses the next free one (8071, 8072...) and says which. Press **English** at the top of
the page, or add `?lang=en` to the address, for the English version.

Use a browser with WebGL 2 (Chrome or Edge 80+, Firefox 114+, Safari 16.4+). Three.js (r160) is in `vendor/`, and the
leaf, the tissues and the chloroplast are generated in the browser itself, so it works offline. Opening `index.html`
straight from the disk (`file://`) does not work, because browsers block ES modules in that mode.

On macOS, the first time, the system may block `iniciar.command` because it came from the internet: right-click it,
choose "Open" and confirm. If the scripts lose their permission to run, use `chmod +x iniciar.sh iniciar.command` or
`bash iniciar.sh`.

## Levels of scale

The zoom is a single continuous value (log₁₀ of the field of view in metres). There is no change of scene: each model is
a coordinate system placed where it really belongs in the leaf, and the same camera passes from one to the next. As you
get closer, the view straightens to look at the blade from above and stays so to the end; dragging still rotates it.

| Level | Field of view | What appears |
|---|---|---|
| Whole leaf | ~10 cm | Leaf on the young twig (tapering, with lenticels and cut ends), with a curved axillary thorn, an axillary bud with scales, a winged petiole with a pulvinus at its base and a joint continuous with the blade |
| Blade — veins and glands | 0.6–3 cm | Midrib, ~11 pairs of secondaries looping near the margin, tertiaries, the network of minor veins, oil glands, an almost entire margin, stomata and epidermal cells |
| Surface — epidermis | 1–6 mm | The upper face seen from above: polygonal epidermal cells (no stomata: the leaf is hypostomatous), glands just beneath, minor veins almost invisible |
| Mesophyll — tissues | 0.1–1 mm | A round window opens in the blade onto a 0.42 × 0.42 mm block of 3D tissue, cut parallel to the surface in four ever deeper steps: adaxial epidermis (and, through it, the calcium oxalate crystals of the idioblasts just beneath), palisade, spongy layer with its air spaces, and abaxial epidermis seen from inside, with the stomata. Veins and glands appear where the leaf has them |
| Palisade cell | 20–180 µm | Cells opened by the cut, seen from inside: wall with middle lamella, thin layer of cytoplasm, chloroplasts as curved plates against the wall (in section: grana, starch, plastoglobules), nucleus with nucleolus, vacuole with drops of phenolics. In the cell in focus, also mitochondria, peroxisomes, Golgi stacks and endoplasmic reticulum, in motion, and the CO₂ and O₂ exchanged with the air space |
| Chloroplast | 1–20 µm | Double envelope, irregular grana of 4 to 27 thylakoids, stroma lamellae in helices around them and in perforated sheets between them, starch grains, plastoglobules attached to thylakoid edges, RuBisCO, ribosomes and DNA. Around it, the cytoplasm with endoplasmic reticulum and mitochondria (illustrative position and shape) and the other chloroplasts of the same cell, where they are in it |
| Thylakoid — photosynthesis | 35 nm–1 µm | The top thylakoid of a granum, seen from above: through a window in the upper membrane you see the lumen and the lower membrane with PSII, the LHCII antennae, plastoquinone and cytochrome b₆f; around it, in the upper membrane, PSI with ferredoxin and FNR, the spinning ATP synthase, and RuBisCO in the stroma |

### The Calvin cycle

In the chloroplast and thylakoid panels, **See the Calvin cycle, carbon by carbon** (or the search) opens an animated
diagram of three turns of the cycle: 3 CO₂ go in, 9 ATP and 6 NADPH are spent and one 3-carbon sugar comes out. Every
carbon is drawn, and those that came from CO₂ are yellow until regeneration. Clicking a phase goes to it. At night the
cycle is stopped.

### Photorespiration

**Photorespiration** (cell, chloroplast and thylakoid panels, or the search) opens another diagram: what happens when
RuBisCO fixes O₂ instead of CO₂. The detour goes through the chloroplast, the peroxisome and the mitochondrion. Of every
10 carbons that go in, 9 come back and 1 is lost as CO₂. It also stops at night.

### Day and night

The **Time of day** control (bottom left; on a phone, the button with the sun) applies to every level. The ▶ button lets
the day run (24 hours in 48 seconds).

| Time | What changes |
|---|---|
| Dawn | The stomata open, the starch is almost used up |
| Morning | Stomata wide open, photosynthesis near its maximum |
| Midday | The stomata partly close (midday depression) |
| Dusk | Stomata closing, starch grains at their largest |
| Night | Stomata almost closed; photosynthesis stops; in the cell, O₂ goes in and CO₂ comes out (respiration only); starch is used and the phloem keeps carrying sugar |

In **See a stoma** (mesophyll panel, or the search) the pore is seen up close, with CO₂ coming in and water vapour
leaving.

In the palisade cell, the chloroplasts on the floor of the neighbouring cells move to the side walls when the sun gets
strong and return to the floor in weak light and at night.

### The underside

**See the underside** (leaf controls, or the search) turns the leaf over. From there the zoom goes down to the abaxial
epidermis, with its elongated cells and the stomata between them, and to a stoma seen from outside: the two guard
cells, the cutin ledge and the pore, which opens and closes with the time of day. On this side the zoom ends at the
surface; **See it from inside the leaf** leads to the same kind of stoma seen from the mesophyll.

### The opened gland

**Open an oil gland** (gland and mesophyll panels, or the search) cuts a cavity near its middle: the sheath of tabular
cells, the layers of secretory epithelium, the cells that bulge inward and the oil.

### The opened vein

**Open a vein** (leaf, mesophyll and cell panels, or searching for xylem or phloem) leads to a secondary vein of this
leaf, opened from above at two depths side by side. On one side the **xylem**: vessels with rings and helices of lignin
or pitted walls, and the water running from the midrib to the margin and out into the mesophyll. On the other, deeper,
the **phloem**: sieve tubes with sieve plates, companion cells, and sucrose coming in from the mesophyll and running the
opposite way. Around them, the bundle sheath. The pace of the water follows the opening of the stomata; that of the
sugar drops at night but does not stop. The panel also tells how greening (HLB) clogs the phloem.

### The leaf with greening

**Leaf with greening (HLB)** (leaf controls, panels or search) shows the same leaf when diseased, at every level down to the
chloroplast: on the blade, the yellow, lopsided blotchy mottle, also against the light; in the opened vein, callose on the sieve
plates, bacteria in the tubes, collapsed companion cells and sugar almost at a standstill; in the cells and the
chloroplast, the piled-up starch, which hardly drops at night; in the cross-section, the starch, the collapsed phloem and
the green that yellows where the leaf has patches. The same button brings back the healthy leaf, and the
view link keeps the choice.

### Photosynthesis, animated

At the thylakoid level, the **☀ Light up** button (or the space bar) starts a cycle of 9 steps, also shown in the list on the
panel:

1. A photon is absorbed by the LHCII antenna and the excitation reaches the P680 reaction centre of PSII.
2. P680 gives an electron to pheophytin and to the quinones QA and QB.
3. The Mn₄CaO₅ complex splits water: 2 H₂O → O₂ + 4 H⁺ (in the lumen) + 4 e⁻.
4. Reduced plastoquinone (PQH₂) takes the electrons to cytochrome b₆f and releases protons into the lumen (Q cycle).
5. Plastocyanin carries the electron through the lumen to PSI.
6. A second photon excites P700 in PSI.
7. Ferredoxin and FNR reduce NADP⁺ to NADPH, in the stroma.
8. The protons return to the stroma through ATP synthase: the c₁₄ ring turns and the α₃β₃ head makes ATP.
9. In the stroma, RuBisCO fixes CO₂ (Calvin cycle), using the ATP and the NADPH.

In the real leaf, absorption takes femtoseconds to picoseconds and the slowest step (at cytochrome b₆f) takes
milliseconds: the animation is slowed down enormously. With **automatic** ticked, a new cycle starts every 16 s, but
only by day. With the system's "reduce motion" preference, nothing starts by itself.

## Controls

- **Mouse wheel / pinch**: zoom toward the cursor. **Drag**: rotate. **Right button or Shift + drag**: move.
  **Double click**: zoom in. **Arrow keys, + and −**: rotate and zoom.
- **Click** a part of the leaf or a cell of the 3D block to find out what it is. On the blade, the **Dive in at this
  point** button goes down to the tissue at that place.
- **Colour**: natural, backlight (the oil glands show as bright dots, as when you hold the leaf against the sun) or
  veins coloured by order.
- **Time of day**: light, stomata, starch, gas exchange and flow in the veins (see above).
- **On phones and tablets**: one finger rotates, two move and zoom (pinch), a double tap zooms in. With the device
  upright the leaf stands upright; on its side, the panel moves to the side. The proteins are drawn with fewer facets, and
  the resolution drops by itself if the device cannot keep up.
- **See the underside / upper face**: turns the leaf over.
- **Section**: a transverse or longitudinal plane across the whole leaf, with the tissues on its face. With the cursor on
  the cut face, the zoom goes into it, face on, down to a field of ~50 µm, with the cells; dragging with the right button
  moves along the section, and the slider takes the view with it. Off the face, the zoom goes in through the surface. Turned on
  from close up, the section takes the view to it. The level buttons still go to the 3D tissue.
- **Search**: parts of the leaf, tissues and molecules. In the English version it also finds the Portuguese names.
- **Guided tour**, **⌂** (back to the leaf) and **Copy link** (a link that reopens the same view, down to the same
  chloroplast).
- **English / Português**: changes the language of the page without losing the view. The choice is kept in the browser.

## Tests

The `tests/` folder has tests that open the application in a windowless Chromium (Playwright), with software WebGL.
They check that the leaf loads, the guided tour to the thylakoid, the continuous wheel zoom (also with the wheel spun
fast: the view has to reach the membrane looking from above, without stopping in the empty stroma), the level buttons,
the search, the view link (back to the same chloroplast), the "reduce motion" preference, the English version (no text
without a translation), the focus of the "Data and sources" window, the cycle of the day (with the chloroplasts that move), the opened vein, the leaf with greening (in section too), the zoom down to the cells on the faces of the transverse and longitudinal sections, the round outline of the midrib, the underside,
the opened gland, the carbon count of the two diagrams, the double tap, the pinch and the phone layout, upright and on
its side. Any script error or error message in the console fails the test. The tour and the flights use the
application's simulation mode (`?debug&sim=tour`, `?debug&sim=level&to=6`, `?debug&sim=zoom`): the real logic of each
frame runs at 60 steps per second without drawing.

GitHub Actions runs the tests on every push (`.github/workflows/testes.yml`) and checks that the "Data and sources"
window is up to date with the two READMEs. Locally, Node.js 20+ is all it takes (the test server, `tests/servidor.mjs`, runs on Node):

```
cd tests
npm install
npx playwright install chromium
npx playwright test
```

To use another engine, install it (`npx playwright install firefox webkit`) and set the `NAVEGADOR` variable to `firefox`
or `webkit` (Safari's engine). The three engines were tested on Windows; a real Safari or phone has not been tested yet.

The "Data and sources" window is generated from the "Data sources" and "Bibliography" sections of this README (and of
the Portuguese one) by `powershell -ExecutionPolicy Bypass -File tools/build-sources.ps1`.

The texts of the page are written in Portuguese in the code; the translation of each one is in `src/en.js`, under the
Portuguese sentence. When you change a text, change its key and translation there too.

## Accuracy

What follows data published for *Citrus × limonia* or for the genus, and what is an approximation:

- **Shape and size of the leaf.** Elliptic-lanceolate blade of 8.85 × 4.25 cm, widest slightly below the middle, with a
  cuneate base, attenuate tip, entire to slightly crenulate margin, rolled down a little, blade folded in a shallow V
  along the midrib and a narrowly winged petiole of 13 mm. This now comes from a **ruler, on Rangpur lime**: two leaves of
  the tree this project follows — a tree **identified as Rangpur lime by its fruit** — gave blades of **95 × 45 mm and
  82 × 40 mm** (ratios 2.11 and 2.05). The model uses the mean of the two, 88.5 × 42.5 mm (ratio 2.08). It is the first
  time the size of the blade comes from a measurement on the project's own species, rather than from literature on another
  plant. That is two leaves of one tree, measured by the owner of the project; citrus leaves vary a lot. The model used to be 8.6 × 4.5 cm (ratio 1.91), too broad.
  A photograph of those same two leaves, measured by counting the green pixels, agrees: ratios of 2.00 and 2.05 cutting the
  blade at 20% of the maximum width, and 2.08 and 2.16 cutting at 10%. The photograph also shows that the 95 and 82 mm are
  the blade alone: on the scale of the measured widths, the blade comes to 93.7 and 86.5 mm in the photograph, while with
  the petiole it would be 112 and 99 mm. The widest point fell at 0.53 and 0.47 of the length from the base; the model
  uses 0.476.
  **Source correction:** earlier versions said the blade of 89.6 × 53.3 mm had been measured in Rangpur lime in a study
  from Punjab. That is wrong. Those values belong to **acid lime** (*Citrus aurantifolia*) genotypes of North Western
  India (Kumari et al. 2021), where the largest mean length, 89.60 mm, is from JMU-Chet46 and the largest mean width,
  53.26 mm, from JMU-Godd55 — different plants, and another species. In that study the length-to-width ratio runs from
  1.33 to 2.83 between genotypes. A separate study of Rangpur lime strains exists, but it could not be opened (the site
  refuses access) and its leaf table is qualitative. Real leaves vary a lot with age, position on the twig and clone.
- **Venation.** Brochidodromous pattern, typical of *Citrus*: secondaries joined in loops near the margin,
  intersecondaries, tertiaries and areoles of ~0.25 mm with free endings. The number of pairs (~11) and the course of each
  vein are generated by rules, not copied from a leaf.
- **Areole size: now from a measurement on a lemon leaf.** The size of the areoles is no longer a description
  ("~0.4 mm"); it now comes from the **vein-islet number**, a classic pharmacognostic measurement: how many closed
  vein meshes fit into 1 mm² of blade, counted midway between the midrib and the margin. In *Citrus limon* the counts
  were **16.0 at the apex, 17.3 at the middle and 17.0 at the base** (Gupta and Singh 2019). In other *Citrus* species
  the values are of the same order: 'Jaffa' orange 10.0–**13.5**–16.5 and 'Redblush' grapefruit 8.0–**9.5**–14.0
  (Sohi and Shri 2018, table read in the PDF), and pummelo ~9.5–10.3 (seen only in a search summary). The model used
  areoles of 0.42 mm, that is **5.7 per mm² — below every species measured**. It now uses 0.25 mm, that is **16 per
  mm²**, the lemon value. **A warning about the lemon source:** the same paper carries a stomata table that does not
  hold up — it gives 606–711 per mm² on the **upper** face and ~290 on the lower, against its own text ("upper
  epidermis devoid of stomata") and against the well-established fact that the *Citrus* leaf is hypostomatic; it also
  calls the stomata paracytic where the other sources say anomocytic. Nothing about stomata was taken from it.
  **Later confirmed (round 26) on a lemon leaf:** an anatomical study made on fresh leaves of *Citrus limon*
  describes the leaf as dorsoventral, the blade as hypostomatic and the stomatal apparatus as **anomocytic**
  (Cheryatova and Makhova 2021; only the abstract could be read). **That conclusion was undone in round 29, and
  the history is left visible:** I had written that Gupta and Singh's paracytic was the outlier. It is not. Ogundare
  and Saheed (2012), on **fresh** leaves of *Citrus limon*, describe the stomata of the lower face as *"abundant,
  largely paracytic, circular or elliptic in shape"*. That leaves **two lemon sources saying paracytic against one
  saying anomocytic** — and the one saying anomocytic is precisely the only one I could not read beyond the
  abstract. The point is **open**, not settled, and the stoma panel text was corrected to say so instead of
  asserting anomocytic. The drawing of the guard cells was not touched: changing the anatomy drawn because of a
  disputed point would be swapping one guess for another. The
  vein-islet number is a different measurement, and it falls inside what the other species show, so it was used.
- **Vein density.** Measured on the model itself (summing the vein polylines and the veinlet network over the
  2,482 mm² of blade): **7.9 mm of vein per mm² of leaf**, excluding the midrib — some 20 m of vein in one leaf. Of
  that total, **91% comes from the small veins that close the areoles**, which matches the general rule that minor
  veins account for more than 80% of the total vein length in angiosperms (Sack and Scoffoni 2013). The mean distance
  from a point of the blade to the nearest vein is 0.04 mm, and 98.5% of the blade lies within 0.2 mm of a vein. The exceptions are two thin strips where
  the model draws no veinlets: over the midrib and the outermost 0.12 mm of the margin; at the narrow base of the leaf
  that margin strip gets as far as 4 mm from any vein. A real leaf would have veins there.
  **How that number got here.** It was not chosen: it follows from the size of the areoles, which came from the count
  on a lemon leaf (item above). Before that count was found, the model gave 5.0 mm/mm², and that already looked low: it
  is exactly the threshold the Sack and Scoffoni review uses to separate the high-density angiosperms (> 5 mm/mm²), and
  Sack et al. (2014) place the typical angiosperm between 7 and 10. With the areoles corrected, the model landed inside
  that range without anyone aiming at it — two independent measurements (vein-islet number and vein density) came to
  agree.
  **What is still missing:** no measured vein-density value was found for any *Citrus* with the number published.
  Hernandez-Santana et al. (2023) measured lemon, orange and grapefruit, but the per-species values appear only in a
  boxplot; the text gives only the almond figure (11.51 mm/mm²), higher than all the others. So the 7.9 mm/mm²
  describes the drawing, and what supports it is the areole count, not a direct measurement of density.
- **Midrib and petiole.** The midrib is ~1 mm wide halfway along the blade and the petiole ~1.45 mm, as measured in
  diploid Rangpur lime (1.02 and 1.47 mm; Allario et al. 2011). The taper from base to tip is estimated.
- **The cells of the lower epidermis were too small, and what showed it was the stomatal index (round 29).**
  Ogundare and Saheed (2012) measured, on **fresh** leaves of *Citrus limon*, a **stomatal index of 11.2 % to 23.7 %**
  — the proportion of stomata to stomata plus epidermal cells, which is a ratio and so depends on neither
  magnification nor calibration. The model gave **7.0 %**: with the 12.5 µm grid, 6,400 cells per mm², less the
  ~16.5 % dropped around the stomata, give 5,343 cells against 400.6 stomata. Outside the band. **What was wrong
  was the size of the cells, not the number of stomata:** the 400 per mm² is a measurement on Rangpur lime, the very
  species modelled, and pushing it to 674 just to close the sum would contradict the most direct measurement the
  project has. The grid went from 12.5 to **16.5 µm**, the smallest correction that puts the model inside the band:
  3,066 cells per mm² and an **index of 11.6 %**. The change agrees, independently, with the cells the same paper
  measured on the lower face (13.8–44.9 × 6.9–13.8 µm): 272 µm² a cell. **As a bonus the upper face was checked and
  needed nothing:** its grid was already 16 µm, or 256 µm², and the cells measured there are 17.3–31.1 × 6.9–13.8 µm.
  The abaxial epidermis panel used to say "smaller cells": that was corrected, because the measurement shows they
  are not smaller than those above, they are more variable.
- **The colour of the two faces, checked against lemon cultivar descriptions (round 29).** Cultivar descriptions
  record leaf colour as RHS chart codes, which are standardised colour chips. Two independent lemon patents give
  nearly the same thing. The 'Glueck' one (*Citrus limon*): *"Dark green blades (RHS 137A) are found on the upper
  surface and light green blades (RHS 146C) are found on the underside"*. PP36742: *"Color: Upper surface (adaxial):
  RHS N 137B (Green Group). Lower surface (abaxial): RHS 143C (Green Group)"*. **The model was not tuned to them —
  it was checked against them, and it passed.** Reading the rendered pixels of the blade (not the shader albedo,
  because an RHS chip describes the leaf *as it looks*): the upper face runs from  at the less lit tip to
   in the middle, and the two upper chips are  (137A) and  (137B) — the tip falls between
  them. The lower face reads  in the middle against  for chip 143C: the red is identical and the
  green is three points of 255 away. Nothing was changed. **Caveat:** the RGB values of the chips come from a
  public-domain approximation table, not from an official RHS conversion, and a chip is a surface colour under
  standard light while a pixel is the result of the scene lighting; the comparison holds as an order of magnitude
  and a tendency, not as colorimetry.
- **Oil glands: density and size come from a lemon leaf.** Secretory cavities typical of the Rutaceae, spread over the
  blade ~0.67 mm apart, **114–165 µm in diameter (mean 139.6 µm)** — **~5,000 in the leaf**, or **2.0 per mm²** of the
  ~2,500 mm² of blade. Both numbers come from the description of a lemon cultivar, 'Glueck' (*Citrus limon*), made on
  **cleared and stained leaves** (diaphanization, cresyl violet): *"density 1-2/mm², diameter 139.40±25.72 μm, with
  larger dimensions in the recesses of the margin of the blade (diameter 275.22±45.69 μm)"*. The model uses 2.0 per mm²,
  **the top of the range**: since the source is the description of a single cultivar and the "1–2" comes without a
  standard deviation (unlike the diameter), the smallest correction that brings the model inside the measurement was
  chosen. **The model used to have 2.94 per mm² and ~7,300 glands**, above everything measured, and this README already
  recorded that it was "on the dense side"; that value had no source, it was a drawing choice. The diameter, which used
  to run from 100 to 170 µm, was centred on the measured mean. No count per mm² on a *Citrus* leaf was found in a
  peer-reviewed paper — nor any for Rangpur lime. The formation of *Citrus* glands depends on the LMI1 gene, which also regulates how the leaf margin is toothed (Wang et
  al. 2024, seen in summary); the gland panel mentions this.
- **Stomata.** The *Citrus* leaf is hypostomatous (stomata on the lower face only). The density used (400/mm²) and the
  size of the stoma (length × width of ~290 µm²) were measured in diploid Rangpur lime (400 ± 27/mm² and 290 ± 25 µm²,
  6-month-old plants; Allario et al. 2011). In other *Citrus* species the density ranges from 420 to 686/mm². The
  ordinary cells of the lower face (~21 × 12 µm) are within the range measured in *C. limon* (13.8–44.9 × 6.9–13.8 µm).
  The opening of the pore (up to ~4.4 µm wide) and the regular arrangement of the stomata are approximations.
- **How many stomata the leaf really has: ~615,000, not 1 million.** Until round 25 the project said "about 1
  million", a figure that came from multiplying 400/mm² by the 2,482 mm² of blade. That is wrong, because **there are
  no stomata over the veins**: the model places none within 21 µm of the edge of a veinlet, nor over the midrib, nor
  in the margin strip. Counted properly, **1,537 mm² are free of veins (62% of the blade)** and hold **~615,000
  stomata**, an average of **~250 per mm² of whole leaf**, even though the density *between* the veins is still the
  measured 400/mm². That is how the measured value should be read: stomatal density counts are made on fields of
  epidermis between veins, not over the whole leaf. The error grew after the areoles were corrected in round 24 (from
  5.7 to 16 per mm²): the minor veins took up more surface, and the total fell from ~720,000 to ~615,000.
  **Uncertainty:** how much the veins take up depends on the width of the veinlets, which the model puts at 25 µm from
  a description, with no measurement on a lemon leaf; if they are thinner, more room is left and the total rises.
- **Opened gland.** In *Citrus* the cavity has 3 to 5 layers of epithelial cells and another 3 to 5 of sheath, with thick
  walls (Turner and Lange 2015, on grapefruit, who describe the glands of the whole shoot this way); the drawing uses
  four and four. The exact number in Rangpur lime leaves has not been measured. How the cavity forms is debated: only by
  cells moving apart (schizogeny), or also by the breakdown of the inner ones (lysigeny). Studies with better fixation
  found the epithelium intact and attribute the breakdown to sample preparation. On a lemon leaf, a pharmacognostic
  study describes the cavities as **lysigenous**, round, formed in both the palisade and the spongy mesophyll (and in
  the petiole), with the secretory cells undergoing autolysis (Cheryatova and Makhova 2021, abstract). It counts as a
  voice from the species itself, but does not settle the argument: it is exactly the kind of routine preparation that
  the other side points to as the cause of the artefact. Only part of the oil is left in the
  drawing, so that the cells can be seen.
- **The spongy cells were wrong, and it took two rounds to get them right (31 and 32).**
  **The size (round 31).** Allario et al. (2011) measured, on **diploid Rangpur lime** — the very plant this
  project draws — **518 ± 32 µm²** of cross-section area for the lacunar parenchyma cells against
  **263 ± 10 µm²** for the palisade ones: in the spongy tissue the cells are the **larger** ones, by nearly two
  to one. The model had the ratio **upside down**, at 0.62. What is trusted here is the ratio, not either number
  alone: it comes out at **1.97** in one set of plants and **2.12** in the other, and being a ratio it **holds
  whichever column is the diploid** in that paper (see the bibliography note about the swapped columns).
  Sectioning bias cannot explain a reversal, because it cuts the same way for both cell types — a random plane
  misses the equator and reads small — and so the 518 µm² are a **floor, not a ceiling**. **The palisade was left
  alone** for that very reason: 357 µm² in the model against a floor of 263 µm² is what that bias predicts, so
  there is nothing there to correct.
  **The shape (round 32), and what round 31 broke.** Round 31 scaled the old round cell by 1.587 in every
  direction. That fixed the area and **broke something else**: the rows went to 19.8 µm and only **7 layers** of
  spongy tissue were left in the 132 µm band. But in *Citrus × limon* the spongy parenchyma has **"eight to ten
  layers"** and the palisade **"two, rarely three"** (Coutinho et al. 2026). Eight to ten layers of a 26 µm round
  cell simply **do not fit** inside a 250 µm leaf: the two measurements only agree if the cell is **flattened**.
  It is now **wide and flat, ~35 × 19 µm** — which gives the same 518 µm² of area and leaves **9 layers** in the
  band, inside the measured 8–10. It is also the shape the literature describes for spongy cells, lobed and
  anisotropic rather than spherical (Borsuk et al. 2022). A **layer count** survives the shrinkage of herbarium
  material the way a ratio survives calibration: that is why it is the count that is taken from that paper, and
  not the sizes.
  **The rest.** The **air threshold was not touched** in either round, because Allario himself shows that is how
  this species does it: between the two ploidies the cell area changed ~1.7× while the "% of lacunar area" stayed
  statistically equal (28.0 against 29.2). Cell size scales; the air fraction does not. The chloroplasts per
  spongy cell went from 26 to **83**, because they line the wall and the ellipsoid's surface rose from 856 to
  2,724 µm² — a factor of 3.18, more than the 2.51 of a plain scaling, because **a flattened cell carries more
  wall per volume**, which is precisely why spongy tissue is built this way.
- **Four things in the model confirmed by a new source, and in the species itself (round 32).** Coutinho et al.
  (2026) describe the cross-section of a *Citrus × limon* leaf and independently confirm four things the project
  already drew from weaker sources or from relatives: (1) **two palisade layers**, "rarely three"; (2)
  **idioblasts with calcium oxalate crystals beneath both epidermes, those below smaller than those above** —
  the project drew this from rough lemon (Storey and Leigh 2004), and now there is confirmation in *C. limon*;
  (3) a **hypostomatic** leaf, with stomata restricted to the lower face; (4) in the midrib, a vascular system
  **in a ring, similar to a eustele**, with a parenchymatic pith at the centre, xylem around it and phloem
  outside, **delimited by fibres** — the project draws exactly that ring with its fibre ring, until now resting
  on a Russian abstract (Cheryatova and Makhova 2021) and on Ogundare and Saheed (2012). They add that the **oil
  cavities lie predominantly towards the upper face but also occur on the lower one**; Ogundare and Saheed gave
  them as absent below. **Care with this source:** the material is **herbarium-dried and rehydrated**, and the
  paper is about preparation technique, not anatomy. Only **counts and qualitative features** are taken from it,
  never size measurements.
- **Translucency in natural light: ruled out by measurement, not by taste (round 32).** A real leaf lets light
  through, and this project's blade is **wholly opaque** in natural light — only the **backlit** mode shows light
  coming through it. Before adding translucency, I went and checked. On **mature orange leaves**
  (*Citrus sinensis*), averaged over 10 leaves, measured on the upper surface with a DK-2A spectrophotometer and
  corrected against an MgO standard, the reflectance, transmittance and absorptance at the **550 nm** green peak
  are **10%, 2% and 90%** (Gausman, Cardenas and Hart 1972). **Two per cent.** A citrus leaf is thick and
  leathery: in the visible, under natural light, it is opaque for practical purposes. Adding a translucent glow
  would make the leaf **less** faithful, not more — so nothing changed. And the backlit mode, which needs strong
  light from behind, is exactly how those 2% are seen in real life. In the near infrared the story is different —
  ~55% reflectance and ~40% transmittance between 750 and 1350 nm — but the eye does not see that and the screen
  does not show it. The same report also supports, in passing, two things the model draws: scattering inside the
  leaf happens at the interfaces between **hydrated wall and air** (refractive indices 1.4 and 1.0), and a
  **mature** leaf, with more spongy tissue, reflects ~5% more in the visible than a **young** compact one,
  precisely because it has more air spaces.
- **Contact occlusion between the organelles and the wall (round 33).** This was the last realism gap on
  record: inside the opened cell every organelle looked **pasted** onto a smooth wall, because nothing
  darkened where the two met. The light reaching a patch of wall comes from the open top of the cell; a
  patch right beside a plastid or the nucleus sees less of that opening, and is therefore darker. That term
  was missing. Screen-space occlusion (SSAO) was **ruled out** in round 30 for a reason that still holds:
  this tissue is translucent and drawn in layers, and the library used here ships no postprocessing passes.
  The way through was to bake the occlusion **per vertex, in object space**, at build time: for each wall
  vertex the nearby bodies are summed with the same footprint metric the tonoplast already used to drape
  over them, only with a narrower kernel — what shows is the **halo just around** each body, since directly
  behind it the wall is hidden anyway. The value goes into a new attribute (`aA`) and the wall shader
  applies it.
  **Cost measured, not guessed:** the function runs in 5.3 ms over the real 11,529 wall vertices, against
  the ~40 s the block build already takes — 0.013%. Per frame the cost is **no new draw call**: one extra
  float attribute on one mesh and a multiply in the shader. The resulting distribution has the right shape
  for an occlusion: mean 0.896, with 41% of the wall in half-shade and 9.5% in a deep crevice, rather than
  an overall dimming. The first version got exactly that wrong — with a wide kernel 90% of the wall darkened
  and the effect became a grey filter, losing contrast instead of gaining it; the kernel was tightened until
  the distribution came out right.
- **The pace of the guided tour, measured and evened out (round 34).** Every flight of the tour carried a
  duration written by hand, whatever distance in scale it had to cover. I instrumented the simulator to
  record the scale at every 1/60 s step and measured the fourteen legs on which the tour changes zoom: the
  speed ranged from **0.074 to 0.808 decades of scale per second**, an **elevenfold** spread. The long
  dives raced and the short hops crawled. A **ceiling on zoom speed** of 0.42 decades/s went in, just above
  the measured median (0.332), so most legs are untouched and only the handful that were racing get reined
  in. The ceiling can **only lengthen** a flight, never shorten it: shortening would wreck the legs that
  are mostly a turn around the leaf, where the small change in scale is not what the flight is about. The
  result: among the zoom-dominated legs the spread fell from **3.9x to 2.3x**, and the fastest leg from
  0.808 to 0.48 decades/s. The tour grew 1.8 s longer, from 63.6 s to 65.4 s.
  There is also a cap: the ceiling may not stretch a flight beyond 2.5 times what it asked for. Without it,
  a pull-back such as "see a stoma" from inside a thylakoid, which crosses ~4.6 decades, would go from
  1.8 s to 11 s — no longer a flight but a wait. No leg of the guided tour reaches that cap; the most
  stretched one needs 1.9x. **This does not change the manual mouse-wheel zoom**, which does not go through
  these flights.
  It is worth saying what was **not** done: I meant to calibrate this from the classic paper on smooth
  zooming and panning (van Wijk and Nuij, 2003), but I could not read the text — the PDF redirects to an
  empty page. Since I did not read it, I did not cite it: the constant here comes from the median measured
  **in this project**, not from a number I could not check.
- **The zoom's goal: one value doing two jobs, and the sticking that caused (rounds 35 and 36).** Measuring
  the manual zoom in decades of scale per second, an **ordinary** wheel runs at a median of 0.788 with a
  peak of 1.435, but a wheel **spun hard** reached a median of 3.54 and a **peak of 8.05** — whole leaf to
  thylakoid membrane in about two seconds, five levels going by unread. Putting a speed limit on it looked
  simple. It was not: the limit **trapped the zoom into the cut face**, which is the sticking that had
  already been reported here. It was reverted, and the investigation found two causes, one inside the other.
  **The first: decisions made on the animation rather than on the request.** Three places asked "are we
  deep inside the cut?" by reading `view.L`, which is only where the animation has got to. A burst of
  notches lands in a single frame, so `view.L` has not moved at all when the question is asked. The
  deciding one ran every frame: with the threshold at -1.45 and the view starting at -1.4, the unlimited
  zoom reached ~-1.80 before the check and passed; limited, it moved 0.04, stopped at -1.44, and the cut
  mode dropped — the floor jumped to -2.85 and the view was stuck **for good**. All three now read the
  **asked-for** depth.
  **The second, deeper: `Lgoal` carried the request AND the permission in one value.** The permission moves
  while the scene streams in (the floor is -2.85 until the tissue block is built and -7.45 afterwards), so
  clipping the request against it **destroyed the request**, and nothing brought it back. An ordinary wheel
  hid this, because the next notches kept pushing the goal back down; a wheel in a burst spends everything
  in one frame and has nothing left to push with. That is why the view stopped at -6.00. There are now
  three values with separate jobs: the **request** (unclipped, bounded only by the absolute ends of the
  scale), what is **allowed** (derived every frame from the request and the floor, never stored), and where
  the **animation** has got to. When the block finishes building and the floor drops, the view **resumes on
  its own**, because the request was still there.
  **Measured result:** the hurried wheel goes from a peak of 8.05 to **2.40 decades/s**, a fall of 70%, and
  the ordinary wheel is untouched. The case that stopped at -6.00 now reaches **-7.45**, the floor of the
  scale. The path no longer depends on speed **by construction** rather than by lucky timing — which is why
  the frame budget of the fast-wheel test, which I expected to have to widen, **needed no change at all**.
- **A hexagonal grid read as a square one: 27% more stomata than the project said it drew (round 36).**
  During the general review the mesophyll panel gave the defect away by itself: it announces "in this block
  of 0.42 × 0.42 mm: ... 90 stomata", and 90 in 0.1764 mm² is **510 per mm²**, while the text of the lower
  face tells the user **~400 per mm², the value measured in Rangpur lime**. Both numbers are on the same
  page and they did not agree.
  There is a single cause, and it holds for the whole file: `jitterGrid` builds a **hexagonal** grid — its
  rows are `sp × 0.866` apart — but every conversion between spacing and density had been done as if the
  grid were **square**. On a hexagonal grid one cell takes `0.866 × sp²`, not `sp²`: the real density is
  **1.1547 times** the arithmetic. So the spacing of 47.4 µm, chosen from `0.9 / 47.4² = 400.6 per mm²`,
  actually drew 462 per mm². The same error was in the lower epidermis, where 16.5 µm came from
  `16.5² = 272 µm²` a cell (the area measured on fresh lemon leaves) but drew cells of 236 µm², 13% small.
  Fixed where the error actually was: the two grids derived from a **measured area or density** became
  50.9 µm (stomata) and 17.7 µm (abaxial epidermis). The file's other three grids — upper epidermis,
  palisade and spongy — were **left alone**, because there the spacing is the *cell width*, which on a
  hexagonal grid is `sp` itself: no conversion happens there, so there was no error.
  **Measured in the running model, before and after: 510 → 431 per mm² in the block**, with the interior of
  the grid now at `0.9 / (0.866 × 50.9²)` = **401 per mm²**, which is the measurement. The ~8% left over is
  an edge effect of a block only 420 µm across, which counts the rows at both ends — an artefact of
  counting, not of density. The stomatal index **does not move** under the correction (11.5%, inside the
  11.2-23.7% measured), because it is a ratio and both terms scaled by the same factor: that is why the
  error went unnoticed for so long. The code comments were rewritten with the 0.866 in them, so it does not
  come back.
- **An HTML tag showing up as text in the panel (round 37).** The user saw it on screen: in the "Cell wall"
  entry, an `<i>Citrus</i>` written out, tags and all. The cause is not an isolated slip: **the project has
  two text conventions, and they look alike.** The panels built in `src/main.js` go through a `tr` template literal
  and are real HTML, so `<i>` works there — four legitimate uses of it must stay. The cell entries, in
  `src/tissue.js` and `src/info.js`, are drawn with `esc()`, which **escapes HTML on purpose**, so that data
  text never becomes markup. A sentence copied from one side to the other carried the tag with it, and at
  the destination the tag became visible text.
  Fixed by dropping the tags: *Citrus* in plain text, which was already the convention in the rest of the
  file — the calcium oxalate crystal entry, just above, writes "the Citrus leaf" without italics. The four
  uses in `main.js` were left alone. One point needed care: **each key in `src/en.js` is the whole
  Portuguese sentence**, so changing only `tissue.js` would break the pairing and throw the sentence into
  the untranslated list; three places had to move together (the sentence, the key and the translation).
  Checked on the running page in both languages: no literal tag anywhere in the document and
  `__untranslated` at zero. The whole of `src/` was swept for other cases — there was exactly this one.
- **Anatomy of the section.** Thickness of ~250 µm (231 and 242 µm were measured in Rangpur lime),
  epidermis with idioblasts of calcium oxalate crystals just beneath it, two palisade layers, spongy layer with ~35% of air spaces and bundles with
  sheath and extensions. Apart from the thickness and the cuticle, these are typical values for *Citrus* leaves, not
  measurements of this species. The two palisade layers match what is described for *Citrus*, lemon included (two
  palisade layers; Gupta and Singh 2019) and pummelo (Tutushkina et al. 2025).
  **Source correction (round 24), and the correction of that (round 26):** this README said that "the two palisade
  layers and the ~8–10 spongy ones match those described in an orange tree (Tutushkina et al. 2025)". Round 24 called
  that wrong on three counts; **two of the three were themselves wrong, and the original sentence was right in
  substance**. What the paper says, verbatim, about the **'Uzbekistan' orange**: *"the palisade layer consisting of 2
  rows and the spongy layer being multi-layered (8–10 layers)"*. That is exactly what the model draws, and the
  original sentence holds. The round-24 mistake was reading only the first count in the paper: it gives **two**, in
  different passages, and the other is the **pummelo's**, with 2 palisade and **14 to 18 spongy layers**. The one part
  of the correction that still stands: **the paper studied no lemon at all** (the species are pummelo, 'Uzbekistan'
  orange and 'Medovka' mandarin), so the model's ~8–10 layers rest on an **orange tree**, not on a lemon leaf. The gap
  between 8–10 and 14–18 inside one paper shows how much the count varies between *Citrus* species, and no count was
  found for *C. limon* or for Rangpur lime.
- **Bundles cut lengthwise.** In the longitudinal section the vessels lie on their side, with simple perforations, as described
  in orange wood (Hassanpoor Tichi et al. 2020). In the midrib the vessel elements are ~200 µm long and the fibres ~700 µm:
  ~213 µm (Eromosele 2016, cited in the same paper) and 0.65–0.76 mm were measured in orange trees, but in the **trunk**; in the
  midrib of a leaf they may be shorter. The sieve plate is drawn as a single transverse wall. Woody plants have simple
  and compound plates, and the simple ones go with shorter sieve elements (Liesche et al. 2017); which kind *Citrus* has was not
  checked. The lengths of the sieve elements, companion cells and parenchyma, the width of the fibres and the
  pitch of the rings are estimates.
- **Cuticle.** Earlier versions drew it 3.5 µm thick. In greenhouse sour orange the upper one is ~1 µm, the thinnest of
  eight species; without its waxes, water crosses the isolated cuticle ~140 times faster (worked out from table 2 of Jetter
  and Riederer 2016). In 'Valencia' orange in full sun it is 1.7 to 1.9 times thicker than in protected leaves (Bernardi et
  al. 2026). The drawing uses 1.5 µm above and 1 µm below (an estimate). Other authors call it thick, without a measurement
  (Etxeberria et al. 2016). No measurement was found for Rangpur lime.
- **Cells and organelles.** For the leaf cells of *C. × limonia* only mean areas in section were found (palisade
  263 µm², spongy 518 µm²). Shape and arrangement follow published micrographs of 'Valencia' sweet orange (narrow, tightly
  packed palisade cells, smooth rounded cells in chains in the spongy layer, crystal idioblasts under the epidermis, oil
  cavity with several layers of epithelium, thin curved chloroplasts held against the wall) and of other plants. Sizes
  read from the figures are estimates: chloroplast ~5 × 3.5 × 1.5 µm, mitochondria ~0.7–1 µm. **The mesophyll wall is
  no longer an estimate (round 27):** the code used 0.32 µm (0.34 in the focal cell), and now uses **0.5 µm**, the
  value measured below. In mandarin
  (*C. reticulata*, one of the parents of Rangpur lime) electron microscopy measured a wall of 0.51 ± 0.07 µm, cytoplasm of
  0.173 ± 0.002 µm and chloroplasts 3.86 ± 0.17 µm long by 1.41 ± 0.10 µm thick (Tomás et al. 2013). The thickness of the chloroplast matches the model, and **the wall is now that measurement**, no longer a reading off
  a figure — worth noting that 0.51 µm is among the thickest walls of the fifteen species, which is exactly what the
  project says about CO₂ diffusion in *Citrus*, now in the drawing too; the measured length is shorter than the 5 µm of the drawing, but it was
  measured in section, and a random section crosses the plate off its middle, giving a length shorter than the real one.
  The same leaf is 200.7 ± 7.9 µm thick, with **two** palisade layers (55.7 µm) and a spongy layer of 128.7 µm: the two
  layers and the model's palisade-to-spongy proportion match that leaf, though the thickness used is that of Rangpur lime. The cell
  in focus is ~11 × 35 µm and has dozens of chloroplasts; the number comes from the geometry (how many fit along the
  wall). The vacuole is ~70–80% of the volume in leaves of barley and spinach. Adding up the cells of the tissue block
  (palisade in two layers, with ~50–60 chloroplasts per cell, and spongy with ~26), the model has ~1.5 to 2 million
  chloroplasts per mm² of leaf; over a blade of ~2,500 mm² that is a few billion. It is a count of the model, not a count
  in Rangpur lime. **Looked for in round 28 and not found:** no count of chloroplasts per cell in a *Citrus* leaf in
  a peer-reviewed paper. The ~50–60 per palisade cell that the model's geometry gives land on the figure usually
  quoted as typical for palisade cells in general, but that is a comfortable coincidence, not a source.
- **Path of CO₂ in the mesophyll.** *Citrus* leaves are thick, hypostomatous and compact, and the mesophyll conductance to
  CO₂ (from the air space to the chloroplast) is low: in sour orange (*C. aurantium*) low enough to limit photosynthesis at
  the CO₂ of the air (Loreto et al. 1992). Even in these leaves, the larger resistance is in the wet wall and the
  cytoplasm, not in the air spaces (Syvertsen et al. 1995, cited by Jifon and Syvertsen 2003). The cell panel explains
  this. In mandarin (*C. reticulata*), measured alongside fourteen other species, the mesophyll conductance was the lowest
  of all, and the anatomy explains it: the mesophyll wall is 0.51 ± 0.07 µm thick (the second thickest of the fifteen) and the
  chloroplasts cover only 0.32 ± 0.02 of the cell surface facing the air (S_c/S_m), the lowest coverage of the fifteen
  (Tomás et al. 2013, supplementary tables S4 and S5). Loreto et al. 1992 and Jifon and Syvertsen 2003 are still seen only as summaries.
- **Calcium and crystals.** In rough lemon (*C. jambhiri*), a close relative, large idioblasts lie just beneath the
  adaxial epidermis, some with calcium oxalate crystals, and smaller ones beneath the abaxial one; a crystal idioblast
  usually sits next to a crystal-free one rich in potassium. Calcium is kept mainly dissolved in the vacuoles of the
  palisade and spongy cells, and is low in the epidermis and the bundle sheath (Storey and Leigh 2004, by X-ray
  microanalysis). In the 3D block the crystals sit in rounded, colourless idioblasts just beneath
  the epidermis, at the top of the first palisade layer (~19 to 38 µm deep), and are seen through the epidermis on the
  first step; in the transverse section the idioblast shows in the same place, with a shorter palisade column below it.
  The smaller idioblasts beneath the abaxial epidermis and the potassium-rich neighbouring cells are not drawn.
- **Photosynthesis and drought in Rangpur lime.** In well-watered Rangpur lime seedlings ~8.3 µmol CO₂ m⁻² s⁻¹ and a
  stomatal conductance of ~0.17 mol m⁻² s⁻¹ were measured (Santana-Vieira et al. 2016, table 1; the table header gives
  another unit for the conductance, the caption gives this one). In drought, Rangpur lime avoids dehydration and keeps
  growing, but reaches the wilting point sooner than Sunki Maravilha mandarin, which tolerates dehydration. The morning
  panel uses the photosynthesis value; the curves of the day remain qualitative.
- **Rootstock, tristeza and sudden death.** Tristeza reached Brazil in the late 1930s and killed millions of orange
  trees grafted on sour orange; replacing sour orange with the tolerant Rangpur lime solved the problem, and in 2005 over
  85% of the country's ~200 million trees stood on it. Citrus sudden death, seen in 1999 in Minas Gerais, had killed ~1
  million orange trees by 2003. It strikes scions on Rangpur lime and Volkamer lemon; Cleopatra and Sunki mandarins and
  trifoliate orange appear tolerant. The rootstock shows a strong yellow stain in the phloem, and the phloem degenerates
  at the graft union. The CSDaV virus was found in 350 of 351 diseased trees and in none of 161 from disease-free areas
  (Maccheroni et al. 2005); it is the likely agent, without full proof. The 85% share is from 2005;
  after sudden death Swingle citrumelo gained ground, and by 2022 it was the main rootstock in São Paulo (Abrafrutas 2022).
- **The stepped cut** is a teaching device: in a real section each depth is a separate slice. The colours are also
  illustrative (the nucleus, for example, is transparent without a stain), and the movement of the organelles and the CO₂
  and O₂ markers are not to scale.
- **Cycle of the day.** The curves are qualitative. The midday depression has been described in orange and grapefruit
  trees; in orange trees in a subtropical climate the stomata open widest between 9:00 and 10:30 (Ribeiro and Machado
  2007). Much starch is used overnight in 'Valencia' orange trees in summer (Ribeiro et al. 2012, abstract), but the almost
  linear shape of the curve comes from *Arabidopsis*. How
  far *Citrus* stomata close at night varies: in sour orange they stayed closed in the dark, and in rough lemon
  (*C. jambhiri*) they opened for ~20 min every 60–85 min. No measurement was found for Rangpur lime. Rough lemon is the
  best reference available: like Rangpur lime, it is a hybrid of *C. reticulata* and *C. medica* (Curk et al. 2016).
  So Rangpur lime probably also loses some water at night (in C₃ and C₄ plants in general, 5–15% of daytime
  transpiration), but that is an inference: the project uses almost complete closure and does not show the periodic
  openings. The percentages in the control come from the model, not from measurements, and the size of the pore is
  approximate. **What closes the stomata at midday** now has measured support: in field-grown grapefruit and mandarin,
  leaf ABA did not explain stomatal regulation, and what drove the closing was the plant's hydraulics
  (Romero-Trigueros et al. 2021; the same work found grapefruit isohydric and mandarin anisohydric, yet
  isohydrodynamic). In a comparison of five Mediterranean tree crops, lemon was the first to stop increasing its sap
  flux as the air dried — at 2.88 ± 0.16 kPa of vapour pressure deficit, against 4.85 ± 0.22 for almond and
  4.28 ± 0.21 for olive — with the lowest measured maximum stomatal conductance (0.11 mol m⁻² s⁻¹) and the lowest
  plant hydraulic conductance (1.25 mol m⁻² s⁻¹ MPa⁻¹) of the group (Hernandez-Santana et al. 2023). NOTE: in that
  work **orange fell in the high group**, together with almond and olive, and among the three *Citrus* species the
  differences were not significant — so the low threshold belongs to lemon, not to "citrus". No measurement of this
  kind exists for Rangpur lime. This supports the panel text, not the shape of the curve: the day curves are still
  qualitative and symmetric about 13:00, and no measurement of morning/afternoon hysteresis in *Citrus* was found (the
  five-crop paper only says it discarded the afternoon data to avoid it, citing a study on olive).
- **Opened vein.** The arrangement (xylem toward the upper face, phloem toward the lower, sheath around) is that of a
  collateral bundle. No measurement was found for secondary veins of *Citrus*. In the petiole of Rangpur lime the
  xylem cell has a mean area of 399 µm² (~22 µm in diameter), and in lemon stems the vessels are 18–22 µm wide; since
  vessels taper toward the tip (in *Acer*, from 20–25 to 5–7 µm along the leaf), the ~8–14 µm used here are an
  interpolation. The sieve tubes (~5–6 µm) remain an estimate, at the narrow end of the general range of 5–20 µm. The
  dots of water and sucrose are far larger than the molecules, and the speed is not to scale (in the plant, xylem sap
  runs metres per hour, and phloem sap about one). In an orange leaf, a dye went from the blade to the petiole through the
  phloem at 3.9 ± 2.7 µm/s (~1.4 cm per hour), counting the time it took to enter it, far below the general value
  (Etxeberria et al. 2016).
- **Greening (HLB).** The bacterium *Candidatus* Liberibacter asiaticus lives in the sieve tubes. In orange and
  grapefruit flush, callose narrows the pores of the sieve plates: in orange the mean opening drops from ~265 nm (healthy)
  to ~130 nm (infected, no symptoms) and ~105 nm (with symptoms); the round forms of the bacterium, up to ~1 µm, cannot pass
  (Achor et al. 2020). In young 'Valencia' orange leaves, callose appears only in the phloem and rises together with
  starch; companion cells die before the sieve elements (Ma et al. 2022). In field leaves, replacement phloem takes up
  ~66% of the phloem width in 'Bearss' lemon and ~15% in 'Valencia', and the lemon stores little starch (Deng et al.
  2019). In the stem of diseased orange trees, the more callose deposits, the slower the phloem moves (Welker et al. 2022,
  abstract). Orange leaves with symptoms hold 3.1 times the starch of healthy ones, with less maltose and impaired starch
  breakdown (Fan et al. 2010). The yellow patches cross the veins and are uneven on the two sides of the leaf (Jackson,
  fact sheet 230). None of this was measured in Rangpur lime.
- **Section of the midrib.** Xylem and phloem lie in layers around a pith, inside an incomplete ring of fibres (Deng et al.
  2019, several *Citrus*); the bundle is also concentric in mandarin and pummelo (Tutushkina et al. 2025). **On a lemon leaf** (*C. limon*),
  the midrib and the petiole carry a collateral bundle **ring-shaped in cross-section** (Cheryatova and Makhova 2021,
  abstract): that is the shape the model draws, now with a source in the species itself and not only in relatives. In hybrids of *Poncirus* and *Citrus* the ring is more marked beneath and has wide gaps on both
  sides; the lower phloem is ~52–75 µm thick in a bundle of ~370–400 µm (Ammar et al. 2014). The drawing follows these
  proportions; that of Rangpur lime was not seen. The position of the narrow gaps is illustrative.
- **Greening in lemon trees and in Rangpur lime.** Greening affects orange trees, lemon trees and other *Citrus*. The 2026 survey by
  Fundecitrus found the disease in 48.08% of the orange trees of the citrus belt of São Paulo and Triângulo/southwest Minas Gerais (margin of
  1.08 points; 47.63% in 2025); the figure covers orange trees only. In Sicilian lemon 'Femminello', in São Paulo, the symptoms in
  diseased trees went from 11% of the canopy in 2017 to 64% in 2021 (Cifuentes-Arenas et al. 2022). Rangpur lime is a host of the
  bacterium and susceptible (Darolt et al. 2026, as a rootstock); in seedlings grafted with the bacterium it was classed as susceptible,
  less so than 'Valencia' orange (Kapourchali et al. 2026, preprint). The bacterium multiplied in all of 30 kinds of
  *Citrus*, with symptoms of varying strength (Folimonova et al. 2009, abstract). The exact look of a diseased leaf of Rangpur lime was not seen.
- **Section of the leaf with greening.** In sensitive *Citrus*, starch fills the palisade and the spongy tissue and, in the
  midrib, the parenchyma and the phloem, which collapses, with thick walls and callose (Deng et al. 2019). The colours, the
  amounts and the exact place of the grains (in the pith, for instance) are illustrative: in an unstained section callose
  would not be blue.
- **What is illustrative in the leaf with greening.** The exact pattern of the patches and of the yellow veins, the
  colours (bluish callose, magenta bacteria), the number of bacteria, the share of dead companion cells (75%), the pace
  of the sugar (12% of normal) and how much starch still drops at night. The gaps of the plates narrow to ~45%, in the
  proportion measured in orange. In the 3D chloroplast the grains grow less than 3 times, or they would go through the
  thylakoids. Replacement phloem, swollen parenchyma, disorganised thylakoids and a yellowed petiole are not drawn.
- **Chloroplast movement.** In weak light chloroplasts gather on the walls facing the light; in strong light they flee to
  the walls parallel to it. Avoidance depends on phototropin 2 and on short actin filaments that re-form at the
  chloroplast's leading edge (Kong et al. 2013). Speed is ~0.3–1 µm/min for accumulation and at most ~1–1.5 µm/min for
  avoidance (Wada 2016). Measured in Arabidopsis and ferns, not in *Citrus*. In the model, the three chloroplasts on the
  floor of each cell next to the cell in focus move to the foot of the side walls when the sun gets strong (between ~8
  and ~9 am) and return to the floor in the afternoon (between ~3 and ~4:30 pm), in weak light and in the dark; in
  Arabidopsis, in the dark, palisade chloroplasts sit on the lower wall (Wada 2016). The light threshold and the hours
  are choices of the model. The chloroplasts on the side walls, already parallel to the light, and those of the cell in
  focus do not move.
- **Thylakoids.** Dimensions measured by cryo-electron tomography in spinach: 5.1 nm membrane, 10.8 nm lumen, 3.2 nm gap
  between stacked thylakoids, 4–27 thylakoids per granum (mean 10), PSII at ~1,400/µm² and cytochrome b₆f at ~450/µm²,
  both only in the stacked membranes.
- **Excess light at midday.** Sun leaves of orange and grapefruit are saturated at ~600–700 µmol photons m⁻² s⁻¹, about
  a third of full sun; stomatal limitation stayed below 25%, that of other factors (heat and excess light)
  was above 40% in sunlit leaves, and the reversible photoinhibition of photosystem II was
  greater in sunlit leaves (Jifon and Syvertsen 2003, seen in summary). The role of zeaxanthin in getting rid of the
  excess as heat comes from the review by Demmig-Adams and Adams (1996), also seen only in summary. The midday text tells
  this; it was not measured in Rangpur lime.
- **Protons and ATP.** In the light the lumen stays between pH ~5.8 and 6.5, and not below ~5.8 under normal conditions
  (Kramer et al. 1999). With the stroma at pH ~8, the difference is ~2 units, that is ~100 times more H⁺, not 1,000 times.
  Part of the proton motive force is electric (a difference of charge across the membrane). The c₁₄ ring of ATP synthase
  was seen in spinach chloroplasts (Seelert et al. 2000): 14 H⁺ for every 3 ATP. Linear flow moves 12 H⁺ into the lumen
  per O₂ released (4 from water and 8 from the Q cycle, with 2 H⁺ per electron at cytochrome b₆f), which gives ~2.6 ATP
  for 2 NADPH. The Calvin cycle asks for 3 to 2, and cyclic flow around PSI covers the difference (Yamori, Makino and
  Shikanai 2016). This count is made from the stoichiometry, and was not measured in *Citrus*.
- **Calvin cycle.** The count of carbons, ATP and NADPH is the textbook one, without photorespiration, which has its own
  diagram. The circle is a diagram: in the stroma the enzymes are scattered. The steps of regeneration (several enzymes)
  appear as one.
- **Photorespiration.** The count (10 carbons go in, 9 return, 1 leaves as CO₂) is the textbook one, with all the glycerate
  back in the chloroplast. How much of it takes place is not shown. In *Citrus* the CO₂ compensation point, used as an
  estimate, was 4.8 Pa in 'Valência' orange, 5.8 Pa in 'Murcote' tangor and 5.4 Pa in 'Tahiti' acid lime.
- **Molecular complexes.** PSII, LHCII, cytochrome b₆f, PSI, ATP synthase (c₁₄ ring in chloroplasts) and RuBisCO have
  roughly correct sizes and positions (PSII and LHCII in the stacked grana, PSI and ATP synthase in the membranes facing
  the stroma), but the shapes are simplified (groups of spheres and cylinders), not atomic structures.

## Structure

```
index.html, style.css, favicon.svg
og-image.png       link preview image (1200 × 630), made by tools/og-card.html
src/main.js        single view, zoom, flights, panels, search, view link, test simulation
src/leafmodel.js   shape of the leaf, veins, glands (geometry in mm, also used in the section)
src/leaf.js        leaf scene: blade, winged petiole, twig, vein and epidermis shader
src/section.js     face of the panel sections: layers and cells of a fresh section, in a shader
src/tissue.js      3D tissue block (µm), cut in steps, and the palisade cell in focus
src/vein.js        opened secondary vein: xylem, phloem and what runs in them
src/cytosol.js     what surrounds the chloroplast: cytoplasm, mitochondria and neighbouring chloroplasts
src/gland.js       opened oil gland: epithelium, sheath and oil
src/under.js       underside: stomata and the gases that pass through them
src/scheme.js      what the two chemistry diagrams share (molecules, window, steps)
src/calvin.js      animated diagram of the Calvin cycle, with the carbon count
src/photoresp.js   animated diagram of photorespiration in the three organelles
src/backdrop.js    blurred foliage behind the leaf
src/day.js         time of day: light, stomata, starch, texts of each phase
src/cellgeo.js     cell geometry: outlines, walls, chloroplast plates, organelles
src/cellshaders.js painting of the cells and cut faces (wall, cytoplasm, chloroplast, nucleus)
src/plastid.js     shape of the chloroplast, the same in the cell and in the nanometre model
src/chloro.js      chloroplast and thylakoid membrane (nm), photosynthesis animation
src/info.js        texts on the species, the parts and the layers
src/i18n.js        language of the page; replaces each text with its translation
src/en.js          the English texts, under the Portuguese sentence
sources.en.html    "Data and sources" window, generated from this README
src/rng.js         pseudorandom numbers with fixed seeds (the same leaf every time)
tools/build-sources.ps1   generates the "Data and sources" window from the two READMEs
tools/og-card.html link preview card (photographed in a headless browser)
tests/             browser tests (Playwright)
```

## Data sources

| Data | Origin | Where it is used |
|---|---|---|
| Species, hybrid origin (*C. reticulata* × *C. medica*), common names and use as a rootstock | Pages listed in the Bibliography (Wikipedia, Citrus ID) | Opening panel |
| Size and proportion of the blade | A ruler on two leaves of a Rangpur lime identified by its fruit (95 × 45 and 82 × 40 mm); checked against a photograph by counting pixels | `src/leafmodel.js`, `src/leaf.js` |
| Shape of the blade and winged petiole | Botanical descriptions of *Citrus* (Citrus ID); the drawing is a **procedural model** | `src/leafmodel.js`, `src/leaf.js` |
| Brochidodromous venation and entire to slightly crenulate margin | Anatomy described for *Citrus* and Rutaceae; **procedural model** with fixed seeds | `src/leafmodel.js` |
| Spongy cells: ~35 × 19 µm (518 µm² of cross-section area; 9 layers) | Area measured on diploid Rangpur lime, 518 ± 32 µm² against 263 ± 10 µm² in the palisade (Allario et al. 2011); the layer count, 8–10, in *Citrus × limon* (Coutinho et al. 2026) | `src/tissue.js` |
| Cells of the lower epidermis: a 16.5 µm grid (stomatal index 11.6 %) | Stomatal index of 11.2–23.7 % and cells of 13.8–44.9 × 6.9–13.8 µm, on a fresh *C. limon* leaf (Ogundare and Saheed 2012) | `src/tissue.js` |
| Speed limit on the wheel: 2.4 decades/s | Measured: ordinary wheel 0.788 (peak 1.435), wheel spun hard 3.54 (peak 8.05 to 2.40) decades/s | `src/main.js` |
| Zoom goal kept apart from what is allowed (`Lwant` / derived) | The request is no longer clipped against a floor that moves while the scene streams in | `src/main.js` |
| Ceiling on zoom speed in flights: 0.42 decades/s | Measured on the guided tour itself: 14 legs, from 0.074 to 0.808 decades/s before the change | `src/main.js` |
| Contact occlusion on the wall, per vertex (attribute `aA`) | Baked in object space: 5.3 ms at build time, no new draw call | `src/cellgeo.js`, `src/tissue.js`, `src/cellshaders.js` |
| Blade opaque in natural light (no translucency drawn) | Transmittance of only 2% in the green (550 nm) on a mature orange leaf (Gausman et al. 1972) | `src/leaf.js` |
| Colour of the two faces of the blade (checked, not tuned) | RHS codes from two lemon cultivar descriptions: PP31769 (137A / 146C) and PP36742 (N137B / 143C) | `src/leaf.js` |
| Oil glands: 2 per mm² and 114–165 µm | Counted and measured on cleared leaves of 'Glueck' lemon (patent PP31769, text read) | `src/leafmodel.js`, `src/leaf.js`, `src/info.js` |
| Hexagonal grid: stomata at 50.9 µm (401/mm²) and abaxial epidermis at 17.7 µm (271 µm²/cell) | Converted with `0.866 × sp²`; read as a square grid before, it drew 462/mm² | `src/tissue.js` |
| Density and size of the stomata, width of the midrib and petiole, thickness of the blade | Measured in diploid Rangpur lime (Allario et al. 2011) | `src/under.js`, `src/leaf.js`, `src/leafmodel.js`, `src/section.js`, `src/tissue.js` |
| Hypostomatous leaf and epidermal cells | Studies of *Citrus* species (Sofiyanti et al. 2022) and measurements in *C. limon* (Ogundare and Saheed 2012) | `src/under.js` |
| Oil cavity: layers of epithelium and sheath | Description of *Citrus* (Turner and Lange 2015); look of the cells, micrographs of *Metrodorea nigra* (Machado et al. 2017) | `src/gland.js` |
| Optimum temperature of photosynthesis and CO₂ compensation point | Measured in three *Citrus* (Machado et al. 2005) | `src/day.js`, `README.en.md` |
| Carbons of photorespiration | Textbook values | `src/photoresp.js` |
| Layers of the section and thicknesses | Typical values of *Citrus* leaf anatomy, written from general knowledge; not measurements of this species. Cuticle: Jetter and Riederer 2016; Bernardi et al. 2026 | `src/section.js`, `src/tissue.js` |
| Shape and arrangement of cells and organelles | Micrographs of 'Valencia' sweet orange (Bernardi et al.), 3D reconstructions of rice (Oi et al.) and paradermal sections of grapevine (UC Davis); sizes estimated from the figures; **procedural model** | `src/tissue.js`, `src/cellgeo.js`, `src/cellshaders.js`, `src/plastid.js` |
| Thylakoids: thicknesses, size of the grana, helices, density and place of the complexes | Cryo-electron tomography of spinach (Wietrzynski et al. 2025) | `src/chloro.js` |
| Steps, stoichiometry and shape of the photosynthetic complexes | Textbook values; simplified shapes, not atomic structures | `src/chloro.js` |
| Lumen pH, c₁₄ ring, ATP per O₂ and cyclic flow | Kramer et al. 1999, Seelert et al. 2000 and Yamori et al. 2016 (summaries); ATP per O₂ calculated from the stoichiometry | `src/chloro.js`, `src/main.js` |
| Light saturation, photoinhibition and zeaxanthin at midday | Jifon and Syvertsen 2003; Demmig-Adams and Adams 1996 (summaries) | `src/day.js` |
| Low mesophyll conductance in *Citrus*; wall, cytoplasm and chloroplast measured in mandarin | Tomás et al. 2013 (read in part, with the supplementary tables); Loreto et al. 1992 and Jifon and Syvertsen 2003 (summaries) | `src/main.js`, `src/tissue.js` |
| Crystal idioblasts and distribution of calcium in the leaf | Storey and Leigh 2004 (rough lemon) | `src/tissue.js`, `src/info.js` |
| Photosynthesis and drought strategy of Rangpur lime | Santana-Vieira et al. 2016 | `src/day.js`, `src/info.js` |
| Tristeza, citrus sudden death and Rangpur lime's dominance as a rootstock | Maccheroni et al. 2005 (read in part); Abrafrutas 2022 | `src/info.js` |
| Number of chloroplasts in the leaf | Count of the model itself (cells of the block × area of the blade) | `src/main.js`, `src/tissue.js` |
| Cycle of the day: stomata, midday depression, starch | Ribeiro and Machado 2007; Ribeiro et al. 2012 (abstract); search summaries on gas exchange in *Citrus* and starch in *Arabidopsis*; qualitative curves | `src/day.js` |
| Stomatal closing at midday: hydraulics, not ABA; sensitivity to dry air | Romero-Trigueros et al. 2021 (grapefruit and mandarin); Hernandez-Santana et al. 2023 (lemon among five tree crops) | `src/day.js` |
| Areole size (0.25 mm = 16 per mm²) | Vein-islet number counted on a *Citrus limon* leaf (Gupta and Singh 2019); checked against orange and grapefruit (Sohi and Shri 2018) | `src/leafmodel.js`, `src/info.js`, `src/main.js` |
| Vein density and distance to the nearest vein | **Measured on the model itself**, and following from the areole size; the > 80% from minor veins is from Sack and Scoffoni 2013; no published value for *Citrus* was found | `src/leafmodel.js`, `src/info.js` |
| Opened vein: arrangement of tissues, widths, speeds | General knowledge of plant anatomy; vessels interpolated from the petiole of Rangpur lime (Allario et al. 2011); sieve tubes estimated; phloem speed in orange: Etxeberria et al. 2016; xylem speed from search summaries | `src/vein.js` |
| Greening (HLB): callose on sieve plates, starch, phloem death and regeneration | Achor et al. 2020; Ma et al. 2022; Deng et al. 2019 (read in part) | `src/main.js`, `src/vein.js` |
| Bundles cut lengthwise: perforations, length of vessels and fibres | Hassanpoor Tichi et al. 2020 (orange wood) and Liesche et al. 2017 (read in part); the rest, estimated | `src/section.js` |
| Section of the midrib: layers, ring of fibres, phloem; starch in the section of the diseased leaf | Deng et al. 2019; Ammar et al. 2014 (read in part) | `src/section.js`, `src/info.js` |
| Ring-shaped midrib bundle; anomocytic stomata; oil cavities in the palisade and the spongy mesophyll | Anatomical description of a fresh *Citrus limon* leaf (Cheryatova and Makhova 2021, abstract) | `src/section.js`, `src/gland.js`, `src/info.js` |
| Greening: how common it is, lemon trees and Rangpur lime | Fundecitrus 2026, Cifuentes-Arenas et al. 2022 and Darolt et al. 2026 (read in part); Kapourchali et al. 2026 and Folimonova et al. 2009 (abstracts) | `src/main.js` |
| Leaf with greening: starch (3.1×) and patches on the blade | Fan et al. 2010 (abstract); Jackson, fact sheet 230 (read in full) | `src/day.js`, `src/leaf.js` |
| Chloroplast movement with light | Wada 2016; Kong et al. 2013 (read in part) | `src/tissue.js` |
| Texts in Portuguese and English | Written for this project | `src/info.js`, `src/main.js`, `src/en.js` |

**Software:** Three.js r160 (MIT), included in `vendor/three/`.

## Bibliography

### On the species and the leaf

Pages found in web searches while the project was made. What came from them is descriptive (petiole narrowly or slightly
winged, margin, venation), taken from the summaries of those searches; the full texts were not read. The blade of
89.6 × 53.3 mm that was credited here to Rangpur lime has been removed: it belongs to acid lime (see "Shape and size of
the leaf", under "Precision"). Let it stand as a warning about using a search summary as a source. The size of the blade
now comes from a ruler, not from here.

- Kumari, S. et al. Morphological studies of acid lime (*Citrus aurantifolia* Swingle) genotypes of North Western
  regions of India. *Biological Forum — An International Journal*, 13(4), 2021 (read in part: it is the real origin of
  the values 89.60 and 53.26 mm, which this project used to credit to Rangpur lime).
  <https://www.researchtrend.net/bfij/pdf/169%20Morphological%20Studies%20of%20Acid%20Lime%20_Citrus%20aurantifolia%20Swingle_%20Genotypes%20of%20North%20Western%20Regions%20of%20India%20Shilpy%20Kumari.pdf>
- Rangpur lime. *Wikipedia*. <https://en.wikipedia.org/wiki/Rangpur_lime>
- Limes (Common). *Citrus ID*, USDA APHIS / ITP. <https://idtools.org/citrus_id/index.cfm?packageID=1179&entityID=8645>
- Qualitative tree and leaf characters of Rangpur lime strains (table). ResearchGate.
  <https://www.researchgate.net/figure/Qualitative-tree-and-leaf-characters-of-Rangpur-lime-strains_tbl1_320676089>
- Traband, R. C. et al. Exploring the phylogenetic relationship among *Citrus* through leaf shape traits: a
  morphological study on *Citrus* leaves. *Horticulturae*, 9(7), 793, 2023.
  <https://doi.org/10.3390/horticulturae9070793>
- Hirano, E. Relative abundance of stomata in *Citrus* and some related genera. *Botanical Gazette*, 92(3), 296–310,
  1931. <https://doi.org/10.1086/334198>

Read in full:

- Sofiyanti, N.; Wahyuni, P. I.; Iriani, D. Stomatal characteristics of 5 *Citrus* L. species (Rutaceae) from
  Pekanbaru, Riau Province. *Jurnal Biologi Tropis*, 22(1), 173–178, 2022. <https://doi.org/10.29303/jbt.v22i1.3100>
- Ogundare, C. S.; Saheed, S. A. Foliar epidermal characters and petiole anatomy of four species of *Citrus* L.
  (Rutaceae) in South-western Nigeria. *Bangladesh Journal of Plant Taxonomy*, 19(1), 25–31, 2012.
  <https://doi.org/10.3329/bjpt.v19i1.10938>
- Machado, E. C. et al. Respostas da fotossíntese de três espécies de citros a fatores ambientais. *Pesquisa
  Agropecuária Brasileira*, 40(12), 1161–1170, 2005. <https://doi.org/10.1590/S0100-204X2005001200002>
- Machado, S. R.; Canaveze, Y.; Rodrigues, T. M. Structure and functioning of oil cavities in the shoot apex of
  *Metrodorea nigra* A. St.-Hil. (Rutaceae). *Protoplasma*, 254(4), 1661–1674, 2017.
  <https://doi.org/10.1007/s00709-016-1056-x>
- Storey, R.; Leigh, R. A. Processes modulating calcium distribution in citrus leaves. An investigation using X-ray
  microanalysis with strontium as a tracer. *Plant Physiology*, 136(3), 3838–3848, 2004 (rough lemon; text read in
  full; the figures were not). <https://doi.org/10.1104/pp.104.045674>

Read in part:

- Allario, T. et al. Large changes in anatomy and physiology between diploid Rangpur lime (*Citrus limonia*) and its
  autotetraploid are not associated with large changes in leaf gene expression. *Journal of Experimental Botany*,
  62(8), 2507–2519, 2011 (abstract, methods, results and tables). In the tables, the headings of the 2x and 4x columns
  are swapped with respect to the article's own text; the text is followed here. **Checked again in round 31:** the swap
  explains, in one stroke, five independent reversals (blade thickness, stomata size and density, central vein diameter
  and SPAD greenness), agrees with the legend of Figure 1 ("Mature leaves of 4x ... are greener than 2x") and with the
  abstract, and follows the known pattern of polyploidy: tetraploids have larger cells and stomata and fewer stomata per
  area. Read that way, the column printed as "4x" is the diploid one — and it is the one the numbers used here come
  from. The paper carries no erratum or note about this. <https://doi.org/10.1093/jxb/erq467>
- Coutinho, Í. A. C. et al. A safer and more sustainable methodology for herbarium specimen rehydration in
  morphoanatomical studies. *Scientific Electronic Archives*, 19(5), 1–9, 2026 (abstract, methods and the
  anatomical description of *Citrus × limon*, read in the open PDF). A paper about preparation technique; it uses
  lemon as one of its model species and describes the leaf cross-section. The material is **herbarium-dried and
  rehydrated**: only counts and qualitative features are taken from it, not size measurements.
  <https://doi.org/10.36560/19520262249>
- Turner, G. W.; Lange, B. M. Ultrastructure of grapefruit secretory cavities and immunocytochemical localization of
  (+)-limonene synthase. *International Journal of Plant Sciences*, 176(7), 643–661, 2015.
  <https://doi.org/10.1086/682054>
- Catalano, C. et al. Xylem morphology influences lemon susceptibility to mal secco disease. *Plant Biology*, 27(7),
  1414–1419, 2025 (vessel diameters in stems). <https://doi.org/10.1111/plb.70096>
- Curk, F. et al. Phylogenetic origin of limes and lemons revealed by cytoplasmic and nuclear markers. *Annals of
  Botany*, 117(4), 565–583, 2016 (abstract only). <https://doi.org/10.1093/aob/mcw005>
- Santana-Vieira, D. D. S. et al. Survival strategies of citrus rootstocks subjected to drought. *Scientific Reports*,
  6, 38775, 2016 (abstract, introduction, part of the results and the tables). <https://doi.org/10.1038/srep38775>
- Deng, H. et al. Phloem regeneration is a mechanism for Huanglongbing-tolerance of 'Bearss' lemon and 'LB8-9' Sugar Belle
  mandarin. *Frontiers in Plant Science*, 10, 277, 2019 (first half). <https://doi.org/10.3389/fpls.2019.00277>
- Hassanpoor Tichi, A.; Khademieslam, H.; Rezanezhad Divkolae, M. Evaluation of physical, anatomical, and biometric
  characteristics of *Citrus sinensis* trees in longitudinal and transverse axes of stem. *BioResources*, 15(3), 5696–5709,
  2020 (read in part; cites Eromosele 2016 for the length of the vessels). <https://doi.org/10.15376/biores.15.3.5696-5709>
- Liesche, J. et al. Height-related scaling of phloem anatomy and the evolution of sieve element end wall types in woody
  plants. *New Phytologist*, 214(1), 245–256, 2017 (read in part). <https://doi.org/10.1111/nph.14360>
- Etxeberria, E. et al. The use of laser light to enhance the uptake of foliar-applied substances into citrus (*Citrus
  sinensis*) leaves. *Applications in Plant Sciences*, 4(1), apps.1500106, 2016 (results and part of the discussion).
  <https://doi.org/10.3732/apps.1500106>
- Gausman, H. W.; Cardenas, R.; Hart, W. G. Aerial photography for sensing plant anomalies. Agricultural
  Research Service, USDA, Weslaco, Texas; section 24 of a NASA proceedings, 1972 (read in full, 15 pages, open
  PDF at NTRS). It gives the reflectance, transmittance and absorptance spectra of a mature orange leaf, and the
  comparison between a young compact leaf and a mature spongy one. <https://ntrs.nasa.gov/citations/19720004624>
- Jetter, R.; Riederer, M. Localization of the transpiration barrier in the epi- and intracuticular waxes of eight plant
  species: water transport resistances are associated with fatty acyl rather than alicyclic components. *Plant Physiology*,
  170(2), 921–934, 2016 (sour orange; nearly the whole text). <https://doi.org/10.1104/pp.15.01699>
- Ribeiro, R. V. et al. Seasonal effects on the relationship between photosynthesis and leaf carbohydrates in orange
  trees. *Functional Plant Biology*, 39(6), 471–480, 2012 (abstract only). <https://doi.org/10.1071/FP11277>
- Ribeiro, R. V.; Machado, E. C. Some aspects of citrus ecophysiology in subtropical climates: re-visiting photosynthesis
  under natural conditions. *Brazilian Journal of Plant Physiology*, 19(4), 393–411, 2007 (first half).
  <https://doi.org/10.1590/S1677-04202007000400009>
- Welker, S. et al. Phloem transport limitation in Huanglongbing-affected sweet orange is dependent on phloem-limited
  bacteria and callose. *Tree Physiology*, 42(2), 379–390, 2022 (abstract only). <https://doi.org/10.1093/treephys/tpab134>
- Cheryatova, Yu. S.; Makhova, A. A. Anatomo-diagnostic traits of lemon leaves (*Citrus limon* (L.) Burm. f.).
  *Izvestiya Timiryazevskoy Selskokhozyaystvennoy Akademii*, (6), 14–21, 2021. Made on **fresh leaves of *Citrus
  limon*** from the S. I. Rostovtsev botanical garden. **Only the English abstract could be read:** the paper is in
  Russian and the PDF of the whole issue (9 MB) does not give up its Cyrillic text to the extractor, and there is no
  OCR on this machine. From the abstract: dorsoventral and hypostomatic leaf, anomocytic stomata, round lysigenous
  oil receptacles in the palisade and the spongy mesophyll, a collateral bundle ring-shaped in cross-section in the
  midrib and the petiole, and single rhomboid crystals plus druses of calcium oxalate. The abstract carries no
  numeric measurement. <https://doi.org/10.26897/0021-342X-2021-6-14-21>
- Ogundare, C. S.; Saheed, S. A. Foliar epidermal characters and petiole anatomy of four species of *Citrus* L.
  (Rutaceae) in South-western Nigeria. *Bangladesh Journal of Plant Taxonomy*, 19(1), 25–31, 2012.
  DOI 10.3329/bjpt.v19i1.10938. Read in full (open PDF at BanglaJOL). **Fresh** leaves; for *C. limon* it gives:
  epidermal cells 17.3–31.1 × 6.9–13.8 µm on the upper face and 13.8–44.9 × 6.9–13.8 µm on the lower one, stomata
  of 47.6–285.7 µm², a **stomatal index of 11.2 % to 23.7 %**, stomata "largely paracytic", no trichomes, prismatic
  crystals on both faces, and secretory cavities visible on the upper face and absent on the lower one.
  <https://www.banglajol.info/index.php/BJPT/article/view/10938>
- US plant patent PP36742, lemon tree: leaf colour in RHS codes, "Upper surface (adaxial): RHS N 137B (Green Group).
  Lower surface (abaxial): RHS 143C (Green Group)"; winged petiole RHS 137B, spine RHS N199A. Text read on Google
  Patents (US PP36742 P3); the USPTO PDF is a scan with no text layer.
  <https://patents.google.com/patent/USPP36742P3/en>
- Tutushkina, N. V.; Urazbaeva, K.; Chatchenko, A. Structural features of the leaf in some cultivated species of the
  genus *Citrus*. *Fundamental and Experimental Biology*, 30(2), 117–126, 2025 (PDF read; the values of the tables are
  images and could not be read). The species studied are **pummelo, 'Uzbekistan' orange and 'Medovka' mandarin**: there
  is no lemon. The text gives **two** layer counts, in separate passages: the 'Uzbekistan' orange's (2 rows of
  palisade and 8 to 10 spongy, the one the model uses) and the pummelo's (2 palisade, 14 to 18 spongy).
  <https://doi.org/10.31489/2025FEB2/117-126>
- Ammar, E.-D. et al. Differences in stylet sheath occurrence and the fibrous ring (sclerenchyma) between x*Citroncirus*
  plants relatively resistant or susceptible to adults of the Asian citrus psyllid *Diaphorina citri* (Hemiptera:
  Liviidae). *PLoS ONE*, 9(10), e110919, 2014 (abstract, part of the results and legends). <https://doi.org/10.1371/journal.pone.0110919>
- Achor, D. et al. Dynamics of *Candidatus* Liberibacter asiaticus movement and sieve-pore plugging in citrus sink cells.
  *Plant Physiology*, 182(2), 882–891, 2020 (abstract, introduction and results). <https://doi.org/10.1104/pp.19.01391>
- Ma, W. et al. Citrus Huanglongbing is a pathogen-triggered immune disease that can be mitigated with antioxidants and
  gibberellin. *Nature Communications*, 13, 529, 2022 (abstract and results). <https://doi.org/10.1038/s41467-022-28189-9>
- Fan, J. et al. Changes in carbohydrate metabolism in *Citrus sinensis* infected with '*Candidatus* Liberibacter
  asiaticus'. *Plant Pathology*, 59(6), 1037–1043, 2010 (abstract only). <https://doi.org/10.1111/j.1365-3059.2010.02328.x>
- Fundecitrus. *Citrus disease survey 2026: summary on greening*. Araraquara, August 2026 (title translated; the document is in Portuguese; read in part).
  <https://www.fundecitrus.com.br/wp-content/uploads/2026/08/Levantamento-de-doencas-2026_Resumo-greening.pdf>
- Cifuentes-Arenas, J. C. et al. Impacts of huanglongbing on fruit yield and quality and on flushing dynamics of Sicilian lemon
  trees. *Frontiers in Plant Science*, 13, 1005557, 2022 (read in part). <https://doi.org/10.3389/fpls.2022.1005557>
- Darolt, J. C. et al. Can an HLB-resistant interstock block the long-distance movement of '*Candidatus* Liberibacter
  asiaticus' within citrus trees? *Frontiers in Plant Science*, 17, 1733981, 2026 (read in part). <https://doi.org/10.3389/fpls.2026.1733981>
- Kapourchali, S. S. et al. Reaction of some commercial citrus genotypes to *Candidatus* Liberibacter asiaticus in Iran. *Research
  Square*, 2026 (preprint, not peer reviewed; abstract only). <https://doi.org/10.21203/rs.3.rs-8463450/v1>
- Folimonova, S. Y. et al. Examination of the responses of different genotypes of citrus to huanglongbing (citrus greening) under
  different conditions. *Phytopathology*, 99(12), 1346–1354, 2009 (abstract only). <https://doi.org/10.1094/PHYTO-99-12-1346>
- Jackson, G. *Citrus Huanglongbing (greening) (230)*. Pacific Pests, Pathogens & Weeds, 2020 (fact sheet, read in full).
  <https://apps.lucidcentral.org/ppp_v9/pdf/web_full/citrus_huanglongbing_greening_230.pdf>
- Maccheroni, W. et al. Identification and genomic characterization of a new virus (Tymoviridae family) associated
  with citrus sudden death disease. *Journal of Virology*, 79(5), 3028–3037, 2005 (abstract, introduction, methods and early results).
  <https://doi.org/10.1128/JVI.79.5.3028-3037.2005>
- Novas variedades de citros ganham espaço nos pomares paulistas. Abrafrutas, Feb. 2022 ('Swingle' citrumelo as the
  main rootstock in São Paulo).
  <https://abrafrutas.org/2022/02/novas-variedades-de-citros-ganham-espaco-nos-pomares-paulistas/>
- Hernandez-Santana, V. et al. Role of hydraulic traits in stomatal regulation of transpiration under different
  vapour pressure deficits across five Mediterranean tree crops. *Journal of Experimental Botany*, 74(15),
  4597–4612, 2023 (methods, results and captions; the per-species vein density values are only in a boxplot and could
  not be read). <https://doi.org/10.1093/jxb/erad157>
- Romero-Trigueros, C. et al. Isohydricity of two different *Citrus* species under deficit irrigation and reclaimed
  water conditions. *Plants*, 10(10), 2121, 2021 (abstract, results and captions; the diurnal curves are only in the
  figures). <https://doi.org/10.3390/plants10102121>
- Sack, L.; Scoffoni, C. Leaf venation: structure, function, development, evolution, ecology and applications in the
  past, present and future (Tansley review). *New Phytologist*, 198(4), 983–1000, 2013 (the passages on vein density
  and areoles were read). <https://doi.org/10.1111/nph.12253>
- Gupta, V.; Singh, V. Pharmacognostic studies of the leaves of *Citrus limon* Linn. *Journal of Pharmacognosy and
  Phytochemistry*, 8(4), 1758–1763, 2019 (PDF read: leaf microscopy and the table of leaf constants). The lemon
  vein-islet number came from it. **The stomata table in the same paper does not hold up** (more stomata on the upper
  face than on the lower, against its own text and against the *Citrus* leaf being hypostomatic); nothing about
  stomata was taken from it. <https://phytojournal.com/archives/2019/vol8issue4/PartAD/8-4-146-198.pdf>
- Sohi, S.; Shri, R. Comparative pharmacognostic evaluation of leaves of *Citrus sinensis* var. Jaffa and *Citrus
  paradisi* var. Redblush. *Pharmacognosy Communications*, 8(1), 43–48, 2018 (PDF read: table 5, the leaf constants,
  with the vein-islet and vein-termination numbers). <https://doi.org/10.5530/pc.2018.1.8>

### On the cells, the organelles and the thylakoids

Read (in full or in part) or with their figures examined while the project was made. No image was copied into the
project:

- Bernardi, L. G. P. et al. High environmental irradiance induces anatomical and ultrastructural damage in *Citrus*
  leaves. *Physiologia Plantarum*, 178(2), e70901, 2026 ('Valencia' sweet orange). <https://doi.org/10.1111/ppl.70901>
- Oi, T. et al. Three-dimensional ultrastructural change of chloroplasts in rice mesophyll cells responding to salt
  stress. *Annals of Botany*, 125(5), 833–840, 2020. <https://doi.org/10.1093/aob/mcz192>
- Wietrzynski, W. et al. Molecular architecture of thylakoid membranes within intact spinach chloroplasts. *eLife*,
  14, RP105496, 2025 (first third read). <https://doi.org/10.7554/eLife.105496>
- Lehmeier, C. et al. Cell density and airspace patterning in the leaf can be manipulated to increase leaf
  photosynthetic capacity. *The Plant Journal*, 92(6), 981–994, 2017 (*Arabidopsis*; figure 2 only).
  <https://doi.org/10.1111/tpj.13727>
- Paradermal sections of grapevine leaf. UC Davis. **Dead link:** as of December 2026 the host
  `labs.plb.ucdavis.edu` no longer exists (DNS failure, not a page that is down), and no archived copy of this
  URL was found in the Internet Archive. It is kept on record because it was consulted for the drawing of the
  paradermal section, but today it cannot be checked.
  <https://labs.plb.ucdavis.edu/rost/virtual%20grape%20dreamweaver/Leaves%20Tissues-More%20Pictures.htm>
- Wada, M. Chloroplast and nuclear photorelocation movements. *Proceedings of the Japan Academy, Series B*, 92(9),
  387–411, 2016 (first half). <https://doi.org/10.2183/pjab.92.387>
- Kong, S.-G. et al. Rapid severing and motility of chloroplast-actin filaments are required for the chloroplast avoidance
  response in *Arabidopsis*. *The Plant Cell*, 25(2), 572–590, 2013 (abstract, introduction and part of the results).
  <https://doi.org/10.1105/tpc.113.109694>

Seen only in search summaries, without reading the full text:

- Turner, G. W.; Berry, A. M.; Gifford, E. M. Schizogenous secretory cavities of *Citrus limon* (L.) Burm. f.
  and a reevaluation of the lysigenous gland concept. *International Journal of Plant Sciences*, 159(1), 75–88,
  1998. **Nothing beyond the title and the bibliographic record could be read.** The text is paywalled (the
  University of Chicago Press refuses automated access) and **not even the abstract is available**: Scilit
  records "No abstract available" and the Semantic Scholar API returns the record with no abstract. The citation
  was checked independently against Crossref and Semantic Scholar. It is listed because it is the source **on the
  species itself** for the schizogenous versus lysigenous dispute over the oil cavities, and because its title
  already states the authors' conclusion — but **the project uses nothing from its content**, and the gland panel
  was not changed because of it. <https://doi.org/10.1086/297523>

- US plant patent PP31769, 'Glueck' lemon (*Citrus limon*): leaf oil glands at 1–2 per mm² and 139.40 ± 25.72 µm in
  diameter, measured on cleared and stained leaves (diaphanization, cresyl violet); they are larger in the notches of
  the margin (275.22 ± 45.69 µm). Text read in full (the USPTO PDF is a scan with no text layer; the text is on Google
  Patents, US PP31769 P2). The model's gland density and diameter come from it. It also gives the leaf colour in RHS
  codes: "Dark green blades (RHS 137A) ... upper surface ... light green blades (RHS 146C) ... underside".
  <https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/PP31769>
- Winter, H.; Robinson, D. G.; Heldt, H. W. Subcellular volumes and metabolite concentrations in barley leaves.
  *Planta*, 191(2), 1993. <https://doi.org/10.1007/BF00199748>
- Winter, H.; Robinson, D. G.; Heldt, H. W. Subcellular volumes and metabolite concentrations in spinach leaves.
  *Planta*, 193(4), 530–535, 1994. <https://doi.org/10.1007/BF02411558>
- Evans, J. R. et al. The relationship between CO₂ transfer conductance and leaf anatomy in transgenic tobacco with a
  reduced content of Rubisco. *Australian Journal of Plant Physiology*, 21, 475–495, 1994 (chloroplasts along the
  walls exposed to air). <https://doi.org/10.1071/PP9940475>
- Jifon, J. L.; Syvertsen, J. P. Moderate shade can increase net gas exchange and reduce photoinhibition in citrus
  leaves. *Tree Physiology*, 23(2), 119–127, 2003. It cites Syvertsen et al. (1995): in *Citrus* leaves, diffusion
  through the air spaces is much easier than through the wall; and Sinclair and Allen (1982) and Syvertsen (1984): sun
  leaves are saturated at ~600–700 µmol m⁻² s⁻¹. <https://doi.org/10.1093/treephys/23.2.119>
- Demmig-Adams, B.; Adams, W. W. The role of xanthophyll cycle carotenoids in the protection of photosynthesis.
  *Trends in Plant Science*, 1, 21–26, 1996. <https://doi.org/10.1016/S1360-1385(96)80019-7>
- Ehrler, W. L. Periodic nocturnal stomatal opening of citrus in a steady environment. *Physiologia Plantarum*, 25(3),
  488–492, 1971. <https://doi.org/10.1111/j.1399-3054.1971.tb01478.x>
- Fernandez, O. et al. Leaf starch turnover occurs in long days and in falling light at the end of the day. *Plant
  Physiology*, 174(4), 2199–2212, 2017 (*Arabidopsis*). <https://doi.org/10.1104/pp.17.00601>
- Martins, M. C. M. et al. Feedback inhibition of starch degradation in *Arabidopsis* leaves mediated by trehalose
  6-phosphate. *Plant Physiology*, 163(3), 1142–1163, 2013. <https://doi.org/10.1104/pp.113.226787>
- Caird, M. A.; Richards, J. H.; Donovan, L. A. Nighttime stomatal conductance and transpiration in C₃ and C₄ plants.
  *Plant Physiology*, 143(1), 4–10, 2007. <https://doi.org/10.1104/pp.106.092940>
- Lechthaler, S. et al. Axial anatomy of the leaf midrib provides new insights into the hydraulic architecture and
  cavitation patterns of *Acer pseudoplatanus* leaves. *Journal of Experimental Botany*, 70(21), 6195–6201, 2019.
  <https://doi.org/10.1093/jxb/erz347>
- Speed of the sap in the xylem. Taiz et al., *Plant Physiology and Development*, topic 4.3 (website of the book).
- Borsuk, A. M. et al. Structural organization of the spongy mesophyll. *New Phytologist*, 234(3), 946–960, 2022.
  <https://doi.org/10.1111/nph.17971>
- Wang, H. et al. Molecular regulation of oil gland development and biosynthesis of essential oils in *Citrus* spp.
  *Science*, 383, 659–666, 2024. <https://doi.org/10.1126/science.adl2953>
- Kramer, D. M.; Sacksteder, C. A.; Cruz, J. A. How acidic is the lumen? *Photosynthesis Research*, 60, 151–163, 1999.
  <https://doi.org/10.1023/A:1006212014787>
- Seelert, H. et al. Proton-powered turbine of a plant motor (c₁₄ ring of spinach ATP synthase). *Nature*, 405, 418–419,
  2000. <https://doi.org/10.1038/35013148>
- Yamori, W.; Makino, A.; Shikanai, T. A physiological role of cyclic electron transport around photosystem I in
  sustaining photosynthesis under fluctuating light in rice. *Scientific Reports*, 6, 20147, 2016.
  <https://doi.org/10.1038/srep20147>
- Tomás, M. et al. Importance of leaf anatomy in determining mesophyll diffusion conductance to CO₂ across species:
  quantitative limitations and scaling up by models. *Journal of Experimental Botany*, 64(8), 2269–2281, 2013 (read in
  part, with supplementary tables S4 and S5, which carry the values for *Citrus reticulata*).
  <https://doi.org/10.1093/jxb/ert086>
- Loreto, F. et al. Estimation of mesophyll conductance to CO₂ flux by three different methods. *Plant Physiology*, 98,
  1437–1443, 1992 (names *Citrus aurantium* among those with very low conductance). <https://doi.org/10.1104/pp.98.4.1437>
- Syvertsen, J. P.; Lloyd, J. CO₂ assimilation of citrus leaves: from mesophyll conductance to gross primary
  productivity of trees in different climates. *Acta Horticulturae*, 416, 147–154, 1996.
  <https://doi.org/10.17660/ActaHortic.1996.416.17>

### To check the procedural models

These works were not consulted value by value while the project was made. They are classic references where the values of
the tissue, cell and photosynthesis models can be checked:

- Esau, K. *Anatomy of Seed Plants*. 2nd ed. Wiley, 1977.
- Evert, R. F. *Esau's Plant Anatomy*. 3rd ed. Wiley, 2006.
- Taiz, L.; Zeiger, E.; Møller, I. M.; Murphy, A. *Plant Physiology and Development*. 6th ed. Sinauer, 2015.
- Blankenship, R. E. *Molecular Mechanisms of Photosynthesis*. 2nd ed. Wiley-Blackwell, 2014.
- Nelson, N.; Ben-Shem, A. The complex architecture of oxygenic photosynthesis. *Nature Reviews Molecular Cell Biology*,
  5, 971–982, 2004.
- Kirchhoff, H. Structural changes of the thylakoid membrane network induced by high light stress in plant chloroplasts.
  *Philosophical Transactions of the Royal Society B*, 369, 2014.
- Ellis, R. J. The most abundant protein in the world. *Trends in Biochemical Sciences*, 4(11), 241–244, 1979.

## Licence

Developed by Daniel Hardt Lima • Co-author: Claude Opus 5.5  
<https://github.com/userhardt>

The original code and texts of this project are under the **MIT licence** (`LICENSE.txt`). Three.js is in
`vendor/three/LICENSE` (MIT). All the models (leaf, tissues, chloroplast and molecules) are generated by the code itself;
no third-party data are redistributed.
