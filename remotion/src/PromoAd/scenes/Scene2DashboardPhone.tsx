import React from 'react'
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import {
  CinematicStage,
  IPhone16Pro,
  RealDashboardScreen,
  StudioTopHeadline,
} from '../components/Primitives'
import { MOTION } from '../constants'

export const Scene2DashboardPhone: React.FC = () => {
  const frame = useCurrentFrame() // 0..210
  const { fps } = useVideoConfig()

  // Phone rises from bottom on entry (0..32) and slides down cleanly at exit (186..210)
  const enterSpring = spring({
    frame,
    fps,
    config: MOTION.springChassis,
  })
  const exitProgress = interpolate(frame, [186, 210], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  })
  const phoneY =
    interpolate(enterSpring, [0, 1], [1750, 410]) +
    interpolate(exitProgress, [0, 1], [0, 1480])

  // Money left to spend counter & 30-day cycle matrix fill
  const countProgress = interpolate(frame, [18, 70], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  })
  const easedCount = 1 - Math.pow(1 - countProgress, 3)

  // Bank dropdown opens at frame 102..168, filtering GTBank then back to Combined
  const bankDropdownOpen = frame >= 102 && frame < 166
  const isGtbankSelected = frame >= 128 && frame < 158

  const moneyLeft = isGtbankSelected
    ? 31500
    : Math.round(interpolate(easedCount, [0, 1], [142000, 46000]))
  const dailySafeSpend = isGtbankSelected
    ? 2625
    : Math.round(interpolate(easedCount, [0, 1], [9400, 3800]))

  const activeDaysCount = Math.round(
    interpolate(frame, [16, 68], [0, 30], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  )

  return (
    <CinematicStage lightProgress={1} volumetricIntensity={0.28}>
      {/* Top Minimalist Kinetic Copy in Dark Negative Space Above Phone (like vid1/thumb_06) */}
      {frame < 102 ? (
        <StudioTopHeadline
          y={205}
          fontSize={58}
          enterFrame={4}
          words={[
            { text: 'And' },
            { text: 'your' },
            { text: 'daily' },
            { text: 'safe' },
            { text: 'spend?', accent: true },
          ]}
        />
      ) : (
        <StudioTopHeadline
          y={205}
          fontSize={58}
          enterFrame={102}
          words={[
            { text: 'Every' },
            { text: 'bank.' },
            { text: 'Always', accent: true },
            { text: 'clear.', accent: true },
          ]}
        />
      )}

      {/* Giant 884px Titanium iPhone 16 Pro showing the 100% Real DashboardScreen UI */}
      <IPhone16Pro translateY={phoneY}>
        <RealDashboardScreen
          moneyLeft={moneyLeft}
          dailySafeSpend={dailySafeSpend}
          activeDaysCount={activeDaysCount}
          bankDropdownOpen={bankDropdownOpen}
          selectedBankLabel={
            isGtbankSelected ? 'GTBank · 4417' : 'Combined (2 banks)'
          }
        />
      </IPhone16Pro>
    </CinematicStage>
  )
}
