# History of the measurements and corrections

[Versão em português](HISTORICO.md)

How each value of Lemon Leaf came to be what it is, with the errors found along the way. The texts are the ones that were in
the "Accuracy" section of the [README](README.en.md), unchanged; only what holds today stayed there. The "rounds" are the
stages of the project's review, in order. A number that appears here may have changed since: where they differ, the README holds.

## December 2026: the zoom and the sources

- **The zoom enters the cell under the cursor.** Before, wherever the cursor was in the block, the view went to the same
  palisade cell, in the middle. Now any palisade column, spongy cell or pair of guard cells opened by the cut can be the
  cell in focus. From the sections and from the lower face you reach a cell at the same point of the leaf.
- **The view at rest crept along the section.** With the section on and the centre of the view away from the middle of the
  blade, it moved by itself: 4.4 mm in 12 s in the longitudinal section, in a field of 0.63 mm. The point of the blade was
  looked for straight down, not along the normal of the leaf.
- **Sources replaced.** Out went a news item from Abrafrutas (Swingle citrumelo as the main rootstock), replaced by two papers
  that say so of new nursery plants, not of the orchards; a table on ResearchGate that was never opened; and a UC Davis page
  that went offline, replaced by two microtomography papers.
- **The colour of the leaf was measured again**, with the RGB values kept in the README. The earlier comparison did not keep
  its numbers.
- **Chloroplasts of the guard cells: from 12 to 6 per cell.** The 12 came from a general review, and the project said there was
  no count in *Citrus*. There is one, in lemon, uncertain, but it points to fewer.
- **The search answers to Enter in Safari's engine too**, and repeats a term already searched for.

## Review rounds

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
  2,482 mm² of blade): **9.8 mm of vein per mm² of leaf**, excluding the midrib — some 24.5 m of vein in one
  leaf (without the free endings it would be 8.0 mm/mm² and some 20 m). Of that total, **93% comes from the small veins
  that close the areoles or end inside them**, which matches the general rule that minor
  veins account for more than 80% of the total vein length in angiosperms (Sack and Scoffoni 2013). The mean distance
  from a point of the blade to the nearest vein is 0.04 mm, and 98.4% of the blade lies within 0.2 mm of a vein. The exceptions are two thin strips where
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
  boxplot; the text gives only the almond figure (11.51 mm/mm²), higher than all the others. So the 9.8 mm/mm²
  describes the drawing, and what supports it is the count of areoles and of free endings, not a direct measurement of density.
- **The cells of the lower epidermis were too small, and what showed it was the stomatal index (round 29).**
  Ogundare and Saheed (2012) measured, on **fresh** leaves of *Citrus limon*, a **stomatal index of 11.2 % to 23.7 %**
  — the proportion of stomata to stomata plus epidermal cells, which is a ratio and so depends on neither
  magnification nor calibration. The model gave **7.0 %**: with the 12.5 µm grid, 6,400 cells per mm², less the
  ~16.5 % dropped around the stomata, give 5,343 cells against 400.6 stomata. Outside the band. **What was wrong
  was the size of the cells, not the number of stomata:** the 400 per mm² is a measurement on Rangpur lime, the very
  species modelled, and pushing it to 674 just to close the sum would contradict the most direct measurement the
  project has. The grid went from 12.5 to **16.5 µm**, the smallest correction that puts the model inside the band:
  3,066 cells per mm² and an **index of 11.6 %**. The change agrees, independently, with the cells the same paper
  measured on the lower face (13.8–44.9 × 6.9–13.8 µm): 272 µm² a cell. **As a bonus the upper face was
  checked:** the cells measured there are 17.3–31.1 × 6.9–13.8 µm, and its grid, hexagonal, is 17 µm, or ~250 µm² a cell,
  the same in the 3D block and in the section. (The 16.5 µm of the lower face come from a square-grid sum; in the hexagonal
  grid of the drawing the same area takes 17.7 µm.)
  The abaxial epidermis panel used to say "smaller cells": that was corrected, because the measurement shows they
  are not smaller than those above, they are more variable.
- **The colour of the two faces, checked against lemon cultivar descriptions (round 29).** Cultivar descriptions
  record leaf colour as RHS chart codes, which are standardised colour chips. Two independent lemon patents give
  nearly the same thing. The 'Glueck' one (*Citrus limon*): *"Dark green blades (RHS 137A) are found on the upper
  surface and light green blades (RHS 146C) are found on the underside"*. PP36742: *"Color: Upper surface (adaxial):
  RHS N 137B (Green Group). Lower surface (abaxial): RHS 143C (Green Group)"*. **The model was not tuned to them —
  it was checked against them, and it passed.** Reading the rendered pixels of the blade (not the shader albedo,
  because an RHS chip describes the leaf *as it looks*): the less lit tip of the upper face falls between
  the two upper chips (137A and 137B), and the middle is lighter. In the middle of the lower face, against chip 143C, the
  red is identical and the green is three points of 255 away. Nothing was changed. (The RGB values of that reading were not
  kept in this text and have not been measured again.) **Caveat:** the RGB values of the chips come from a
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
  the ~40 s the block build took when this was measured — 0.013% (with a GTX 1650 SUPER card it takes ~3 s). Per frame the cost is **no new draw call**: one extra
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
  empty page. Since I did not read it, I did not use it: the constant here comes from the median measured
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
  epidermis with idioblasts of calcium oxalate crystals just beneath it and smaller ones on the lower one, two palisade
  layers, spongy layer with ~29% of air spaces (28 to 29% were measured in Rangpur lime; Allario et al. 2011) and cells of
  ~500 µm² in section, and bundles with a sheath. The extensions of the sheath up to both epidermises, in the larger veins
  of the section, are an estimate: none of the sources read describes them in *Citrus*, and the 3D block does not draw
  them. Beside the midrib, the palisade and the spongy layer thin out over its side; the shape of that passage is an estimate
  too. Apart from the thickness and the cuticle, these are typical values for *Citrus* leaves, not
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
  found for Rangpur lime. One for *Citrus × limon* turned up later: 8 to 10 layers (Coutinho et al. 2026).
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
  (palisade in two layers, with ~50–60 chloroplasts per cell, and spongy with ~83), the model has ~1.5 to 2 million
  chloroplasts per mm² of leaf; over a blade of ~2,500 mm² that is a few billion. It is a count of the model, not a count
  in Rangpur lime. **Looked for in round 28 and not found:** no count of chloroplasts per cell in a *Citrus* leaf in
  a peer-reviewed paper. The ~50–60 per palisade cell that the model's geometry gives land on the figure usually
  quoted as typical for palisade cells in general, but that is a comfortable coincidence, not a source.
  In the drawing they cover ~60% of the wall. In mandarin the chloroplasts cover 0.32 of the surface facing the air (Tomás
  et al. 2013): the two measures are not the same, but the drawing may have too many chloroplasts, and the panel says so.
- **Rootstock, tristeza and sudden death.** Tristeza reached Brazil in the late 1930s and killed millions of orange
  trees grafted on sour orange; replacing sour orange with the tolerant Rangpur lime solved the problem, and in 2005 over
  85% of the country's ~200 million trees stood on it. Citrus sudden death, seen in 1999 in Minas Gerais, had killed ~1
  million orange trees by 2003. It strikes scions on Rangpur lime and Volkamer lemon; Cleopatra and Sunki mandarins and
  trifoliate orange appear tolerant. The rootstock shows a strong yellow stain in the phloem, and the phloem degenerates
  at the graft union. The CSDaV virus was found in 350 of 351 diseased trees and in none of 161 from disease-free areas
  (Maccheroni et al. 2005); it is the likely agent, without full proof. The 85% share is from 2005;
  after sudden death Swingle citrumelo gained ground, and by 2022 it was the main rootstock in São Paulo (Abrafrutas 2022).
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
