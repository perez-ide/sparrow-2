import React from 'react'
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import {
  CinematicStage,
  IPhone16Pro,
  RealDashboardScreen,
  RealInsightsScreen,
  StudioTopHeadline,
} from '../components/Primitives'
import { MOTION } from '../constants'

export const Scene4CheckAndInsights: React.FC = () => {
  const frame = useCurrentFrame() // 0..195
  const { fps } = useVideoConfig()

  const enterSpring = spring({
    frame,
    fps,
    config: MOTION.springChassis,
  })
  const exitProgress = interpolate(frame, [172, 195], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  })
  // Smoothly lift phone higher during bottom-sheet interactions (0..126), then settle to 400 for Insights
  const sheetLift = interpolate(frame, [10, 24, 116, 132], [0, -75, -75, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  })
  const phoneY =
    interpolate(enterSpring, [0, 1], [1700, 400]) +
    sheetLift +
    interpolate(exitProgress, [0, 1], [0, 1500])

  // Beat 1 (12..64): "Something look wrong?" Check Sheet on RealDashboardScreen
  const checkEnter = spring({
    frame: Math.max(0, frame - 14),
    fps,
    config: MOTION.springSnappy,
  })
  const checkExit = interpolate(frame, [56, 66], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  })
  const checkSheetProgress = Math.max(0, checkEnter - checkExit)

  // Beat 2 (68..124): "Categorise transfer" Sheet on RealDashboardScreen
  const catEnter = spring({
    frame: Math.max(0, frame - 70),
    fps,
    config: MOTION.springSnappy,
  })
  const catExit = interpolate(frame, [114, 124], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  })
  const categoriseSheetProgress =
    frame >= 66 && frame < 126 ? Math.max(0, catEnter - catExit) : 0

  const adebayoTagged = frame >= 94 ? 'Family & Friends' : null

  // Beat 3 (126..195): Switch inside iPhone to RealInsightsScreen (v2/src/app/(tabs)/insights.tsx)
  const showInsights = frame >= 126
  const insightsChartSpring = spring({
    frame: Math.max(0, frame - 128),
    fps,
    config: MOTION.springGentle,
  })

  return (
    <CinematicStage lightProgress={1} volumetricIntensity={0.3}>
      {frame < 66 ? (
        <StudioTopHeadline
          y={205}
          fontSize={58}
          enterFrame={2}
          words={[
            { text: 'Catches' },
            { text: 'unusual', accent: true },
            { text: 'debits' },
          ]}
        />
      ) : frame < 126 ? (
        <StudioTopHeadline
          y={205}
          fontSize={58}
          enterFrame={66}
          words={[
            { text: 'Tags' },
            { text: 'transfers' },
            { text: 'in' },
            { text: 'one' },
            { text: 'tap', accent: true },
          ]}
        />
      ) : (
        <StudioTopHeadline
          y={205}
          fontSize={64}
          enterFrame={126}
          words={[{ text: 'Now' }, { text: 'free', accent: true }]}
        />
      )}

      <IPhone16Pro translateY={phoneY}>
        {!showInsights ? (
          <RealDashboardScreen
            moneyLeft={46000}
            dailySafeSpend={3800}
            activeDaysCount={30}
            checkSheetProgress={checkSheetProgress}
            categoriseSheetProgress={categoriseSheetProgress}
            noticeResolved={frame >= 62}
            adebayoTaggedCategory={adebayoTagged}
          />
        ) : (
          <RealInsightsScreen chartProgress={insightsChartSpring} />
        )}
      </IPhone16Pro>
    </CinematicStage>
  )
}
