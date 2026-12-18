// =====================================================================
//  CAT FACE CHALLENGE — SETTINGS
//  This is the only file you need to edit to change the cat.
// =====================================================================
//
//  HOW POSITIONS WORK
//  - 0, 0 is the point between the player's eyes.
//  - 1 unit = the distance between the player's two outer eye corners.
//  - x: negative = left, positive = right (as seen on screen).
//  - y: negative = up,   positive = down.
//
//  USING YOUR OWN PICTURES
//  1. Make each part a PNG with a transparent background, cropped tight
//     around the part (no big empty borders).
//  2. Put the files in the "parts" folder.
//  3. Change   image: null   to   image: "parts/your-file.png"
//  4. Adjust x, y and size until it looks right.
//     Tip: open  kkengeevotes.com/cat-game/?layout  to see every part in its
//     correct place without playing.
//
//  - image: null  → uses the built-in cartoon drawing.
//  - size         → width of your picture in units (height follows the
//                   picture's own shape). Ignored for the built-in drawing.
//  - x, y         → where the CENTER of the picture goes when placed perfectly.
// =====================================================================

// The head that covers the player's face from the start.
export const HEAD = {
  image: null,          // e.g. "parts/head.png"
  x: 0,
  y: 0.05,
  size: 3.1,
};

// The parts that fall, in the order they fall.
// speed = how fast it falls (units per second). Bigger = harder.
export const PARTS = [
  { key: "leftEye",       label: "Left eye",       image: null, x: -0.5,  y: 0.0,  size: 0.4,  speed: 2.6 },
  { key: "rightEye",      label: "Right eye",      image: null, x:  0.5,  y: 0.0,  size: 0.4,  speed: 1.2 },
  { key: "nose",          label: "Nose",           image: null, x:  0.0,  y: 0.53, size: 0.4,  speed: 1.9 },
  { key: "leftWhiskers",  label: "Left whiskers",  image: null, x: -0.97, y: 0.8,  size: 1.2,  speed: 2.3 },
  { key: "rightWhiskers", label: "Right whiskers", image: null, x:  0.97, y: 0.8,  size: 1.2,  speed: 1.6 },
  { key: "mouth",         label: "Mouth",          image: null, x:  0.0,  y: 0.92, size: 0.42, speed: 2.2 },
];
// Want fewer or more parts? Remove or copy a line. Each needs its own "key".
// (Built-in drawings exist only for the keys above, so new parts need an image.)

// Scoring
export const SCORING = {
  // How far off (in units) a part can be before it scores 0 points.
  maxMiss: 0.6,
  // Closer than this = "Spot on!"
  spotOn: 0.08,
  // Closer than this = "A bit high/low", further = "Way too high/low"
  close: 0.25,
  // Ratings, checked from top to bottom: first one the score reaches wins.
  ratings: [
    { min: 90, text: "Purrfect cat! 😻" },
    { min: 70, text: "Cool cat 😺" },
    { min: 50, text: "Silly kitty 😹" },
    { min: 30, text: "Confused cat 🙀" },
    { min: 0,  text: "Picasso cat 🎨" },
  ],
};

// Text and links
export const SITE = {
  homeUrl: "/",
  watermark: "kkengeevotes.com",           // printed on saved photos
  photoFileName: "kkengee-cat.png",
  shareText: "Try it at kkengeevotes.com",
};
