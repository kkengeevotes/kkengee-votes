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
  image: "parts/cat_face_transparent.png",
  x: 0,
  y: -0.25,
  size: 3.4,
};

// The parts that fall, in the order they fall.
// speed = how fast it falls (units per second). Bigger = harder.
export const PARTS = [
  { key: "leftEye",       label: "Left eye",       image: "parts/left_eye.png", x: -0.62, y: 0.05, size: 0.49, speed: 2.6 },
  { key: "rightEye",      label: "Right eye",      image: "parts/right_eye.png", x: 0.62, y: 0.05, size: 0.49, speed: 1.2 },
  { key: "nose",          label: "Nose",           image: "parts/nose.png", x: 0.0, y: 0.33, size: 0.17, speed: 1.9 },
  { key: "leftWhiskers",  label: "Left whiskers",  image: "parts/left_whiskers.png", x: -1.12, y: 0.45, size: 0.21, speed: 2.3 },
  { key: "rightWhiskers", label: "Right whiskers", image: "parts/right_whiskers.png", x: 1.12, y: 0.45, size: 0.21, speed: 1.6 },
  { key: "mouth",         label: "Mouth",          image: "parts/mouth.png", x: 0.0, y: 0.6, size: 0.79, speed: 2.2 },
];
// Want fewer or more parts? Remove or copy a line. Each needs its own "key".
// (Built-in drawings exist only for the keys above, so new parts need an image.)

// How players stop a falling part
export const CONTROLS = {
  blink: true,        // blink both eyes to stop a part (camera mode only)
  tap: true,          // tap the screen or press Space (always used without camera)
  blinkClosed: 0.5,   // how closed the eyes must be to count as a blink (0 = open, 1 = shut)
  blinkOpen: 0.3,     // eyes must open past this again before the next blink counts
  graceMs: 600,       // ignore blinks for this long after a new part starts falling
};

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
