# CE341 unified simulator

Open **الكتب التفاعلية → افتح المختبر الشامل**, or **المحاكي الشامل** inside a chapter. The nineteen modules cover channel geometry, energy, transitions, momentum, Manning, numerical GVF, hydraulic jumps, composite roughness, rainfall, frequency, losses, water balance, evaporation, Darcy flow, storage, wells, wellfield superposition, similarity and dimensional groups.

Calculations are deterministic and run locally without an API key. Source references and assumptions are in `dist/content/simulator-sources.json`, mapped to the thirteen supplied books and their lessons. The library retains access to all existing source examples, exercises and figures. Default numbers are educational inputs; they are not claimed as verbatim PDF examples. Source example values remain unchanged.

The 3D renderer illustrates the current calculation. Channel cross-section dimensions and Thiessen cells are geometric; channel length and particles are illustrative. Numerical GVF uses RK4, compresses longitudinal distance visually, and stops near critical conditions instead of crossing hydraulic jumps. Numeric charts retain actual axes. Groundwater and hydrology scenes are schematic; exact results are displayed separately. Methods merely named in the PDFs without full equations remain available as readings. This is an educational CE341 workbench, not a CFD or unsteady groundwater solver.

Source conventions checked explicitly: corrected velocity-head loss for Example 1.7, depth-based loss for Example 1.8, total-duration W convention versus phi, model/prototype similarity ratios, SI/day conversion for groundwater, and exact parabolic arc length as an additional geometric calculation.

`fahm-water-simulator-v1` stores per-module inputs and one reference snapshot A, locally in the browser. The existing backup export/import includes that state through a whitelist sanitizer. It contains no API key. Voice uses the existing optional tutor and receives current inputs, computed results and source assumptions; a live microphone/provider session was not exercised during validation.

Validation: `node scripts/check-water-simulator.mjs` checks 107 default/mode/geometry states plus independent PDF calculations, uniform GVF, conservation, invalid inputs and state isolation. Existing source-diagram, source-example, experiment, open-channel, popup-model and training checks pass. Browser checks cover all nineteen modules, comparison/restore, invalid inputs, library navigation, Thiessen and iPad layout.
