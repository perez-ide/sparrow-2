import React from 'react'
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { CinematicStage } from '../components/Primitives'
import { FONTS, MOTION } from '../constants'

export const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  // Phase 1 (0..72): Bright clean studio stage ("Who's tracking your Naira..." -> "right now?")
  // Phase 2 (72..150): Radial dark studio gradient wipe ("What if it was just handled?")
  const darkWipe = interpolate(frame, [68, 92], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  })

  // Dramatic scale-down ease-out on opening phrase (directly from vid1/thumb_01..02)
  const phrase1Spring = spring({
    frame,
    fps,
    config: { mass: 0.9, stiffness: 170, damping: 22 },
  })
  const phrase1Scale = interpolate(phrase1Spring, [0, 1], [4.2, 1])
  const phrase1Blur = interpolate(frame, [0, 12], [18, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  })
  const phrase1Opacity = interpolate(frame, [0, 6, 34, 40], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  })

  // Phrase 2 (36..72): "right now?" + floating blurred-to-sharp Nigerian bank debit alerts
  const phrase2Spring = spring({
    frame: Math.max(0, frame - 36),
    fps,
    config: MOTION.springSnappy,
  })
  const phrase2Scale = interpolate(phrase2Spring, [0, 1], [2.4, 1])
  const phrase2Opacity = interpolate(frame, [35, 41, 68, 76], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  })

  // Phrase 3 (78..150): Word-by-word muted-to-bright reveal on dark studio stage (from vid1/thumb_03..05)
  const words3 = [
    { text: 'What', delay: 78 },
    { text: 'if', delay: 83 },
    { text: 'it', delay: 88 },
    { text: 'was', delay: 93 },
    { text: 'just', delay: 100, accent: true },
    { text: 'handled?', delay: 106, accent: true },
  ]
  const phrase3ExitOpacity = interpolate(frame, [138, 149], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  })

  const floatingAlerts = [
    {
      bank: 'GTBank',
      logo: 'banks/gtbank.png',
      title: 'Debit: -₦4,500.00',
      sub: 'POS/CHICKEN REPUBLIC · 2:14 PM',
      x: 84,
      y: 360,
      rot: -5,
      delay: 38,
      blur: 1.5,
    },
    {
      bank: 'Access Bank',
      logo: 'banks/access.png',
      title: 'NIP Trf: -₦12,500.00',
      sub: 'TRF TO ADEBAYO OLUWASEUN',
      x: 240,
      y: 1250,
      rot: 4,
      delay: 43,
      blur: 0,
    },
    {
      bank: 'Zenith Bank',
      logo: 'banks/zenith.png',
      title: 'Alert: -₦55,000.00',
      sub: 'POS/ZENITH-VI LAGOS · 3.4× USUAL',
      x: 110,
      y: 1470,
      rot: -2.5,
      delay: 48,
      blur: 0,
    },
  ]

  return (
    <CinematicStage lightProgress={darkWipe} volumetricIntensity={0.35}>
      {/* Beat 1 (0..40): Giant Kinetic Scale-In on Ivory Stage */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '0 80px',
          opacity: phrase1Opacity,
          transform: `scale(${phrase1Scale})`,
          filter: `blur(${phrase1Blur}px)`,
        }}
      >
        <div
          style={{
            fontFamily: FONTS.sans,
            fontWeight: 500,
            fontSize: 68,
            lineHeight: 1.12,
            letterSpacing: -2.2,
            color: '#17201A',
            textAlign: 'center',
          }}
        >
          Who’s tracking your{' '}
          <span style={{ fontFamily: FONTS.serif, fontWeight: 700, color: '#1F5D3A' }}>
            Naira...
          </span>
        </div>
      </div>

      {/* Beat 2 (35..76): "right now?" + Real Bank Alerts popping in depth-of-field */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: phrase2Opacity,
        }}
      >
        {floatingAlerts.map((a, i) => {
          const s = spring({
            frame: Math.max(0, frame - a.delay),
            fps,
            config: MOTION.springSnappy,
          })
          const scale = interpolate(s, [0, 1], [0.7, 1])
          const yOff = interpolate(s, [0, 1], [60, 0])
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: a.x,
                top: a.y + yOff,
                width: 720,
                padding: '22px 26px',
                borderRadius: 28,
                backgroundColor: 'rgba(255, 255, 255, 0.92)',
                border: '1.5px solid #E6E2D6',
                boxShadow: '0 24px 60px rgba(23, 32, 26, 0.12)',
                display: 'flex',
                alignItems: 'center',
                gap: 20,
                transform: `rotate(${a.rot}deg) scale(${scale})`,
                filter: `blur(${a.blur}px)`,
                opacity: s,
              }}
            >
              <Img
                src={staticFile(a.logo)}
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 16,
                  objectFit: 'cover',
                }}
              />
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    fontFamily: FONTS.sans,
                    fontWeight: 700,
                    fontSize: 27,
                    color: '#17201A',
                    letterSpacing: -0.5,
                  }}
                >
                  {a.title}
                </div>
                <div
                  style={{
                    fontFamily: FONTS.sans,
                    fontWeight: 500,
                    fontSize: 20,
                    color: '#6E7872',
                    marginTop: 4,
                  }}
                >
                  {a.sub}
                </div>
              </div>
            </div>
          )
        })}

        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transform: `scale(${phrase2Scale})`,
          }}
        >
          <span
            style={{
              fontFamily: FONTS.sans,
              fontWeight: 600,
              fontSize: 82,
              letterSpacing: -2.8,
              color: '#17201A',
            }}
          >
            right now?
          </span>
        </div>
      </div>

      {/* Beat 3 (76..150): Deep Studio Radial Stage + Word-by-Word Reveal ("What if it was just handled?") */}
      {frame >= 74 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0 90px',
            opacity: phrase3ExitOpacity,
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: '16px 20px',
              maxWidth: 860,
            }}
          >
            {words3.map((w, idx) => {
              const prog = interpolate(frame, [w.delay, w.delay + 12], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              })
              // Like vid1/thumb_03..04: words appear in soft muted tone first, then light up crisp white/gold
              const activeBright = interpolate(frame, [w.delay + 4, w.delay + 14], [0.35, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              })
              const y = interpolate(prog, [0, 1], [28, 0])
              const blur = interpolate(prog, [0, 1], [12, 0])

              return (
                <span
                  key={idx}
                  style={{
                    fontFamily: w.accent ? FONTS.serif : FONTS.sans,
                    fontWeight: w.accent ? 600 : 500,
                    fontSize: 74,
                    lineHeight: 1.15,
                    letterSpacing: -2,
                    color: w.accent ? '#F5A623' : '#FFFFFF',
                    opacity: prog * activeBright,
                    transform: `translateY(${y}px)`,
                    filter: `blur(${blur}px)`,
                  }}
                >
                  {w.text}
                </span>
              )
            })}
          </div>
        </div>
      )}
    </CinematicStage>
  )
}
