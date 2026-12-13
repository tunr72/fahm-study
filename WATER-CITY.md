# Water city

Open **الكتب التفاعلية → ادخل المدينة**, **مدينة فهم** in a lesson, or **شاهد داخل المدينة** in a PDF example.

Ten linked districts cover the headwaters, reservoir/dam, section park, flow controls, stilling basin, urban drainage, farms, aquifer/wells, weather station, and scale-model laboratory. All nineteen existing calculators remain available in the city drawer. Results update the selected installation and numeric readout; charts, assumptions, source links, comparison snapshots, source images and voice tutoring reuse the existing workbench. The existing flat lab and source books remain accessible.

The scene uses original procedural geometry and the project's procedural PBR material maps and locally stored CC0 photographic concrete/ground maps from Poly Haven. Three.js BufferGeometryUtils is from the already-installed Three.js dependency under its MIT license. Static opaque meshes are batched by material; vegetation/rocks are instanced. Detailed experiment geometry is generated for the current calculator. Morning, sunset, storm particles, groundwater cutaway, keyboard/orbit/touch navigation, camera height/building guards, quality controls, reduced animation, optional locally synthesized ambience, a mini-map and district labels are included. No remote asset/CDN service is required.

Source channel examples with recognized geometry load dimensional parameters into Manning; source narrative and page references remain visible. Other examples open the corresponding subject and explicitly request entering the actual problem inputs. Their original source-specific 3D diagrams remain available in the book. The city is schematic at the urban scale: drainage flooding, coupled reservoir-channel-groundwater dynamics, transport, water treatment and unsteady groundwater are not solved. Exact supported calculations remain distinguished from environmental animation.

Visual scope: an interactive procedural educational city. It does **not** reproduce AAA photogrammetry, production art, animation or the visual fidelity of Red Dead Redemption 2. That fidelity requires a separate detailed art/asset production effort. The city does not claim that its ambient particles are CFD.

Validation: `node scripts/check-water-city.mjs` checks 30 finite spatial states, ten district mappings, all nineteen calculators, seven section shapes, three weather modes, groundwater toggling, thirteen book mappings, source seeding and disposal. Existing simulator/source/diagram/experiment checks pass. A real Chromium browser test with locally fulfilled requests verifies all district controls, live edits, weather, cutaway, quality, labels, reduced motion, library, old lab compatibility, source example seeding and return. Responsive layout is tested at 834×1112; this is viewport emulation, not a physical iPad performance guarantee. Optional microphone/provider calls are not exercised.

The normal loopback preview was unavailable under the current Windows isolation; browser testing used Playwright request fulfillment from the same local files instead. The preview routing difference is test-only and no application security policy was changed.

## November 6 upgrade

`water-city-detail.js` adds lazy district detail and distance culling, industrial rails/stairs/gauges/valves/drainage, world-scaled UVs, a gradient sky, gradual weather lighting and wetness, and photographic maps. Assets and source URLs/checksums are recorded in `dist/assets/water-city/credits.json`. Texture loading is guarded against disposal; missing photo assets retain procedural materials.

`city-learning.js` supplies seven guided comparisons with predictions and explicit before/after results. The city includes search across all existing books/lessons/source entries, view modes, label collision avoidance, collapsible settings and a resume action. Whitelisted city preferences and exercise progress are included in the existing backup format. Voice receives the current location, original example, calculation, reference A and scenario; no automatic model-controlled parameter changes are enabled.

The baseline source is preserved at commit `5beb7b3fb9c33735483f2f63bb83d1f458b79ede` and an external source ZIP. `city-upgrade-validation.json` records matching before/after conditions and measurements. Median requestAnimationFrame intervals were 6.2 ms before and 6.3 ms after; control-station draw calls rose from 108 to 155 with additional details. These are headless desktop observations, not GPU timings or physical iPad guarantees. An external standalone HTML comparison report embeds original screenshots from the same camera.

## Groundwater placement correction

Darcy, storage, well and wellfield result geometry now stays below the surface and is visible only in the aquifer cutaway. Generic above-ground result bars are no longer used for groundwater modules. Entering this district reveals the local cutaway automatically; leaving it restores the surface. The terrain shader opens only the aquifer plot instead of hiding the whole city. Layer faces, subsurface casing and saturated-zone geometry are illustrative; computed heads keep the source problem's datum. CPU assertions verify all four result bounds below ground and hide/show behavior; browser checks cover automatic reveal, module changes, cover toggling and iPad viewport.
