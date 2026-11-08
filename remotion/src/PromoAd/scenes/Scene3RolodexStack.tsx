import React from 'react'
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import {
  CinematicStage,
  LucideIcon,
  StudioTopHeadline,
} from '../components/Primitives'
import { BUDGET_CYCLE_GRID, CASHFLOW_MONTHS, FONTS, MOTION } from '../constants'

export const Scene3RolodexStack: React.FC = () => {
  const frame = useCurrentFrame() // 0..210
  const { fps } = useVideoConfig()

  // Continuous Rolodex index: steps from 0 -> 1 -> 2 -> 3 across the 210 frames
  const step1 = spring({
    frame: Math.max(0, frame - 48),
    fps,
    config: MOTION.springRolodex,
  })
  const step2 = spring({
    frame: Math.max(0, frame - 100),
    fps,
    config: MOTION.springRolodex,
  })
  const step3 = spring({
    frame: Math.max(0, frame - 152),
    fps,
    config: MOTION.springRolodex,
  })
  const activeFloatIndex = step1 + step2 + step3 // 0.0 -> 3.0

  // Overall scene entry and exit
  const sceneEnter = spring({
    frame,
    fps,
    config: MOTION.springChassis,
  })
  const sceneExit = interpolate(frame, [190, 210], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  })

  // Render each of the 4 authentic Sparrow 2.0 cards
  const renderCardContent = (cardIdx: number, activeProgress: number) => {
    if (cardIdx === 0) {
      // CARD 0: Spending Proportional Category Blocks (from v2/src/app/(tabs)/insights.tsx)
      return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}>
          {/* Header Row (visible even when stacked in back!) */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <div
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: 18,
                  backgroundColor: '#FBECE6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <LucideIcon name="arrow-up-right" size={30} color="#966238" strokeWidth={2.2} />
              </div>
              <span style={{ fontFamily: FONTS.sans, fontWeight: 600, fontSize: 32, color: '#17201A', letterSpacing: -0.6 }}>
                Spending Breakdown
              </span>
            </div>
            <span style={{ fontFamily: FONTS.serif, fontWeight: 700, fontSize: 42, color: '#17201A' }}>
              ₦154K
            </span>
          </div>

          {/* Body: 3 Proportional Category Block Columns from insights.tsx */}
          <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'flex-end', height: 290, gap: 18, marginTop: 24 }}>
            {[
              {
                pct: '81%',
                name: 'Eating Out',
                amt: '₦28,400',
                h: 280,
                flex: 1.15,
                color: '#9A6400',
                bg: 'rgba(154, 100, 0, 0.14)',
              },
              {
                pct: '64%',
                name: 'Power & Fuel',
                amt: '₦32,000',
                h: 236,
                flex: 1,
                color: '#1F7A7A',
                bg: 'rgba(31, 122, 122, 0.14)',
              },
              {
                pct: '57%',
                name: 'Groceries',
                amt: '₦45,200',
                h: 205,
                flex: 0.95,
                color: '#2E7D4F',
                bg: 'rgba(46, 125, 79, 0.14)',
              },
            ].map((b) => (
              <div
                key={b.name}
                style={{
                  flex: b.flex,
                  height: Math.round(b.h * activeProgress),
                  backgroundColor: b.bg,
                  border: `3px solid ${b.color}`,
                  borderRadius: 28,
                  padding: '22px 24px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <span style={{ fontFamily: FONTS.serif, fontWeight: 700, fontSize: 44, color: b.color }}>
                  {b.pct}
                </span>
                <div>
                  <div style={{ fontFamily: FONTS.sans, fontWeight: 700, fontSize: 25, color: '#17201A' }}>
                    {b.name}
                  </div>
                  <div style={{ fontFamily: FONTS.sans, fontWeight: 500, fontSize: 22, color: '#5A645D', marginTop: 2 }}>
                    {b.amt}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )
    }

    if (cardIdx === 1) {
      // CARD 1: Cashflow 12-Month Stacked Capsule Chart (from v2/src/app/(tabs)/insights.tsx)
      return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <div
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: 18,
                  backgroundColor: '#EBF5F0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <LucideIcon name="insights" size={30} color="#1F5D3A" strokeWidth={2.2} />
              </div>
              <div>
                <div style={{ fontFamily: FONTS.sans, fontWeight: 600, fontSize: 32, color: '#17201A', letterSpacing: -0.6 }}>
                  Cashflow
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <span
                style={{
                  backgroundColor: '#E4EEE7',
                  color: '#2E7D4F',
                  padding: '8px 16px',
                  borderRadius: 999,
                  fontFamily: FONTS.sans,
                  fontWeight: 700,
                  fontSize: 22,
                }}
              >
                ↗ 18% net
              </span>
              <span style={{ fontFamily: FONTS.serif, fontWeight: 700, fontSize: 40, color: '#17201A' }}>
                +₦130K
              </span>
            </div>
          </div>

          {/* 12-Month Vertical Stacked Capsule Chart */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              height: 270,
              padding: '0 10px',
              marginTop: 22,
            }}
          >
            {CASHFLOW_MONTHS.map((col) => {
              const incH = Math.round(col.inc * 2.1 * activeProgress)
              const expH = Math.round(col.exp * 2.1 * activeProgress)
              const emptyH = Math.max(24, 220 - incH - expH)
              return (
                <div key={col.m} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                  <div style={{ width: 24, height: emptyH, borderRadius: 12, backgroundColor: '#EAE8DF' }} />
                  <div
                    style={{
                      width: 24,
                      height: incH,
                      borderRadius: 12,
                      backgroundColor: '#1F5D3A',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {col.selected && (
                      <div
                        style={{
                          width: 14,
                          height: 14,
                          borderRadius: '50%',
                          backgroundColor: '#FFFFFF',
                          border: '3px solid #1F5D3A',
                        }}
                      />
                    )}
                  </div>
                  <div style={{ width: 24, height: expH, borderRadius: 12, backgroundColor: '#F5A623' }} />
                  <span
                    style={{
                      fontFamily: FONTS.sans,
                      fontSize: 20,
                      fontWeight: col.selected ? 700 : 500,
                      color: col.selected ? '#17201A' : '#7A847E',
                      marginTop: 4,
                    }}
                  >
                    {col.m}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )
    }

    if (cardIdx === 2) {
      // CARD 2: Market & Foodstuff List (from v2/src/app/(tabs)/budgets.tsx)
      const items = [
        { name: '50kg Mama Gold Rice', amt: '₦35,000', done: true },
        { name: '5L Kings Cooking Oil', amt: '₦14,500', done: true },
        { name: 'Tomatoes & Pepper Basket', amt: '₦8,500', done: activeProgress > 0.65 },
        { name: 'Carton of Indomie Noodles', amt: '₦7,000', done: false },
      ]
      return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <div
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: 18,
                  backgroundColor: '#E4EEE7',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <LucideIcon name="shopping-bag" size={30} color="#1F5D3A" strokeWidth={2.2} />
              </div>
              <span style={{ fontFamily: FONTS.sans, fontWeight: 600, fontSize: 32, color: '#17201A', letterSpacing: -0.6 }}>
                Market & Foodstuff List
              </span>
            </div>
            <span style={{ fontFamily: FONTS.serif, fontWeight: 700, fontSize: 38, color: '#1F5D3A' }}>
              76%
            </span>
          </div>

          {/* Progress bar + Checklist */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 14 }}>
            <div style={{ height: 14, borderRadius: 7, backgroundColor: '#EAE8DF', overflow: 'hidden' }}>
              <div
                style={{
                  width: `${Math.round(76 * activeProgress)}%`,
                  height: '100%',
                  backgroundColor: '#1F5D3A',
                  borderRadius: 7,
                }}
              />
            </div>

            {items.map((it) => (
              <div
                key={it.name}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  borderRadius: 16,
                  backgroundColor: it.done ? '#F3F8F5' : '#F7F6F0',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: 9,
                      backgroundColor: it.done ? '#2E7D4F' : '#FFFFFF',
                      border: `2px solid ${it.done ? '#2E7D4F' : '#B8BEB9'}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {it.done && <LucideIcon name="check" size={18} color="#FFFFFF" strokeWidth={2.8} />}
                  </div>
                  <span
                    style={{
                      fontFamily: FONTS.sans,
                      fontWeight: 500,
                      fontSize: 23,
                      color: it.done ? '#7A847E' : '#17201A',
                      textDecoration: it.done ? 'line-through' : 'none',
                    }}
                  >
                    {it.name}
                  </span>
                </div>
                <span style={{ fontFamily: FONTS.sans, fontWeight: 600, fontSize: 23, color: '#17201A' }}>
                  {it.amt}
                </span>
              </div>
            ))}
          </div>
        </div>
      )
    }

    // CARD 3: Money left to spend + 6x5 30-Day Budget Cycle Matrix (from v2/src/app/(tabs)/index.tsx)
    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <div
              style={{
                width: 58,
                height: 58,
                borderRadius: 18,
                backgroundColor: '#EBF5F0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <LucideIcon name="wallet" size={30} color="#4A7A5E" strokeWidth={2.2} />
            </div>
            <span style={{ fontFamily: FONTS.sans, fontWeight: 600, fontSize: 32, color: '#17201A', letterSpacing: -0.6 }}>
              Money left to spend
            </span>
          </div>
          <span
            style={{
              padding: '10px 20px',
              borderRadius: 999,
              backgroundColor: '#F6F4EC',
              border: '1.5px solid #E8E3D5',
              fontFamily: FONTS.sans,
              fontWeight: 600,
              fontSize: 22,
              color: '#68726C',
            }}
          >
            ₦200k budget
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 18 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'baseline' }}>
              <span style={{ fontFamily: FONTS.sans, fontWeight: 600, fontSize: 48, color: '#17201A', marginRight: 6 }}>
                ₦
              </span>
              <span style={{ fontFamily: FONTS.serif, fontWeight: 700, fontSize: 82, color: '#17201A', letterSpacing: -1.5 }}>
                46,000
              </span>
            </div>
            <div style={{ fontFamily: FONTS.sans, fontSize: 27, color: '#6E7872', marginTop: 12 }}>
              You can safely spend{' '}
              <span style={{ fontWeight: 700, color: '#2E6244' }}>₦3,800 today</span>
            </div>
          </div>

          {/* 6x5 30-Day Monthly Budget Cycle Array */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {BUDGET_CYCLE_GRID.map((row, rIdx) => (
                <div key={rIdx} style={{ display: 'flex', flexDirection: 'row', gap: 8 }}>
                  {row.map((state, cIdx) => (
                    <div
                      key={cIdx}
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: 6,
                        backgroundColor:
                          state === 'ok' ? '#8BCBAA' : state === 'over' ? '#ECC96E' : '#EDEAE0',
                      }}
                    />
                  ))}
                </div>
              ))}
            </div>
            <span style={{ fontFamily: FONTS.sans, fontSize: 21, color: '#858E88', marginTop: 10 }}>
              12 days left in Nov
            </span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <CinematicStage lightProgress={1} volumetricIntensity={0.32}>
      {/* Top Headline (matches vid1/thumb_07 & thumb_09) */}
      {frame < 98 ? (
        <StudioTopHeadline
          y={255}
          fontSize={62}
          enterFrame={2}
          words={[
            { text: 'that' },
            { text: 'could' },
            { text: 'speak', accent: true },
            { text: 'to' },
            { text: 'you?' },
          ]}
        />
      ) : (
        <div
          style={{
            position: 'absolute',
            top: 230,
            left: 70,
            right: 70,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            zIndex: 30,
          }}
        >
          <div
            style={{
              fontFamily: FONTS.sans,
              fontWeight: 500,
              fontSize: 60,
              letterSpacing: -1.6,
              color: '#FFFFFF',
            }}
          >
            A full-featured app with
          </div>
          {/* Cascading 3D character tilt like "MAX CF-AI" in vid1/thumb_09.jpg */}
          <div style={{ display: 'flex', marginTop: 4 }}>
            {'sparrow.'.split('').map((ch, idx) => {
              const s = spring({
                frame: Math.max(0, frame - (94 + idx * 1.5)),
                fps,
                config: MOTION.springSnappy,
              })
              const yOff = interpolate(s, [0, 1], [-22, 0])
              const rotZ = interpolate(s, [0, 1], [-14, 0])
              return (
                <span
                  key={idx}
                  style={{
                    fontFamily: FONTS.sans,
                    fontWeight: 800,
                    fontSize: 68,
                    letterSpacing: -2,
                    color: ch === '.' ? '#F5A623' : '#8BCBAA',
                    display: 'inline-block',
                    transform: `translateY(${yOff}px) rotate(${rotZ}deg)`,
                    opacity: s,
                  }}
                >
                  {ch}
                </span>
              )
            })}
          </div>
        </div>
      )}

      {/* 3D Rolodex Card Stack Container (matches vid1/thumb_07..09) */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 760,
          height: 520,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `translateY(${
            interpolate(sceneEnter, [0, 1], [500, 0]) +
            interpolate(sceneExit, [0, 1], [0, 600])
          }px)`,
        }}
      >
        {[3, 2, 1, 0].map((cardIdx) => {
          // depth = 0 when in front, > 0 when stacked behind, < 0 when flipped past front
          const depth = cardIdx - activeFloatIndex
          if (depth < -0.95) return null

          const scale =
            depth >= 0
              ? interpolate(depth, [0, 1, 2, 3], [1, 0.85, 0.72, 0.6])
              : interpolate(depth, [-0.95, 0], [1.08, 1])

          const translateY =
            depth >= 0
              ? interpolate(depth, [0, 1, 2, 3], [0, -105, -195, -270])
              : interpolate(depth, [-0.95, 0], [340, 0])

          const opacity =
            depth >= 0
              ? interpolate(depth, [0, 1, 2, 3], [1, 0.96, 0.9, 0.82])
              : interpolate(depth, [-0.85, 0], [0, 1], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                })

          const blurPx =
            depth > 0.2 ? interpolate(depth, [0.2, 3], [0, 3.5]) : 0

          const activeProgress = interpolate(
            depth,
            [0, 0.6],
            [1, 0.35],
            {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }
          )

          return (
            <div
              key={cardIdx}
              style={{
                position: 'absolute',
                width: 900,
                height: 440,
                borderRadius: 44,
                backgroundColor: '#FFFFFF',
                border: '2px solid #EAE6DC',
                padding: '38px 42px',
                boxSizing: 'border-box',
                boxShadow:
                  '0 38px 90px rgba(0, 0, 0, 0.55), 0 8px 24px rgba(0, 0, 0, 0.22)',
                transform: `perspective(1100px) translateY(${translateY}px) scale(${scale}) rotateX(-5deg)`,
                transformOrigin: 'top center',
                opacity,
                filter: `blur(${blurPx.toFixed(1)}px)`,
                zIndex: Math.round(20 - depth * 5),
                overflow: 'hidden',
              }}
            >
              {renderCardContent(cardIdx, activeProgress)}
            </div>
          )
        })}
      </div>
    </CinematicStage>
  )
}
