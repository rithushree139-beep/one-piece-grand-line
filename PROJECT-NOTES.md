# Interaction and verification notes

The design goal was a single journey through the guide. The first version used a separate compass illustration and a projected route. After feedback asking for connected 3D motion, the same WebGL compass now travels from the intro to the homepage and then docks in the header. The dock returns to the selected location.

- A desktop capture showed a sailing ship overlapping the fixed header during scrolling. A scissor region now clips the models below navigation while a separate camera layer keeps the compass visible. Check midway between Story Arcs and Devil Fruits.
- The first frame of the ship showed the sails edge-on. An oblique starting angle shows the sails and hull together. Check both 390 × 844 and 1366 × 800.
- A filtered Logia list initially left a Paramecia model in view. The viewer now selects from the active family and hides previous and next controls if there is one model.
- Check visuals with animations on. For reproducible interaction tests, the Playwright suite uses instant section jumps. Reduced motion is exercised at the phone viewport. These checks are Chromium emulations, not physical device benchmarks.
- Both the story ship and fruit viewer use the same showcase class. Scope viewer changes to the fruit section and test an empty search with the story ship still visible. Drive the cards and model selector from the same filtered fruit IDs.
- A crew table alone omitted the Straw Hat Pirates. Reconcile character affiliations with group records and explicitly test both directions, including featured profiles. Test the archive with external images blocked, and use distinct page URLs for each viewport to avoid reusing a previous filter selection.
