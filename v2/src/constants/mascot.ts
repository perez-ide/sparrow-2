/**
 * Sparrow Mascot Pose Registry & Onboarding Bank Directory
 * Every onboarding screen uses a distinct full-body mascot WITH FEET
 * (except hatching, which is inside the speckled egg).
 * The cropped waist-up 'curious' mascot is reserved for resting on top of the Dashboard Hero Card.
 */

export const MASCOT = {
  /** Splash Screen (0.1): Peeking up from the bottom edge */
  splashPeek: require('../../assets/mascot/splash-peek.webp'),

  /** Dashboard Hero Card Perch: Cropped at waist, looking down with receipt in beak */
  curious: require('../../assets/mascot/curious.webp'),

  /** Welcome Slide 1: Cheerful waving chick (with foot) */
  wave: require('../../assets/mascot/wave.webp'),

  /** Welcome Slide 2: Chick hatching in speckled eggshell */
  hatching: require('../../assets/mascot/hatching.webp'),

  /** Welcome Slide 3: Singing chick with musical notes & receipt (with feet) */
  music: require('../../assets/mascot/sticker-music.webp'),

  /** Sign Up / Consent: Studious sitting chick reading paper (with feet) */
  peekDesk: require('../../assets/mascot/peekdesk.webp'),

  /** Bank Selection: Standing thoughtful chick with hand on chin (with feet) */
  thoughtful: require('../../assets/mascot/thoughtful.webp'),

  /** Connect Bank Step 1: Standing front-facing chick with receipt (with feet) */
  standingFront: require('../../assets/mascot/standing-front.webp'),

  /** Connect Bank Step 2: Blushing excited chick with stars (with feet) */
  stickerStar: require('../../assets/mascot/sticker-star.webp'),

  /** Connect Bank Step 3: Fierce protective guard chick filtering emails (with feet) */
  stickerGuard: require('../../assets/mascot/sticker-guard.webp'),

  /** Connect Bank Step 4: Happy dancing/waving chick with receipt (with feet) */
  stickerDance: require('../../assets/mascot/sticker-dance.webp'),

  /** Waiting for First Alert: Sleepy/patient standing chick with receipt (with feet) */
  sleepy: require('../../assets/mascot/sticker-sleepy.webp'),

  /** Celebration: Celebrating chick with confetti & wings raised (with feet) */
  celebrate: require('../../assets/mascot/sticker-celebrate.webp'),

  /** Extra unique poses with feet for insights & cards */
  stickerLove: require('../../assets/mascot/sticker-love.webp'),
  stickerSad: require('../../assets/mascot/sticker-sad.webp'),
  standingAngle: require('../../assets/mascot/standing-angle.webp'),
  standingSide: require('../../assets/mascot/standing-side.webp'),
  front: require('../../assets/mascot/standing-front.webp'),
  shy: require('../../assets/mascot/hatching.webp'),
} as const

export type MascotPose = keyof typeof MASCOT
