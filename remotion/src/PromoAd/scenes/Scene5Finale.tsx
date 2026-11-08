import React from 'react'
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { CinematicStage } from '../components/Primitives'
import { FONTS, MOTION } from '../constants'

export const Scene5Finale: React.FC = () => {
  const frame = useCurrentFrame() // 0..135
  const { fps } = useVideoConfig()

  // Beat 1 (0..42): "Install" -> "Now." (Directly modeled on vid1/thumb_15..16)
  const word1In = spring({
    frame,
    fps,
    config: MOTION.springSnappy,
  })
  const word2In = spring({
    frame: Math.max(0, frame - 14),
    fps,
    config: MOTION.springSnappy,
  })
  const beat1Opacity = interpolate(frame, [0, 5, 34, 42], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  })

  // Beat 2 (40..135): Iconic Brand Lockup (Directly modeled on vid1/thumb_18 & vid2/thumb_19)
  const lockupSpring = spring({
    frame: Math.max(0, frame - 40),
    fps,
    config: MOTION.springChassis,
  })
  const mascotBounce = spring({
    frame: Math.max(0, frame - 48),
    fps,
    config: { mass: 0.85, stiffness: 210, damping: 14 },
  })
  const platformsIn = spring({
    frame: Math.max(0, frame - 58),
    fps,
    config: MOTION.springGentle,
  })

  return (
    <CinematicStage lightProgress={1} volumetricIntensity={0.45}>
      {/* Beat 1 (0..42): Center-stage kinetic words */}
      {frame < 44 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 24,
            opacity: beat1Opacity,
          }}
        >
          <span
            style={{
              fontFamily: FONTS.sans,
              fontWeight: 500,
              fontSize: 80,
              letterSpacing: -2.4,
              color: '#FFFFFF',
              transform: `translateY(${interpolate(word1In, [0, 1], [30, 0])}px)`,
              opacity: word1In,
            }}
          >
            Try it
          </span>
          <span
            style={{
              fontFamily: FONTS.serif,
              fontWeight: 700,
              fontSize: 84,
              letterSpacing: -2,
              color: '#F5A623',
              transform: `translateY(${interpolate(word2In, [0, 1], [30, 0])}px)`,
              opacity: word2In,
            }}
          >
            now.
          </span>
        </div>
      )}

      {/* Beat 2 (40..135): Final Brand Lockup (sparrow. + perched mascot + Android / Apple / Web icons) */}
      {frame >= 40 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: lockupSpring,
            transform: `scale(${interpolate(lockupSpring, [0, 1], [0.88, 1])})`,
          }}
        >
          {/* Lockup Row: Perched Mascot + sparrow. wordmark */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              position: 'relative',
            }}
          >
            <Img
              src={staticFile('mascot/curious.png')}
              style={{
                width: 190,
                height: 140,
                objectFit: 'contain',
                marginBottom: -6,
                transform: `translateY(${interpolate(mascotBounce, [0, 1], [40, 0])}px) scale(${mascotBounce})`,
              }}
            />

            <div
              style={{
                fontFamily: FONTS.sans,
                fontWeight: 800,
                fontSize: 132,
                letterSpacing: -4.5,
                lineHeight: 1,
                color: '#FFFFFF',
                textShadow: '0 20px 60px rgba(0,0,0,0.5)',
              }}
            >
              sparrow<span style={{ color: '#F5A623' }}>.</span>
            </div>
          </div>

          {/* Platform Icons Row (Android + Apple + Web Laptop — exact match to vid1/thumb_18.jpg) */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 44,
              marginTop: 42,
              opacity: platformsIn,
              transform: `translateY(${interpolate(platformsIn, [0, 1], [20, 0])}px)`,
            }}
          >
            {/* Android Icon */}
            <svg width="52" height="58" viewBox="0 0 24 24" fill="#FFFFFF">
              <path d="M17.6 9.48l1.84-3.18c.16-.31.04-.69-.26-.85a.637.637 0 0 0-.83.22l-1.88 3.24a11.463 11.463 0 0 0-8.94 0L5.65 5.67a.643.643 0 0 0-.87-.2c-.28.18-.37.54-.22.83L6.4 9.48A10.78 10.78 0 0 0 1 18h22a10.78 10.78 0 0 0-5.4-8.52zM7 15.25a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5zm10 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5z" />
            </svg>

            {/* Apple Icon */}
            <svg width="48" height="56" viewBox="0 0 384 512" fill="#FFFFFF">
              <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z" />
            </svg>

            {/* Web Laptop Icon */}
            <svg width="58" height="52" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.78)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="12" rx="2" />
              <line x1="2" y1="20" x2="22" y2="20" />
            </svg>
          </div>

          {/* Live Web App Pill */}
          <div
            style={{
              marginTop: 34,
              padding: '12px 28px',
              borderRadius: 999,
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              border: '1.5px solid rgba(255, 255, 255, 0.2)',
              fontFamily: FONTS.sans,
              fontWeight: 500,
              fontSize: 24,
              letterSpacing: -0.3,
              color: 'rgba(255, 255, 255, 0.88)',
              opacity: platformsIn,
            }}
          >
            sparrow-budget.vercel.app
          </div>
        </div>
      )}
    </CinematicStage>
  )
}
