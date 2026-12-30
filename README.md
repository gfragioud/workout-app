# Bar and floor

A home strength trainer for abs, upper and lower back, push-ups and pull-ups. You need a pull-up bar, a dumbbell or kettlebell, and a sturdy chair.

It is a plain web app with no build step and no dependencies. Installed on a phone, it works offline.

- `plan.js`: exercises, the four sessions, and the rules that move your targets
- `figure.js`: the animated figure and every pose
- `app.js`, `style.css`: screens, timers, voice and saving
- `sw.js`: offline support

Run it with `python3 -m http.server` and open http://localhost:8000. Check the training rules with `node --test` (Node 22 or later).

## Put it on your phone

Serve the folder from any static host over HTTPS, open it in Chrome and choose "Add to Home screen". GitHub Pages works, from Settings > Pages > Deploy from a branch, but on a free account the repository must be public first.

Progress lives in the browser. Use Progress > Copy backup to move it to another phone, then paste it at the bottom of the setup screen there.

The Archivo font is under the SIL Open Font License, in `archivo-LICENSE.txt`.
