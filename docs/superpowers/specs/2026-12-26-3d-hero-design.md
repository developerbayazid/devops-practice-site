# 3D hero and interactivity

## Why
Make the site look modern and feel interactive, while still explaining how a
deploy works.

## Goals
- The hero diagram becomes a Three.js scene: You → DNS → load balancer →
  EC2 A / EC2 B, plus S3. Drag to rotate slightly, hover or tap a part to read
  what it does, "Send request" to watch one travel there and back.
- In "How a request travels", the camera moves to the part for each step.
- GSAP polish: headline reveal, cards that tilt on hover, smoother section
  transitions.

## Non-goals and anti-goals
- No new colors and no new page text beyond the 3D controls.
- No React wrapper for Three.js.
- Not a failure mode we accept: slower first paint, hijacked scrolling on
  phones, or motion for visitors who ask for reduced motion.

## Constraints
- Normal Next.js server build (PM2 behind Nginx). Light and dark themes.
- Three.js loads after the text. The flat SVG diagram shows until then, and
  stays if WebGL is unavailable.

## Approaches
1. **3D diagram (picked):** biggest change, keeps the teaching content.
2. Flat diagram plus 3D background: safer, but mostly decoration.
