# Design: one descent

The whole site is one place, not a set of pages. A single 3D world sits behind every page. Thousands of points of light form what the text is about: a water jet, a soil testing tripod, a solar field, a mine pit, the map of India. The page moves them as you scroll, and a click sends a shockwave through them. A steel auger is the one solid object. It enters at the top of the home page and drills through a cutaway core of the earth.

## Ideas taken from current work

| Source | What we use |
| --- | --- |
| [Emotion Agency, Codrops, December 2026](https://tympanus.net/codrops/2026/12/18/emotion-agency/) | One canvas for the whole site, page changes as movement inside it, real text kept in the page, colour change on form error and success, a quality governor for phones |
| [Igloo Inc, Awwwards](https://awwwards.com/igloo-inc-case-study.html) | Particles that form shapes tied to the content, an intro made in code instead of video |
| [The Spark, Codrops, January 2026](https://tympanus.net/codrops/2026/01/09/the-spark-engineering-an-immersive-story-first-web-experience/) | Each scene gets its own slice of the scroll, and wide scenes are recomposed for phones |
| [Adaptive pixel ratio, three.js forum](https://discourse.threejs.org/t/adaptive-pixel-ratio-on-phones-step-up-only-what-the-device-sustains/96534) | Start low on phones, step up only what the phone sustains |

## Base

- **Colour is depth.** Night teal at the surface, burnt umber in soil, violet in rock, bright aqua at the water. Text is always light, so it stays readable while the colour moves.
- **Orange** comes from the logo. It marks the one main action and the thing being worked on.
- **Type:** Anek, a variable font from India with a width axis. Headlines widen as they arrive, and labels widen under the pointer.
- **Scrolling** is the browser's own. Only the world is smoothed, so the page never feels stuck.

## Every part

| Part | Design |
| --- | --- |
| First load | Points gather into the company logo while a depth counter runs, then the logo bursts and the auger drops in. Once per visit, under three seconds, and a tap skips it |
| Background | Slow contour lines like a survey map, tinted by depth. Shockwaves bend them |
| Logo | Draws itself on load, a light runs across it on hover |
| Menu | Full screen on phones. Each line brings up its own shape |
| Scroll marker | A thin drill string at the edge, with a bit that turns as you scroll |
| Main button | A plate and a round drill bit. The bit spins on hover and bites on press |
| Headlines | Word by word, narrow to wide |
| Trust statement | Words light up as you scroll |
| Home services | One screen each, no video. The points become the job |
| Depth section | Stylised cutaway core with the auger drilling through it, a live depth counter and a jet of water at the end |
| Service films | Open from a slit like a scanner, then play |
| About us | A story in chapters, each with its own shape |
| Pick lists | The row lights up and the count bar rises from below |
| Form | Three short steps with the message building beside them |
| Form error | The field shakes and names the fix, and the world flushes red |
| Message sent | The message folds into a capsule that launches, then WhatsApp opens. The text says the message is ready there, because only the visitor can press send |
| Copy | The button answers in place |
| Page change | The points rush past, then settle into the next page |
| Page not found | The points form a hole with nothing in it |
| Crash | A plain screen with a reload button |
| Offline | A small notice until the connection is back |
| No 3D support | The same page on a tinted background |
| Reduced motion | No intro or drift. Shapes change without travelling |
| Pause button | In the footer. Stops all movement |
