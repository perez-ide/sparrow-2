import React from 'react'
import { Img, interpolate, staticFile, useCurrentFrame } from 'remotion'
import { BUDGET_CYCLE_GRID, CASHFLOW_MONTHS, FONTS, TOKENS } from '../constants'

/**
 * Exact Lucide 2px SVG icons matching v2/src/app/(tabs)/*.tsx
 */
export const LucideIcon: React.FC<{
  name:
    | 'wallet'
    | 'eye'
    | 'plus'
    | 'landmark'
    | 'calendar'
    | 'chevron-down'
    | 'chevron-right'
    | 'arrow-down-left'
    | 'arrow-up-right'
    | 'check'
    | 'x'
    | 'home'
    | 'transactions'
    | 'budgets'
    | 'insights'
    | 'settings'
    | 'search'
    | 'shopping-bag'
    | 'alert-triangle'
  size?: number
  color?: string
  strokeWidth?: number
}> = ({ name, size = 16, color = '#17201A', strokeWidth = 2 }) => {
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: color,
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    style: { flexShrink: 0 },
  }

  switch (name) {
    case 'wallet':
      return (
        <svg {...props}>
          <path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" />
          <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />
        </svg>
      )
    case 'eye':
      return (
        <svg {...props}>
          <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      )
    case 'plus':
      return (
        <svg {...props}>
          <path d="M5 12h14" />
          <path d="M12 5v14" />
        </svg>
      )
    case 'landmark':
      return (
        <svg {...props}>
          <line x1="3" x2="21" y1="22" y2="22" />
          <line x1="6" x2="6" y1="18" y2="11" />
          <line x1="10" x2="10" y1="18" y2="11" />
          <line x1="14" x2="14" y1="18" y2="11" />
          <line x1="18" x2="18" y1="18" y2="11" />
          <polygon points="12 2 20 7 4 7" />
        </svg>
      )
    case 'calendar':
      return (
        <svg {...props}>
          <path d="M8 2v4" />
          <path d="M16 2v4" />
          <rect width="18" height="18" x="3" y="4" rx="2" />
          <path d="M3 10h18" />
        </svg>
      )
    case 'chevron-down':
      return (
        <svg {...props}>
          <path d="m6 9 6 6 6-6" />
        </svg>
      )
    case 'chevron-right':
      return (
        <svg {...props}>
          <path d="m9 18 6-6-6-6" />
        </svg>
      )
    case 'arrow-down-left':
      return (
        <svg {...props}>
          <path d="M17 7 7 17" />
          <path d="M17 17H7V7" />
        </svg>
      )
    case 'arrow-up-right':
      return (
        <svg {...props}>
          <path d="M7 7h10v10" />
          <path d="M7 17 17 7" />
        </svg>
      )
    case 'check':
      return (
        <svg {...props}>
          <path d="M20 6 9 17l-5-5" />
        </svg>
      )
    case 'x':
      return (
        <svg {...props}>
          <path d="M18 6 6 18" />
          <path d="m6 6 12 12" />
        </svg>
      )
    case 'home':
      return (
        <svg {...props}>
          <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />
          <path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        </svg>
      )
    case 'transactions':
      return (
        <svg {...props}>
          <path d="M8 3 4 7l4 4" />
          <path d="M4 7h16" />
          <path d="m16 21 4-4-4-4" />
          <path d="M20 17H4" />
        </svg>
      )
    case 'budgets':
      return (
        <svg {...props}>
          <path d="M21.21 15.89A10 10 0 1 1 8 2.83" />
          <path d="M22 12A10 10 0 0 0 12 2v10z" />
        </svg>
      )
    case 'insights':
      return (
        <svg {...props}>
          <line x1="18" x2="18" y1="20" y2="10" />
          <line x1="12" x2="12" y1="20" y2="4" />
          <line x1="6" x2="6" y1="20" y2="14" />
        </svg>
      )
    case 'settings':
      return (
        <svg {...props}>
          <line x1="4" x2="20" y1="21" y2="21" />
          <line x1="4" x2="20" y1="14" y2="14" />
          <line x1="4" x2="20" y1="7" y2="7" />
          <circle cx="9" cy="14" r="2" />
          <circle cx="15" cy="7" r="2" />
          <circle cx="15" cy="21" r="2" />
        </svg>
      )
    case 'search':
      return (
        <svg {...props}>
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
      )
    case 'shopping-bag':
      return (
        <svg {...props}>
          <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
          <path d="M3 6h18" />
          <path d="M16 10a4 4 0 0 1-8 0" />
        </svg>
      )
    case 'alert-triangle':
      return (
        <svg {...props}>
          <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
          <path d="M12 9v4" />
          <path d="M12 17h.01" />
        </svg>
      )
  }
}

/**
 * Studio Stage replicating Reference Video 1 (left-illuminated rich studio radial gradient)
 * & Reference Video 2 (volumetric god-rays + subtle camera depth).
 */
export const CinematicStage: React.FC<{
  lightProgress?: number // 0 = pure ivory, 1 = deep left-lit emerald/midnight studio stage
  volumetricIntensity?: number
  children: React.ReactNode
}> = ({ lightProgress = 1, volumetricIntensity = 0.25, children }) => {
  const frame = useCurrentFrame()
  const pulse = Math.sin(frame * 0.04) * 0.04

  return (
    <div
      style={{
        width: '1080px',
        height: '1920px',
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: '#F7F6F0',
        fontFamily: FONTS.sans,
      }}
    >
      {/* Deep Studio Radial Stage (matches vid1/thumb_04..18 left-side glow fading to pure black on right) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: lightProgress,
          background: `
            radial-gradient(1250px 1450px at 14% 44%, rgba(26, 108, 66, ${0.95 + pulse}) 0%, rgba(13, 58, 35, 0.92) 38%, rgba(5, 22, 13, 0.98) 68%, #010402 100%)
          `,
        }}
      />

      {/* Secondary warm gold rim glow (subtle top-left volumetric accent from vid2) */}
      {volumetricIntensity > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: lightProgress * volumetricIntensity,
            background: `
              conic-gradient(from 125deg at -8% 12%, transparent 0deg, rgba(245, 166, 35, 0.22) 18deg, rgba(139, 203, 170, 0.28) 34deg, transparent 58deg)
            `,
            filter: 'blur(28px)',
            pointerEvents: 'none',
          }}
        />
      )}

      {children}
    </div>
  )
}

/**
 * Minimalist Kinetic Header in the upper negative space above the iPhone
 * (Directly modeled on vid1/thumb_06, thumb_07, thumb_09, thumb_11)
 */
export const StudioTopHeadline: React.FC<{
  words: Array<{ text: string; accent?: boolean; italic?: boolean }>
  enterFrame?: number
  y?: number
  fontSize?: number
}> = ({ words, enterFrame = 0, y = 225, fontSize = 62 }) => {
  const frame = useCurrentFrame()
  const rel = frame - enterFrame

  return (
    <div
      style={{
        position: 'absolute',
        top: y,
        left: 70,
        right: 70,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'baseline',
        gap: '14px 16px',
        zIndex: 30,
        pointerEvents: 'none',
      }}
    >
      {words.map((w, idx) => {
        const wordStart = idx * 4
        const progress = interpolate(rel, [wordStart, wordStart + 12], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
        const blurPx = interpolate(progress, [0, 1], [10, 0])
        const translateY = interpolate(progress, [0, 1], [24, 0])
        // Just like vid1/thumb_03..09: words start muted and snap to full crisp brightness
        const opacity = interpolate(rel, [wordStart - 2, wordStart + 8], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })

        return (
          <span
            key={idx}
            style={{
              fontFamily: FONTS.sans,
              fontSize,
              fontWeight: w.accent ? 800 : 500,
              fontStyle: w.italic ? 'italic' : 'normal',
              letterSpacing: -1.6,
              lineHeight: 1.12,
              color: w.accent ? '#F5A623' : '#FFFFFF',
              opacity,
              transform: `translateY(${translateY}px)`,
              filter: `blur(${blurPx.toFixed(1)}px)`,
              textShadow: '0 8px 28px rgba(0,0,0,0.35)',
            }}
          >
            {w.text}
          </span>
        )
      })}
    </div>
  )
}

/**
 * Photorealistic Titanium iPhone 16 Pro Frame (matches vid1/thumb_06, thumb_11, thumb_12, thumb_14)
 * - Outer width: 880px (in 1080x1920 frame, centered at left: 100px)
 * - Inner logical screen: 390px x 844px scaled by 2.1333x (832px x 1800px)
 */
export const IPhone16Pro: React.FC<{
  translateY?: number
  scale?: number
  rotateX?: number
  rotateY?: number
  rotateZ?: number
  children: React.ReactNode
}> = ({
  translateY = 410,
  scale = 1,
  rotateX = 0,
  rotateY = 0,
  rotateZ = 0,
  children,
}) => {
  const outerWidth = 884
  const outerHeight = 1852
  const innerLogicalW = 390
  const innerLogicalH = 844
  const screenScale = 832 / innerLogicalW // 2.133333x retina scale

  return (
    <div
      style={{
        position: 'absolute',
        left: (1080 - outerWidth) / 2,
        top: translateY,
        width: outerWidth,
        height: outerHeight,
        transform: `perspective(1800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg) scale(${scale})`,
        transformOrigin: 'top center',
        transformStyle: 'preserve-3d',
        zIndex: 20,
      }}
    >
      {/* Left Hardware Buttons (Action + Volume Up + Volume Down) */}
      <div
        style={{
          position: 'absolute',
          left: -7,
          top: 250,
          width: 7,
          height: 54,
          borderTopLeftRadius: 4,
          borderBottomLeftRadius: 4,
          background: 'linear-gradient(180deg, #5A5E66 0%, #C4C8CE 50%, #373A40 100%)',
          boxShadow: '-1px 0 3px rgba(0,0,0,0.5)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: -7,
          top: 345,
          width: 7,
          height: 105,
          borderTopLeftRadius: 4,
          borderBottomLeftRadius: 4,
          background: 'linear-gradient(180deg, #5A5E66 0%, #C4C8CE 50%, #373A40 100%)',
          boxShadow: '-1px 0 3px rgba(0,0,0,0.5)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: -7,
          top: 472,
          width: 7,
          height: 105,
          borderTopLeftRadius: 4,
          borderBottomLeftRadius: 4,
          background: 'linear-gradient(180deg, #5A5E66 0%, #C4C8CE 50%, #373A40 100%)',
          boxShadow: '-1px 0 3px rgba(0,0,0,0.5)',
        }}
      />

      {/* Right Hardware Power Button */}
      <div
        style={{
          position: 'absolute',
          right: -7,
          top: 385,
          width: 7,
          height: 145,
          borderTopRightRadius: 4,
          borderBottomRightRadius: 4,
          background: 'linear-gradient(180deg, #5A5E66 0%, #C4C8CE 50%, #373A40 100%)',
          boxShadow: '1px 0 3px rgba(0,0,0,0.5)',
        }}
      />

      {/* Outer Brushed Titanium Frame */}
      <div
        style={{
          width: '100%',
          height: '100%',
          borderRadius: 118,
          padding: 8,
          boxSizing: 'border-box',
          background:
            'linear-gradient(145deg, #D5D9DF 0%, #6A6F77 22%, #2B2E33 50%, #8E939B 78%, #3B3F46 100%)',
          boxShadow:
            '0 50px 140px rgba(0, 0, 0, 0.85), 0 0 1px 1px rgba(255, 255, 255, 0.35) inset',
        }}
      >
        {/* Middle Dark Anodized Titanium Band + Black Glass Bezel */}
        <div
          style={{
            width: '100%',
            height: '100%',
            borderRadius: 110,
            padding: 18,
            boxSizing: 'border-box',
            backgroundColor: '#050608',
            border: '2px solid #3C4047',
            boxShadow: 'inset 0 0 6px rgba(255,255,255,0.16)',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Inner OLED Screen Container (832 x 1800 -> 2.1333x of 390 x 844) */}
          <div
            style={{
              width: 832,
              height: 1800,
              borderRadius: 92,
              backgroundColor: TOKENS.background,
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {/* Scaled 390x844 Authentic React Native Viewport */}
            <div
              style={{
                width: innerLogicalW,
                height: innerLogicalH,
                transform: `scale(${screenScale})`,
                transformOrigin: 'top left',
                position: 'relative',
                overflow: 'hidden',
                backgroundColor: TOKENS.background,
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              {/* Authentic iOS Status Bar + Dynamic Island (52px logical height) */}
              <div
                style={{
                  height: 50,
                  paddingLeft: 28,
                  paddingRight: 24,
                  paddingTop: 4,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexShrink: 0,
                  zIndex: 90,
                  position: 'relative',
                }}
              >
                {/* 9:41 */}
                <span
                  style={{
                    fontFamily: FONTS.sans,
                    fontWeight: 700,
                    fontSize: 15,
                    letterSpacing: -0.3,
                    color: '#0B0E0C',
                  }}
                >
                  9:41
                </span>

                {/* Dynamic Island Pill with Sapphire Lens Reflection */}
                <div
                  style={{
                    width: 112,
                    height: 31,
                    borderRadius: 999,
                    backgroundColor: '#000000',
                    position: 'absolute',
                    left: (innerLogicalW - 112) / 2,
                    top: 10,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                    paddingRight: 9,
                    boxSizing: 'border-box',
                  }}
                >
                  <div
                    style={{
                      width: 12,
                      height: 12,
                      borderRadius: '50%',
                      background:
                        'radial-gradient(circle at 35% 35%, #2B4C7E 0%, #0E192D 55%, #05070B 100%)',
                      border: '1px solid #1C2638',
                    }}
                  />
                </div>

                {/* Cellular Bars + Wi-Fi + Battery SVG */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  {/* 4 Signal Bars */}
                  <svg width="17" height="11" viewBox="0 0 17 11" fill="#0B0E0C">
                    <rect x="0" y="7" width="3" height="4" rx="1" />
                    <rect x="4.5" y="5" width="3" height="6" rx="1" />
                    <rect x="9" y="2.5" width="3" height="8.5" rx="1" />
                    <rect x="13.5" y="0" width="3" height="11" rx="1" />
                  </svg>
                  {/* Wi-Fi */}
                  <svg width="15" height="11" viewBox="0 0 16 12" fill="#0B0E0C">
                    <path d="M8 9.2a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8Zm-3.6-2a5.2 5.2 0 0 1 7.2 0l1.3-1.3a7 7 0 0 0-9.8 0l1.3 1.3Zm-2.8-2.8a9.2 9.2 0 0 1 12.8 0L15.7 3a11 11 0 0 0-15.4 0l1.3 1.4Z" />
                  </svg>
                  {/* Battery */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <div
                      style={{
                        width: 22,
                        height: 11,
                        borderRadius: 3.5,
                        border: '1.2px solid rgba(11, 14, 12, 0.4)',
                        padding: 1.5,
                        boxSizing: 'border-box',
                      }}
                    >
                      <div
                        style={{
                          width: '100%',
                          height: '100%',
                          borderRadius: 1.5,
                          backgroundColor: '#0B0E0C',
                        }}
                      />
                    </div>
                    <div
                      style={{
                        width: 1.5,
                        height: 4,
                        borderRadius: 1,
                        backgroundColor: 'rgba(11, 14, 12, 0.4)',
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Main Screen Content */}
              <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
                {children}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * Exact replica of ProminentTabBar from v2/src/app/(tabs)/_layout.tsx
 */
export const RealProminentTabBar: React.FC<{
  activeTab: 'home' | 'transactions' | 'budgets' | 'insights' | 'settings'
}> = ({ activeTab }) => {
  const tabs: Array<{
    key: 'home' | 'transactions' | 'budgets' | 'insights' | 'settings'
    label: string
  }> = [
    { key: 'home', label: 'Home' },
    { key: 'transactions', label: 'Transactions' },
    { key: 'budgets', label: 'Budgets' },
    { key: 'insights', label: 'Insights' },
    { key: 'settings', label: 'Settings' },
  ]

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        height: 76,
        backgroundColor: '#FFFFFF',
        borderTop: '1px solid #E2DDD2',
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'flex-start',
        paddingTop: 8,
        paddingLeft: 6,
        paddingRight: 6,
        boxShadow: '0 -4px 12px rgba(23, 32, 26, 0.06)',
        zIndex: 80,
      }}
    >
      {tabs.map((t) => {
        const isFocused = activeTab === t.key
        return (
          <div
            key={t.key}
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 3,
            }}
          >
            <div
              style={{
                width: 44,
                height: 30,
                borderRadius: 15,
                backgroundColor: isFocused ? '#1F5D3A' : 'transparent',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <LucideIcon
                name={t.key}
                size={19}
                color={isFocused ? '#FFFFFF' : '#5A645D'}
                strokeWidth={isFocused ? 2.3 : 1.9}
              />
            </div>
            <span
              style={{
                fontFamily: FONTS.sans,
                fontSize: 11,
                fontWeight: isFocused ? 700 : 500,
                color: isFocused ? '#1F5D3A' : '#5A645D',
                letterSpacing: -0.1,
              }}
            >
              {t.label}
            </span>
          </div>
        )
      })}
    </div>
  )
}

/**
 * 100% Authentic Replica of DashboardScreen (v2/src/app/(tabs)/index.tsx)
 * Uses the exact measurements, colors, mascot placements, and modals from index.tsx!
 */
export const RealDashboardScreen: React.FC<{
  moneyLeft?: number
  dailySafeSpend?: number
  activeDaysCount?: number
  bankDropdownOpen?: boolean
  selectedBankLabel?: string
  checkSheetProgress?: number // 0 = closed, 1 = open ("Something look wrong?")
  categoriseSheetProgress?: number // 0 = closed, 1 = open ("Categorise transfer")
  noticeResolved?: boolean
  adebayoTaggedCategory?: string | null
  scrollY?: number
}> = ({
  moneyLeft = 46000,
  dailySafeSpend = 3800,
  activeDaysCount = 30,
  bankDropdownOpen = false,
  selectedBankLabel = 'Combined (2 banks)',
  checkSheetProgress = 0,
  categoriseSheetProgress = 0,
  noticeResolved = false,
  adebayoTaggedCategory = null,
  scrollY = 0,
}) => {
  let cellCounter = 0

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        backgroundColor: '#F7F6F0',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Soft onboarding-style pastel ambient backdrop blobs from index.tsx lines 1214-1231 */}
      <div
        style={{
          position: 'absolute',
          width: 340,
          height: 340,
          borderRadius: 170,
          backgroundColor: 'rgba(247, 223, 156, 0.24)',
          top: -90,
          right: -110,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 380,
          height: 380,
          borderRadius: 190,
          backgroundColor: 'rgba(203, 234, 217, 0.26)',
          bottom: 80,
          left: -140,
          pointerEvents: 'none',
        }}
      />

      {/* Scrollable Content Container */}
      <div
        style={{
          paddingLeft: 16,
          paddingRight: 16,
          paddingTop: 2,
          display: 'flex',
          flexDirection: 'column',
          gap: 11,
          transform: `translateY(${-scrollY}px)`,
        }}
      >
        {/* 1. TITLE + MASCOT RESTING DIRECTLY ON TOP OF THE HEADER CARD */}
        <div>
          <div
            style={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              paddingLeft: 4,
              paddingRight: 16,
              position: 'relative',
              zIndex: 10,
            }}
          >
            <span
              style={{
                fontFamily: FONTS.sans,
                fontWeight: 800,
                fontSize: 28,
                letterSpacing: -0.9,
                color: '#17201A',
                paddingBottom: 10,
              }}
            >
              sparrow<span style={{ color: '#F5A623' }}>.</span>
            </span>

            <Img
              src={staticFile('mascot/curious.png')}
              style={{
                width: 108,
                height: 79,
                objectFit: 'contain',
                marginBottom: -2,
              }}
            />
          </div>

          {/* 2. MINIMALISED HEADER CARD ("Money left to spend") */}
          <div
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.94)',
              borderRadius: 20,
              padding: 17,
              border: '1px solid #EAE6DC',
              position: 'relative',
              zIndex: 1,
            }}
          >
            <div
              style={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <div
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: 8,
                    backgroundColor: '#EBF5F0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <LucideIcon name="wallet" size={14} color="#4A7A5E" strokeWidth={1.9} />
                </div>
                <span
                  style={{
                    fontFamily: FONTS.sans,
                    fontWeight: 500,
                    fontSize: 13,
                    color: '#7A847E',
                  }}
                >
                  Money left to spend
                </span>
              </div>

              <div
                style={{
                  padding: '4px 10px',
                  borderRadius: 999,
                  backgroundColor: '#F6F4EC',
                  border: '1px solid #E8E3D5',
                  fontFamily: FONTS.sans,
                  fontWeight: 500,
                  fontSize: 11,
                  color: '#68726C',
                }}
              >
                ₦200k budget · Edit
              </div>
            </div>

            {/* Hero Amount + 30-Day Budget Cycle Square Array */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginTop: 11,
              }}
            >
              <div style={{ flex: 1, paddingRight: 8 }}>
                <div style={{ display: 'flex', alignItems: 'baseline' }}>
                  <span
                    style={{
                      fontFamily: FONTS.sans,
                      fontWeight: 600,
                      fontSize: 22,
                      color: '#17201A',
                      marginRight: 2,
                    }}
                  >
                    ₦
                  </span>
                  <span
                    style={{
                      fontFamily: FONTS.serif,
                      fontWeight: 600,
                      fontSize: 36,
                      lineHeight: '42px',
                      color: '#17201A',
                      letterSpacing: -0.6,
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {Math.round(moneyLeft).toLocaleString()}
                  </span>
                  <div style={{ marginLeft: 8, alignSelf: 'center' }}>
                    <LucideIcon name="eye" size={16} color="#858E88" />
                  </div>
                </div>

                <div
                  style={{
                    fontFamily: FONTS.sans,
                    fontSize: 13,
                    lineHeight: '18px',
                    color: '#6E7872',
                    marginTop: 5,
                  }}
                >
                  You can safely spend{' '}
                  <span style={{ fontWeight: 600, color: '#2E6244' }}>
                    ₦{Math.round(dailySafeSpend).toLocaleString()} today
                  </span>
                </div>
              </div>

              {/* 6x5 30-Day Monthly Budget Cycle Array */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-end',
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 3.5 }}>
                  {BUDGET_CYCLE_GRID.map((row, rIdx) => (
                    <div key={rIdx} style={{ display: 'flex', flexDirection: 'row', gap: 3.5 }}>
                      {row.map((state, cIdx) => {
                        cellCounter += 1
                        const visible = cellCounter <= activeDaysCount
                        const bg = !visible
                          ? '#EDEAE0'
                          : state === 'ok'
                            ? '#8BCBAA'
                            : state === 'over'
                              ? '#ECC96E'
                              : '#EDEAE0'
                        return (
                          <div
                            key={cIdx}
                            style={{
                              width: 10,
                              height: 10,
                              borderRadius: 2.5,
                              backgroundColor: bg,
                            }}
                          />
                        )
                      })}
                    </div>
                  ))}
                </div>
                <span
                  style={{
                    fontFamily: FONTS.sans,
                    fontSize: 10.5,
                    color: '#858E88',
                    marginTop: 5,
                  }}
                >
                  12 days left
                </span>
              </div>
            </div>

            {/* Single Clean Primary CTA */}
            <div
              style={{
                marginTop: 13,
                height: 40,
                borderRadius: 12,
                backgroundColor: '#F7DF9C',
                border: '1px solid #E2BE5E',
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
              }}
            >
              <LucideIcon name="plus" size={15} color="#1E190E" strokeWidth={2.3} />
              <span
                style={{
                  fontFamily: FONTS.sans,
                  fontWeight: 600,
                  fontSize: 13,
                  color: '#1E190E',
                }}
              >
                Log cash spend
              </span>
            </div>
          </div>
        </div>

        {/* 3. TOGGLE FOR BANK AND TIMELINE */}
        <div style={{ position: 'relative', zIndex: 50 }}>
          <div style={{ display: 'flex', flexDirection: 'row', gap: 10 }}>
            <div
              style={{
                flex: 1.25,
                height: 42,
                backgroundColor: bankDropdownOpen ? '#EFF8F3' : 'rgba(255, 255, 255, 0.88)',
                borderRadius: 14,
                border: `1px solid ${bankDropdownOpen ? '#B8DEC8' : '#EAE6DC'}`,
                paddingLeft: 12,
                paddingRight: 12,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <LucideIcon name="landmark" size={14} color="#4A7A5E" />
                <span
                  style={{
                    fontFamily: FONTS.sans,
                    fontWeight: 500,
                    fontSize: 12.5,
                    color: '#17201A',
                  }}
                >
                  {selectedBankLabel}
                </span>
              </div>
              <LucideIcon name="chevron-down" size={14} color="#7A847E" />
            </div>

            <div
              style={{
                flex: 0.9,
                height: 42,
                backgroundColor: 'rgba(255, 255, 255, 0.88)',
                borderRadius: 14,
                border: '1px solid #EAE6DC',
                paddingLeft: 12,
                paddingRight: 12,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <LucideIcon name="calendar" size={14} color="#4A7A5E" />
                <span
                  style={{
                    fontFamily: FONTS.sans,
                    fontWeight: 500,
                    fontSize: 12.5,
                    color: '#17201A',
                  }}
                >
                  Nov 2026
                </span>
              </div>
              <LucideIcon name="chevron-down" size={14} color="#7A847E" />
            </div>
          </div>

          {/* Open Bank Filter Dropdown Menu (from index.tsx lines 518-548) */}
          {bankDropdownOpen && (
            <div
              style={{
                position: 'absolute',
                top: 46,
                left: 0,
                right: 0,
                backgroundColor: '#FFFFFF',
                borderRadius: 14,
                border: '1px solid #E6E2D8',
                boxShadow: '0 12px 24px rgba(24, 34, 28, 0.14)',
                overflow: 'hidden',
                zIndex: 100,
              }}
            >
              {[
                { label: 'Combined (2 banks)', sub: '₦46,000 left' },
                { label: 'GTBank · 4417', sub: '₦31,500 left' },
                { label: 'Access Bank · 0921', sub: '₦14,500 left' },
              ].map((item, i) => {
                const active = item.label === selectedBankLabel
                return (
                  <div
                    key={item.label}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '11px 14px',
                      backgroundColor: active ? '#EFF8F3' : '#FFFFFF',
                      borderBottom: i < 2 ? '1px solid #E6E4DA' : 'none',
                    }}
                  >
                    <span
                      style={{
                        fontFamily: FONTS.sans,
                        fontWeight: active ? 600 : 500,
                        fontSize: 13,
                        color: active ? '#2E6948' : '#17201A',
                      }}
                    >
                      {item.label}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span
                        style={{
                          fontFamily: FONTS.sans,
                          fontSize: 12,
                          color: '#7A847E',
                        }}
                      >
                        {item.sub}
                      </span>
                      {active && <LucideIcon name="check" size={14} color="#2E6948" />}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* 4. UNIFIED CONVERSATIONAL MASCOT STRIP (sparrowSaysStrip) */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: '#FAF3DF',
            borderRadius: 16,
            border: '1px solid #EDE0BC',
            padding: '9px 12px',
            gap: 10,
          }}
        >
          <Img
            src={staticFile('mascot/standing-angle.png')}
            style={{ width: 34, height: 34, objectFit: 'contain' }}
          />
          <div
            style={{
              flex: 1,
              fontFamily: FONTS.sans,
              fontSize: 12,
              lineHeight: '16px',
              color: '#4F4429',
            }}
          >
            {!noticeResolved ? (
              <>
                <span style={{ fontWeight: 600, color: '#2A2312' }}>
                  1 transaction to check:
                </span>{' '}
                ₦55,000 at Zenith POS looks 3× higher than usual.
              </>
            ) : (
              <>
                You sent <span style={{ fontWeight: 600, color: '#2A2312' }}>₦12,500</span>{' '}
                to Adebayo — tap to tag what it was for.
              </>
            )}
          </div>
          <div
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.88)',
              padding: '5px 10px',
              borderRadius: 999,
              border: '1px solid #E5D3A3',
              fontFamily: FONTS.sans,
              fontWeight: 600,
              fontSize: 11.5,
              color: '#4F4429',
            }}
          >
            {!noticeResolved ? 'Review' : 'Tag'}
          </div>
        </div>

        {/* 5. MINIMALISED INCOME & EXPENSES SPLIT CARDS */}
        <div style={{ display: 'flex', flexDirection: 'row', gap: 10 }}>
          {/* Left Card: Income */}
          <div
            style={{
              flex: 1,
              backgroundColor: 'rgba(255, 255, 255, 0.92)',
              borderRadius: 18,
              padding: 14,
              border: '1px solid #EAE6DC',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <div
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 8,
                  backgroundColor: '#EBF5F0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <LucideIcon name="arrow-down-left" size={14} color="#3E7B58" />
              </div>
              <span style={{ fontFamily: FONTS.sans, fontWeight: 500, fontSize: 13, color: '#7A847E' }}>
                Income
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'baseline', marginTop: 7 }}>
              <span style={{ fontFamily: FONTS.sans, fontWeight: 600, fontSize: 14, color: '#17201A', marginRight: 2 }}>
                ₦
              </span>
              <span style={{ fontFamily: FONTS.serif, fontWeight: 600, fontSize: 23, color: '#17201A', letterSpacing: -0.4 }}>
                265,000
              </span>
            </div>

            <div style={{ marginTop: 9, fontFamily: FONTS.sans, fontSize: 11.5, lineHeight: '15px', color: '#737D77' }}>
              Salary + 1 other inflow{' '}
              <span style={{ fontWeight: 600, color: '#3B6E52' }}>(+₦30k)</span>
            </div>
          </div>

          {/* Right Card: Expenses */}
          <div
            style={{
              flex: 1,
              backgroundColor: 'rgba(255, 255, 255, 0.92)',
              borderRadius: 18,
              padding: 14,
              border: '1px solid #EAE6DC',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <div
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 8,
                  backgroundColor: '#FBECE6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <LucideIcon name="arrow-up-right" size={14} color="#966238" />
              </div>
              <span style={{ fontFamily: FONTS.sans, fontWeight: 500, fontSize: 13, color: '#7A847E' }}>
                Expenses
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'baseline', marginTop: 7 }}>
              <span style={{ fontFamily: FONTS.sans, fontWeight: 600, fontSize: 14, color: '#17201A', marginRight: 2 }}>
                ₦
              </span>
              <span style={{ fontFamily: FONTS.serif, fontWeight: 600, fontSize: 23, color: '#17201A', letterSpacing: -0.4 }}>
                154,000
              </span>
            </div>

            <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 5 }}>
              <div style={{ display: 'flex', flexDirection: 'row', height: 6, gap: 3 }}>
                <div style={{ flex: 38, backgroundColor: '#8BCBAA', borderRadius: 3 }} />
                <div style={{ flex: 28, backgroundColor: '#ECC96E', borderRadius: 3 }} />
                <div style={{ flex: 34, backgroundColor: '#9DC9EA', borderRadius: 3 }} />
              </div>
              <div style={{ fontFamily: FONTS.sans, fontSize: 11.5, lineHeight: '15px', color: '#737D77' }}>
                Mostly spent on <span style={{ fontWeight: 600, color: '#3F4943' }}>Food (38%)</span>
              </div>
            </div>
          </div>
        </div>

        {/* 6. RECENT TRANSACTIONS CARD */}
        <div
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.92)',
            borderRadius: 18,
            padding: 15,
            border: '1px solid #EAE6DC',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 4,
            }}
          >
            <span style={{ fontFamily: FONTS.sans, fontWeight: 500, fontSize: 13, color: '#7A847E' }}>
              Recent transactions
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <span style={{ fontFamily: FONTS.sans, fontWeight: 500, fontSize: 12.5, color: '#4A7A5E' }}>
                See all
              </span>
              <LucideIcon name="chevron-right" size={14} color="#4A7A5E" />
            </div>
          </div>

          {[
            {
              initials: 'CR',
              title: 'Chicken Republic',
              sub: 'Eating Out · GTBank · 2:14 PM',
              amount: '-₦4,500',
              needsTag: false,
            },
            {
              initials: 'AO',
              title: 'Adebayo Oluwaseun',
              sub: adebayoTaggedCategory
                ? `${adebayoTaggedCategory} · GTBank · Yesterday`
                : 'Tap to categorise · GTBank · Yesterday',
              amount: '-₦12,500',
              needsTag: !adebayoTaggedCategory,
            },
            {
              initials: 'MT',
              title: 'MTN Airtime & Data',
              sub: 'Bills & Utilities · Access · Nov 15',
              amount: '-₦2,000',
              needsTag: false,
            },
          ].map((tx, idx) => (
            <div key={tx.initials}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  paddingTop: 9,
                  paddingBottom: 9,
                  gap: 11,
                }}
              >
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 19,
                    backgroundColor: '#EBF5F0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: FONTS.sans,
                    fontWeight: 600,
                    fontSize: 12,
                    color: '#3B6E52',
                  }}
                >
                  {tx.initials}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: FONTS.sans, fontWeight: 500, fontSize: 14, color: '#17201A' }}>
                    {tx.title}
                  </div>
                  <div style={{ fontFamily: FONTS.sans, fontSize: 12, color: '#7A847E', marginTop: 1 }}>
                    {tx.sub}
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 3 }}>
                  <span style={{ fontFamily: FONTS.sans, fontWeight: 600, fontSize: 14, color: '#17201A' }}>
                    {tx.amount}
                  </span>
                  {tx.needsTag && (
                    <span
                      style={{
                        backgroundColor: '#FAF1D6',
                        padding: '1px 8px',
                        borderRadius: 999,
                        border: '1px solid #E6D29A',
                        fontFamily: FONTS.sans,
                        fontWeight: 600,
                        fontSize: 10,
                        color: '#785B1A',
                      }}
                    >
                      Tag
                    </span>
                  )}
                </div>
              </div>
              {idx < 2 && <div style={{ height: 1, backgroundColor: '#E6E4DA' }} />}
            </div>
          ))}
        </div>
      </div>

      {/* Prominent Bottom Tab Bar */}
      <RealProminentTabBar activeTab="home" />

      {/* "Something look wrong?" Check Sheet Modal (from index.tsx lines 1117-1165) */}
      {checkSheetProgress > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: `rgba(15, 23, 19, ${0.46 * checkSheetProgress})`,
            backdropFilter: `blur(${4 * checkSheetProgress}px)`,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
            zIndex: 95,
          }}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderTopLeftRadius: 22,
              borderTopRightRadius: 22,
              padding: '20px 20px 155px',
              display: 'flex',
              flexDirection: 'column',
              gap: 11,
              transform: `translateY(${(1 - checkSheetProgress) * 320}px)`,
              boxShadow: '0 -12px 36px rgba(0,0,0,0.18)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontFamily: FONTS.serif, fontWeight: 600, fontSize: 22, color: '#17201A' }}>
                Something look wrong?
              </span>
              <LucideIcon name="x" size={20} color="#5A645D" />
            </div>
            <div style={{ fontFamily: FONTS.sans, fontSize: 14, lineHeight: '20px', color: '#5A645D' }}>
              This debit of <span style={{ fontWeight: 600, color: '#17201A' }}>₦55,000</span> at{' '}
              <span style={{ fontWeight: 600, color: '#17201A' }}>POS/ZENITH-VI</span> is 3.4×
              larger than your usual POS spend.
            </div>
            <div
              style={{
                marginTop: 4,
                height: 48,
                borderRadius: 12,
                backgroundColor: '#F5A623',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
              }}
            >
              <LucideIcon name="check" size={16} color="#1A1200" strokeWidth={2.4} />
              <span style={{ fontFamily: FONTS.sans, fontWeight: 600, fontSize: 15, color: '#1A1200' }}>
                Yes, I recognise this
              </span>
            </div>
            <div
              style={{
                height: 46,
                borderRadius: 12,
                border: '1px solid #E6E4DA',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: FONTS.sans,
                fontWeight: 600,
                fontSize: 13.5,
                color: '#B3261E',
              }}
            >
              Copy details for my bank & mark Disputed
            </div>
          </div>
        </div>
      )}

      {/* Quick One-Tap Category Picker Sheet (from index.tsx lines 1168-1203) */}
      {categoriseSheetProgress > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: `rgba(15, 23, 19, ${0.46 * categoriseSheetProgress})`,
            backdropFilter: `blur(${4 * categoriseSheetProgress}px)`,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
            zIndex: 95,
          }}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderTopLeftRadius: 22,
              borderTopRightRadius: 22,
              padding: '20px 20px 155px',
              display: 'flex',
              flexDirection: 'column',
              gap: 11,
              transform: `translateY(${(1 - categoriseSheetProgress) * 320}px)`,
              boxShadow: '0 -12px 36px rgba(0,0,0,0.18)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontFamily: FONTS.serif, fontWeight: 600, fontSize: 22, color: '#17201A' }}>
                Categorise transfer
              </span>
              <LucideIcon name="x" size={20} color="#5A645D" />
            </div>
            <div style={{ fontFamily: FONTS.sans, fontSize: 14, lineHeight: '20px', color: '#5A645D' }}>
              Assign a category to{' '}
              <span style={{ fontWeight: 600, color: '#17201A' }}>Adebayo Oluwaseun</span> (-₦12,500).
              Sparrow will remember this for next time.
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
              {[
                'Food & Groceries',
                'Transport & Fuel',
                'Eating Out',
                'Data & Airtime',
                'Household',
                'Family & Friends',
              ].map((cat) => {
                const selected = adebayoTaggedCategory === cat
                return (
                  <div
                    key={cat}
                    style={{
                      padding: '8px 13px',
                      borderRadius: 999,
                      border: `1px solid ${selected ? '#1F5D3A' : '#E6E4DA'}`,
                      backgroundColor: selected ? '#1F5D3A' : '#F7F6F0',
                      fontFamily: FONTS.sans,
                      fontWeight: 500,
                      fontSize: 13,
                      color: selected ? '#FFFFFF' : '#17201A',
                    }}
                  >
                    {cat}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/**
 * 100% Authentic Replica of InsightsScreen (v2/src/app/(tabs)/insights.tsx)
 */
export const RealInsightsScreen: React.FC<{
  chartProgress?: number
  scrollY?: number
}> = ({ chartProgress = 1, scrollY = 0 }) => {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        backgroundColor: '#F7F6F0',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          paddingLeft: 16,
          paddingRight: 16,
          paddingTop: 6,
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          transform: `translateY(${-scrollY}px)`,
        }}
      >
        {/* Top Header */}
        <div>
          <div style={{ fontFamily: FONTS.serif, fontWeight: 700, fontSize: 26, color: '#17201A' }}>
            Insights
          </div>
          <div style={{ fontFamily: FONTS.sans, fontSize: 13, color: '#5A645D', marginTop: 2 }}>
            Nov 2026 · Combined (2 banks)
          </div>
        </div>

        {/* CARD 1: CASHFLOW (12-Month Vertical Stacked Capsule Chart) */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 16,
            padding: 16,
            border: '1px solid #E6E4DA',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontFamily: FONTS.serif, fontWeight: 600, fontSize: 18, color: '#17201A' }}>
              Cashflow
            </span>
            <div
              style={{
                display: 'flex',
                backgroundColor: '#F7F6F0',
                borderRadius: 999,
                padding: 2,
                border: '1px solid #E6E4DA',
              }}
            >
              {['Year', 'Quarter', 'Month'].map((t) => (
                <div
                  key={t}
                  style={{
                    padding: '4px 10px',
                    borderRadius: 999,
                    backgroundColor: t === 'Month' ? '#17201A' : 'transparent',
                    color: t === 'Month' ? '#FFFFFF' : '#5A645D',
                    fontFamily: FONTS.sans,
                    fontWeight: 600,
                    fontSize: 11,
                  }}
                >
                  {t}
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10 }}>
            <span style={{ fontFamily: FONTS.serif, fontWeight: 600, fontSize: 28, color: '#17201A' }}>
              +₦130,000
            </span>
            <span
              style={{
                backgroundColor: '#E4EEE7',
                color: '#2E7D4F',
                padding: '3px 8px',
                borderRadius: 999,
                fontFamily: FONTS.sans,
                fontWeight: 600,
                fontSize: 11.5,
              }}
            >
              ↗ 18% net
            </span>
          </div>

          {/* 12-Month Vertical Stacked Capsule Bar Chart */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              height: 126,
              marginTop: 14,
              paddingLeft: 4,
              paddingRight: 4,
            }}
          >
            {CASHFLOW_MONTHS.map((col) => {
              const incH = Math.round(col.inc * chartProgress)
              const expH = Math.round(col.exp * chartProgress)
              const emptyH = Math.max(12, 102 - incH - expH)
              return (
                <div
                  key={col.m}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 3,
                  }}
                >
                  <div
                    style={{
                      width: 11,
                      height: emptyH,
                      borderRadius: 6,
                      backgroundColor: '#EAE8DF',
                    }}
                  />
                  <div
                    style={{
                      width: 11,
                      height: incH,
                      borderRadius: 6,
                      backgroundColor: '#1F5D3A',
                      position: 'relative',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {col.selected && (
                      <div
                        style={{
                          width: 7,
                          height: 7,
                          borderRadius: '50%',
                          backgroundColor: '#FFFFFF',
                          border: '2px solid #1F5D3A',
                        }}
                      />
                    )}
                  </div>
                  <div
                    style={{
                      width: 11,
                      height: expH,
                      borderRadius: 6,
                      backgroundColor: '#F5A623',
                    }}
                  />
                  <span
                    style={{
                      fontFamily: FONTS.sans,
                      fontSize: 9.5,
                      fontWeight: col.selected ? 700 : 500,
                      color: col.selected ? '#17201A' : '#7A847E',
                      marginTop: 2,
                    }}
                  >
                    {col.m}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* CARD 2: SPENDING (3 Proportional Category Block Columns) */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 16,
            padding: 16,
            border: '1px solid #E6E4DA',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontFamily: FONTS.serif, fontWeight: 600, fontSize: 18, color: '#17201A' }}>
              Spending
            </span>
            <span
              style={{
                backgroundColor: '#F7F6F0',
                padding: '3px 9px',
                borderRadius: 999,
                fontFamily: FONTS.sans,
                fontWeight: 600,
                fontSize: 11,
                color: '#5A645D',
              }}
            >
              3-mo avg 68%
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 6 }}>
            <span style={{ fontFamily: FONTS.serif, fontWeight: 600, fontSize: 32, color: '#17201A' }}>
              60%
            </span>
            <span style={{ fontFamily: FONTS.sans, fontSize: 12.5, color: '#5A645D' }}>
              of ₦200k budget · ₦6,667/day safe
            </span>
          </div>

          {/* 3 Proportional Category Block Columns (from insights.tsx lines 450-496) */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'flex-end',
              height: 132,
              gap: 8,
              marginTop: 12,
            }}
          >
            {[
              {
                pct: '81%',
                name: 'Eating Out',
                amt: '₦28,400',
                h: 126,
                flex: 1.15,
                color: '#9A6400',
                bg: 'rgba(154, 100, 0, 0.14)',
              },
              {
                pct: '64%',
                name: 'Power & Fuel',
                amt: '₦32,000',
                h: 106,
                flex: 1,
                color: '#1F7A7A',
                bg: 'rgba(31, 122, 122, 0.14)',
              },
              {
                pct: '57%',
                name: 'Groceries',
                amt: '₦45,200',
                h: 94,
                flex: 0.95,
                color: '#2E7D4F',
                bg: 'rgba(46, 125, 79, 0.14)',
              },
            ].map((b) => (
              <div
                key={b.name}
                style={{
                  flex: b.flex,
                  height: Math.round(b.h * chartProgress),
                  backgroundColor: b.bg,
                  border: `1.5px solid ${b.color}`,
                  borderRadius: 14,
                  padding: 10,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <span
                  style={{
                    fontFamily: FONTS.serif,
                    fontWeight: 600,
                    fontSize: 21,
                    color: b.color,
                  }}
                >
                  {b.pct}
                </span>
                <div>
                  <div style={{ fontFamily: FONTS.sans, fontWeight: 600, fontSize: 12, color: '#17201A' }}>
                    {b.name}
                  </div>
                  <div style={{ fontFamily: FONTS.sans, fontSize: 11, color: '#5A645D' }}>
                    {b.amt}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* MONTHLY OBSERVATIONS (Bank Charges & Stamp Duty) */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 16,
            padding: 14,
            border: '1px solid #E6E4DA',
          }}
        >
          <div
            style={{
              fontFamily: FONTS.sans,
              fontWeight: 700,
              fontSize: 10,
              letterSpacing: 0.8,
              color: '#9A6400',
            }}
          >
            BANK CHARGES & STAMP DUTY
          </div>
          <div
            style={{
              fontFamily: FONTS.serif,
              fontWeight: 600,
              fontSize: 15.5,
              color: '#17201A',
              marginTop: 3,
            }}
          >
            ₦970 lost to bank charges & stamp duty
          </div>
          <div style={{ fontFamily: FONTS.sans, fontSize: 12, color: '#5A645D', marginTop: 2 }}>
            14 NIP transfer fees + 3 CBN electronic levy deductions across GTBank & Access.
          </div>
        </div>
      </div>

      <RealProminentTabBar activeTab="insights" />
    </div>
  )
}
