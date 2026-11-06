/**
 * Sparrow Mascot Pose Registry & Onboarding Bank Directory
 * Every onboarding screen uses a distinct full-body mascot WITH FEET
 * (except hatching, which is inside the speckled egg).
 * The cropped waist-up 'curious' mascot is reserved for resting on top of the Dashboard Hero Card.
 */

export const MASCOT = {
  /** Splash Screen (0.1): Peeking up from the bottom edge */
  splashPeek: require('../../assets/mascot/splash-peek.png'),

  /** Dashboard Hero Card Perch: Cropped at waist, looking down with receipt in beak */
  curious: require('../../assets/mascot/curious.png'),

  /** Welcome Slide 1: Cheerful waving chick (with foot) */
  wave: require('../../assets/mascot/wave.png'),

  /** Welcome Slide 2: Chick hatching in speckled eggshell */
  hatching: require('../../assets/mascot/hatching.png'),

  /** Welcome Slide 3: Singing chick with musical notes & receipt (with feet) */
  music: require('../../assets/mascot/sticker-music.png'),

  /** Sign Up / Consent: Studious sitting chick reading paper (with feet) */
  peekDesk: require('../../assets/mascot/peekdesk.png'),

  /** Bank Selection: Standing thoughtful chick with hand on chin (with feet) */
  thoughtful: require('../../assets/mascot/thoughtful.png'),

  /** Connect Bank Step 1: Standing front-facing chick with receipt (with feet) */
  standingFront: require('../../assets/mascot/standing-front.png'),

  /** Connect Bank Step 2: Blushing excited chick with stars (with feet) */
  stickerStar: require('../../assets/mascot/sticker-star.png'),

  /** Connect Bank Step 3: Fierce protective guard chick filtering emails (with feet) */
  stickerGuard: require('../../assets/mascot/sticker-guard.png'),

  /** Connect Bank Step 4: Happy dancing/waving chick with receipt (with feet) */
  stickerDance: require('../../assets/mascot/sticker-dance.png'),

  /** Waiting for First Alert: Sleepy/patient standing chick with receipt (with feet) */
  sleepy: require('../../assets/mascot/sticker-sleepy.png'),

  /** Celebration: Celebrating chick with confetti & wings raised (with feet) */
  celebrate: require('../../assets/mascot/sticker-celebrate.png'),

  /** Extra unique poses with feet for insights & cards */
  stickerLove: require('../../assets/mascot/sticker-love.png'),
  stickerSad: require('../../assets/mascot/sticker-sad.png'),
  standingAngle: require('../../assets/mascot/standing-angle.png'),
  standingSide: require('../../assets/mascot/standing-side.png'),
  front: require('../../assets/mascot/standing-front.png'),
  shy: require('../../assets/mascot/hatching.png'),
} as const

export type MascotPose = keyof typeof MASCOT
