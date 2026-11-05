/**
 * reduceMotion hook — Sparrow v2
 * 
 * DESIGN.md §4.1 & §7.3 & §8 accessibility rules:
 * - If the user has `reduce-motion` enabled on the device,
 *   all session-transition animations fade with `fadeIn150` instead of `springGentle`.
 * - Reduce-motion: `fadeIn150`, no bob, no ambient motion.
 * - Mascot bob cancelled on blur.
 * - Every spring/slide replaced with `fadeIn150` — never removes the transition.
 */
import { useWindowDimensions } from 'react-native'

export function useReduceMotion() {
  // In a real Expo project, this would use the system reduce-motion setting:
  // const [reduceMotion] = useState(
  //   () => !NavigationExperiment.reduceMotionEnabled && 
  //         reduceMotionEnabled()
  // )
  // For now, we detect via the Dimensions API or a default.
  // The actual system check would be: 
  //   'reduce-motion' in window && window.matchMedia('(prefers-reduce-motion: reduce)').matches
  // 
  // Since we can't access window in RN, we'll pass this from the app root
  // or use a default of false for the initial build.
  // 
  // TODO: Integrate with expo-modules or native reduce-motion detection.
  // For this token-first build, we default to based on a prop or expo config.
  return false // Will be overridden by App.js when Clerk/Sensors are integrated
}

/* End of reduceMotion.js */