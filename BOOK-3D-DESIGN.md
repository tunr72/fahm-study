# Physical textbook

## Realistic model revision

The user now explicitly prefers lifelike model quality over the earlier ink and paper treatment. Keep the physical textbook, serif lesson typography, and controls, while changing the scientific objects to concrete #a1a39a, wet earth #69482b, stone #747769, vegetation #455b29, steel #a6b1b4 and water #6fadb1. Use local, seamless 512px albedo/normal/roughness maps, physical glass and water, image-based studio reflections, and warm directional light. Reduce blown-out illumination and remove solid black mesh outlines.

The model is the focal point. Open in a closer view of the right page, with whole-book and reading views one click away. Natural terrain uses irregular ridges, pebbles and a river surface, while the laboratory channel uses actual walls, metal rails, ruler ticks and a reflective water surface. Geometry and lighting carry realism; do not add unrelated interface decoration. Label measurements as educational examples and preserve all SI computations and saved progress.

The reference explicitly specifies an open hardback on a desk. The subject is CE341 water resources, and the main task is reading, predicting, then manipulating a raised technical illustration.

Palette: paper #fff9e9, ink #26342f, cloth #d8b45e, bookmark #4778ad, desk #b9b4a4, water #42a6c7. IBM Plex Sans Arabic carries controls, Noto Naskh Arabic (system fallback Amiri/serif) carries editorial lesson headings and printed text. No new external font dependency.

Layout: full-viewport world, printed lesson on left leaf, pop-up on right leaf; bottom floating navigation. Reading zoom preserves HTML controls projected onto the page. A separate accessible reading view remains available.

    [ close / book title                         ]
       open hardback on a softly lit matte desk
       [ lesson / predict / flap ] [ raised model ]
       [ contents | previous | play | next | view ]

The physical book is the memorable element. Page stacks, cloth texture, blue ribbon, warm blind-shaped light and ink outlines have meaning in the user's reference. Camera movement answers a user action. Automatic demos are opt-in. Reduced motion disables flips and automatic camera paths; manual exploration remains usable. All 118 existing lessons retain their source references and SI calculators; there is no API requirement for the built-in collection.
