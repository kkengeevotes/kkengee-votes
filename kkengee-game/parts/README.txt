Put your own cat pictures in this folder.

Suggested file names (any names work, as long as config.js matches):
  head.png
  left-eye.png
  right-eye.png
  nose.png
  left-whiskers.png
  right-whiskers.png
  mouth.png

Tips
- Use PNG with a transparent background.
- Crop tight around each part (no big empty borders), because x / y in
  config.js is the CENTER of the picture.
- The head should have NO eyes, nose, whiskers or mouth — those fall in during the game.
- About 300–600 px wide is plenty. Smaller files load faster on phones.
- "left" and "right" mean as seen on the screen.

Then open config.js and change   image: null   to   image: "parts/head.png"  (etc).
