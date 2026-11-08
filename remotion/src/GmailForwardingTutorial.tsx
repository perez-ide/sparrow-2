import React from 'react'
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion'

export const VIDEO_WIDTH = 1080
export const VIDEO_HEIGHT = 1920
export const VIDEO_FPS = 30

// Exact 60.0 seconds (1800 frames at 30fps): 90 + (10 * 162) + 90 = 1800
export const INTRO_FRAMES = 90
export const STEP_FRAMES = 162
export const OUTRO_FRAMES = 90

export interface TypingOverlayConfig {
  text: string
  /** Position in % (0..100) of the 2752x1536 screenshot where text is rendered */
  xPercent: number
  yPercent: number
  fontSizePx: number
  label: string
  /** Optional mask that hides an autocomplete popup until typing finishes */
  popupMask?: {
    xPercent: number
    yPercent: number
    wPercent: number
    hPercent: number
  }
}

export interface TutorialStep {
  stepNumber: number
  imageFile: string
  phaseLabel: string
  title: string
  subtitle: string
  /** Target center in percentage (0..100) of the 2752x1536 screenshot */
  targetX: number
  targetY: number
  /** Highlight box size in percentage (0..100) of the screenshot */
  boxW: number
  boxH: number
  /** Cursor start position in percentage */
  cursorStartX: number
  cursorStartY: number
  /** Peak zoom factor when focusing on the target inside the portrait stage */
  zoomScale: number
  /** Optional live typing motion graphic inside the screenshot input box */
  typing?: TypingOverlayConfig
  /** Optional secondary badge note (e.g. backend auto-confirm on Step 6) */
  badgeNote?: string
  /** Bottom motion-graphic callout text during the digest pause */
  digestTakeaway: string
}

export const STEPS: TutorialStep[] = [
  {
    stepNumber: 1,
    imageFile: '1.jpg',
    phaseLabel: 'PART 1 · OPEN SETTINGS',
    title: 'Tap the Settings Gear Icon',
    subtitle:
      'Open mail.google.com in your browser (on mobile, request Desktop site) and click the gear icon at the top right.',
    targetX: 78.45,
    targetY: 12.1,
    boxW: 3.8,
    boxH: 5.8,
    cursorStartX: 58,
    cursorStartY: 36,
    zoomScale: 2.35,
    digestTakeaway: 'Gear icon clicked — Quick Settings drawer opens next.',
  },
  {
    stepNumber: 2,
    imageFile: '2.jpg',
    phaseLabel: 'PART 1 · OPEN SETTINGS',
    title: 'Click "See all settings"',
    subtitle:
      'At the top of the Quick settings panel on the right, click the "See all settings" button.',
    targetX: 84.4,
    targetY: 24.0,
    boxW: 17.6,
    boxH: 5.0,
    cursorStartX: 78.45,
    cursorStartY: 12.1,
    zoomScale: 2.35,
    digestTakeaway: 'Opening the full Gmail Settings screen.',
  },
  {
    stepNumber: 3,
    imageFile: '3.jpg',
    phaseLabel: 'PART 2 · ADD SPARROW ADDRESS',
    title: 'Open "Forwarding and POP/IMAP"',
    subtitle:
      'Look along the top row of Settings tabs and click "Forwarding and POP/IMAP".',
    targetX: 58.0,
    targetY: 25.6,
    boxW: 12.6,
    boxH: 4.4,
    cursorStartX: 36,
    cursorStartY: 25.6,
    zoomScale: 2.25,
    digestTakeaway: 'Switched to the Forwarding & POP/IMAP tab.',
  },
  {
    stepNumber: 4,
    imageFile: '4.jpg',
    phaseLabel: 'PART 2 · ADD SPARROW ADDRESS',
    title: 'Click "Add a forwarding address"',
    subtitle:
      'In the first section ("Forwarding"), click the "Add a forwarding address" button.',
    targetX: 39.8,
    targetY: 28.2,
    boxW: 12.4,
    boxH: 4.0,
    cursorStartX: 55.0,
    cursorStartY: 26.0,
    zoomScale: 2.25,
    digestTakeaway: 'A popup box now asks for your Sparrow address.',
  },
  {
    stepNumber: 5,
    imageFile: '5.jpg',
    phaseLabel: 'PART 2 · ADD SPARROW ADDRESS',
    title: 'Enter Your Sparrow Address',
    subtitle:
      'Type or paste your private Sparrow address into the input field, then click the blue "Next" button.',
    targetX: 62.8,
    targetY: 66.8,
    boxW: 6.6,
    boxH: 5.6,
    cursorStartX: 48.0,
    cursorStartY: 58.8,
    zoomScale: 2.15,
    typing: {
      text: 'tunde-4829@track.sparrow.ng',
      xPercent: 35.65,
      yPercent: 57.6,
      fontSizePx: 15,
      label: 'TYPING YOUR SPARROW ADDRESS',
    },
    digestTakeaway: 'Address entered — next we confirm it in one click.',
  },
  {
    stepNumber: 6,
    imageFile: '6.jpg',
    phaseLabel: 'PART 2 · AUTO-VERIFICATION',
    title: 'Click "Proceed" to Verify',
    subtitle:
      'Click "Proceed" in the popup window. Sparrow\'s server automatically clicks the confirmation link sent by Google.',
    targetX: 38.2,
    targetY: 34.0,
    boxW: 5.8,
    boxH: 4.5,
    cursorStartX: 50.0,
    cursorStartY: 48.0,
    zoomScale: 2.25,
    badgeNote: 'Sparrow Backend auto-clicks Google\'s confirmation link in ~2s',
    digestTakeaway:
      'Verified automatically in the background — no email link to hunt for.',
  },
  {
    stepNumber: 7,
    imageFile: '7.jpg',
    phaseLabel: 'PART 3 · FILTER BANK ALERTS ONLY',
    title: 'Click "creating a filter!"',
    subtitle:
      'Refresh Settings and your Sparrow address is active. Click "creating a filter!" so only your bank alerts are forwarded.',
    targetX: 57.1,
    targetY: 37.9,
    boxW: 8.4,
    boxH: 3.6,
    cursorStartX: 42.0,
    cursorStartY: 31.0,
    zoomScale: 2.25,
    digestTakeaway: 'Filter builder opened — now enter your bank sender.',
  },
  {
    stepNumber: 8,
    imageFile: '8.jpg',
    phaseLabel: 'PART 3 · FILTER BANK ALERTS ONLY',
    title: 'Type Your Bank Alert Email',
    subtitle:
      'In the "From" field, type your bank\'s alert sender (e.g. GeNS@gtbank.com), then click "Create filter".',
    targetX: 49.5,
    targetY: 49.6,
    boxW: 7.0,
    boxH: 4.6,
    cursorStartX: 34.0,
    cursorStartY: 20.5,
    zoomScale: 2.15,
    typing: {
      text: 'GeNS@gtbank.com',
      xPercent: 26.15,
      yPercent: 19.35,
      fontSizePx: 12,
      label: 'TYPING BANK SENDER EMAIL',
      popupMask: {
        xPercent: 25.8,
        yPercent: 21.8,
        wPercent: 25.5,
        hPercent: 6.9,
      },
    },
    digestTakeaway: 'Bank sender matched — next choose where to forward.',
  },
  {
    stepNumber: 9,
    imageFile: '9.jpg',
    phaseLabel: 'PART 3 · FILTER BANK ALERTS ONLY',
    title: 'Tick "Forward it to" & Create Filter',
    subtitle:
      'Check the box next to "Forward it to", select your Sparrow address, and click "Create filter".',
    targetX: 57.8,
    targetY: 75.2,
    boxW: 8.8,
    boxH: 5.4,
    cursorStartX: 21.0,
    cursorStartY: 42.1,
    zoomScale: 2.1,
    digestTakeaway: 'Filter created — only bank alerts will forward to Sparrow.',
  },
  {
    stepNumber: 10,
    imageFile: '10.jpg',
    phaseLabel: 'PART 4 · FINISH',
    title: 'Click "Save Changes"',
    subtitle:
      'Click "Save Changes" at the bottom of Settings. Every future bank alert now routes into Sparrow automatically.',
    targetX: 53.5,
    targetY: 89.4,
    boxW: 7.6,
    boxH: 4.2,
    cursorStartX: 50.0,
    cursorStartY: 68.0,
    zoomScale: 2.25,
    digestTakeaway: 'All 10 steps complete — Sparrow is now listening for alerts.',
  },
]

export const TOTAL_DURATION_FRAMES =
  INTRO_FRAMES + STEPS.length * STEP_FRAMES + OUTRO_FRAMES

/* ------------------------------------------------------------------ */
/* Portrait Intro Scene (3.0 seconds / 90 frames)                      */
/* ------------------------------------------------------------------ */
const IntroScene: React.FC = () => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  const enter = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 110 },
  })

  const badgePulse = Math.sin((frame / fps) * Math.PI * 2.5) * 0.5 + 0.5

  const fadeOut = interpolate(
    frame,
    [INTRO_FRAMES - 14, INTRO_FRAMES],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  )

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#FBF8F1',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 56,
        opacity: fadeOut,
        fontFamily: '-apple-system, BlinkMacSystemFont, "Inter", sans-serif',
      }}
    >
      <Audio src={staticFile('audio/success-chime.wav')} volume={0.5} />

      {/* Decorative ambient blobs */}
      <div
        style={{
          position: 'absolute',
          width: 680,
          height: 680,
          borderRadius: 340,
          backgroundColor: 'rgba(245, 166, 35, 0.16)',
          top: -180,
          right: -180,
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 740,
          height: 740,
          borderRadius: 370,
          backgroundColor: 'rgba(31, 93, 58, 0.12)',
          bottom: -200,
          left: -200,
        }}
      />

      <div
        style={{
          transform: `scale(${interpolate(enter, [0, 1], [0.92, 1])}) translateY(${interpolate(
            enter,
            [0, 1],
            [36, 0]
          )}px)`,
          opacity: enter,
          width: '100%',
          backgroundColor: '#FFFFFF',
          borderRadius: 44,
          padding: '72px 56px',
          border: '2.5px solid #EAE6DC',
          boxShadow: '0 32px 72px rgba(26, 18, 0, 0.10)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
        }}
      >
        {/* Wordmark */}
        <div
          style={{
            fontSize: 46,
            fontWeight: 900,
            color: '#17201A',
            letterSpacing: -1.5,
            marginBottom: 28,
          }}
        >
          sparrow<span style={{ color: '#F5A623' }}>.</span>
        </div>

        <div
          style={{
            backgroundColor: '#E4EEE7',
            color: '#1F5D3A',
            padding: '12px 28px',
            borderRadius: 999,
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: 1.0,
            marginBottom: 32,
          }}
        >
          1-MINUTE STEP-BY-STEP GUIDE
        </div>

        <div
          style={{
            fontSize: 64,
            fontWeight: 800,
            color: '#17201A',
            lineHeight: 1.12,
            letterSpacing: -1.4,
            marginBottom: 28,
          }}
        >
          Connect Gmail Alert Forwarding
        </div>

        <div
          style={{
            fontSize: 32,
            color: '#5A645D',
            lineHeight: 1.45,
            marginBottom: 44,
          }}
        >
          Follow 10 calm, guided steps with pauses in between so your bank
          alerts flow into Sparrow automatically.
        </div>

        {/* 3-phase overview pills */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
            width: '100%',
          }}
        >
          {[
            '1. Open Gmail Settings in Browser',
            '2. Add Your Sparrow Forwarding Address',
            '3. Filter Only Your Bank Alert Emails',
          ].map((item, i) => (
            <div
              key={i}
              style={{
                backgroundColor: '#FBF8F1',
                border: '2px solid #E6E1D4',
                borderRadius: 22,
                padding: '20px 28px',
                fontSize: 27,
                fontWeight: 700,
                color: '#1F5D3A',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow:
                  i === 0
                    ? `0 0 ${12 + badgePulse * 10}px rgba(245, 166, 35, 0.25)`
                    : 'none',
              }}
            >
              {item}
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  )
}

/* ------------------------------------------------------------------ */
/* Portrait Step Scene (5.4 seconds / 162 frames per step)             */
/* ------------------------------------------------------------------ */
const StepScene: React.FC<{ step: TutorialStep; totalSteps: number }> = ({
  step,
  totalSteps,
}) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  const hasTyping = !!step.typing
  const TYPING_START = 28
  const TYPING_END = 84
  const CLICK_FRAME = hasTyping ? 108 : 82
  const DIGEST_START = CLICK_FRAME + 10

  // Smooth fade in/out with a calm hold at the end
  const sceneOpacity = interpolate(
    frame,
    [0, 10, STEP_FRAMES - 10, STEP_FRAMES],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  )

  // Phase 1 (frames 0..22): Hold full uncropped 16:9 screenshot so viewer sees everything
  // Phase 2 (frames 22..58): Smoothly zoom in and center the exact point of interaction
  const zoomIn = spring({
    frame: Math.max(0, frame - 22),
    fps,
    config: { damping: 20, stiffness: 62, mass: 1.05 },
  })

  const scale = interpolate(zoomIn, [0, 1], [1.0, step.zoomScale])

  // Focus point during typing/two-stage action vs clicking: centers the input/checkbox first, then centers the button
  const isTwoStageStep9 = step.stepNumber === 9
  const focusShiftToButton = hasTyping
    ? spring({
        frame: Math.max(0, frame - (TYPING_END - 4)),
        fps,
        config: { damping: 18, stiffness: 80 },
      })
    : isTwoStageStep9
    ? spring({
        frame: Math.max(0, frame - 52),
        fps,
        config: { damping: 18, stiffness: 80 },
      })
    : 1

  const activeFocusX =
    hasTyping && step.typing
      ? interpolate(
          focusShiftToButton,
          [0, 1],
          [step.typing.xPercent + 12, step.targetX]
        )
      : isTwoStageStep9
      ? interpolate(focusShiftToButton, [0, 1], [31.0, step.targetX])
      : step.targetX

  const activeFocusY =
    hasTyping && step.typing
      ? interpolate(
          focusShiftToButton,
          [0, 1],
          [step.typing.yPercent + 2, step.targetY]
        )
      : isTwoStageStep9
      ? interpolate(focusShiftToButton, [0, 1], [42.1, step.targetY])
      : step.targetY

  // Exact target centering: at zoomIn=0 (scale=1), translate=(0%, 0%) showing the full uncropped screenshot.
  // At zoomIn=1, translate=(50 - activeFocusX %, 50 - activeFocusY %) placing the interaction point at dead center (50%, 50%).
  const translateXPercent = interpolate(
    zoomIn,
    [0, 1],
    [0, 50 - activeFocusX]
  )
  const translateYPercent = interpolate(
    zoomIn,
    [0, 1],
    [0, 50 - activeFocusY]
  )

  // Typing progress (frames 28..84)
  const typedText = step.typing ? step.typing.text : ''
  const typedChars = hasTyping
    ? Math.floor(
        interpolate(frame, [TYPING_START, TYPING_END], [0, typedText.length], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      )
    : 0
  const visibleTyped = typedText.slice(0, typedChars)
  const caretBlink = Math.floor(frame / 8) % 2 === 0

  // Keystroke audio trigger frames
  const keystrokeFrames: number[] = []
  if (hasTyping) {
    for (let f = TYPING_START; f <= TYPING_END; f += 4) {
      keystrokeFrames.push(f)
    }
  }

  // Cursor glide to click target
  const cursorGlideStart = hasTyping ? TYPING_END : 36
  const cursorMove = spring({
    frame: Math.max(0, frame - cursorGlideStart),
    fps,
    config: { damping: 18, stiffness: 85 },
  })

  const cursorX = interpolate(
    cursorMove,
    [0, 1],
    [step.cursorStartX, step.targetX]
  )
  const cursorY = interpolate(
    cursorMove,
    [0, 1],
    [step.cursorStartY, step.targetY]
  )

  // Click press down + expanding ripple
  const clickDelta = frame - CLICK_FRAME
  const isClicking = clickDelta >= 0 && clickDelta <= 14
  const cursorPressScale = isClicking
    ? interpolate(clickDelta, [0, 4, 14], [1, 0.8, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 1

  const rippleProgress = interpolate(
    frame,
    [CLICK_FRAME, CLICK_FRAME + 30],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  )
  const rippleOpacity = interpolate(
    frame,
    [CLICK_FRAME, CLICK_FRAME + 6, CLICK_FRAME + 30],
    [0, 0.95, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  )

  const pulse = Math.sin((frame / fps) * Math.PI * 3) * 0.5 + 0.5

  // Digest / Processing pause card entrance (last ~2 seconds of the step)
  const isDigestPhase = frame >= DIGEST_START
  const digestEnter = spring({
    frame: Math.max(0, frame - DIGEST_START),
    fps,
    config: { damping: 15, stiffness: 120 },
  })

  // Step 8 autocomplete popup reveal right as typing completes
  const popupReveal = spring({
    frame: Math.max(0, frame - (TYPING_END - 8)),
    fps,
    config: { damping: 16, stiffness: 120 },
  })

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#FBF8F1',
        opacity: sceneOpacity,
        padding: '48px 44px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Inter", sans-serif',
      }}
    >
      {/* Sound Effects for this Step */}
      <Sequence from={2}>
        <Audio src={staticFile('audio/step-chime.wav')} volume={0.45} />
      </Sequence>

      {keystrokeFrames.map((kf) => (
        <Sequence key={kf} from={kf} durationInFrames={6}>
          <Audio src={staticFile('audio/type-key.wav')} volume={0.45} />
        </Sequence>
      ))}

      <Sequence from={CLICK_FRAME}>
        <Audio src={staticFile('audio/click.wav')} volume={0.85} />
      </Sequence>

      {(step.stepNumber === 6 || step.stepNumber === 10) && (
        <Sequence from={CLICK_FRAME + 10}>
          <Audio src={staticFile('audio/success-chime.wav')} volume={0.6} />
        </Sequence>
      )}

      {/* 1. TOP PORTRAIT HEADER: Step Pill + Segmented Bar + Title & Instruction */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 32,
          padding: '32px 36px',
          border: '2px solid #E6E1D4',
          boxShadow: '0 16px 40px rgba(26, 18, 0, 0.06)',
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
        }}
      >
        {/* Top Row: Step Badge + Phase Label */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              backgroundColor: '#1F5D3A',
              color: '#FFFFFF',
              padding: '10px 22px',
              borderRadius: 999,
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: 0.6,
            }}
          >
            <span>
              STEP {step.stepNumber} OF {totalSteps}
            </span>
          </div>

          <div
            style={{
              fontSize: 19,
              fontWeight: 700,
              color: '#7A4A00',
              backgroundColor: '#FDF0D5',
              padding: '10px 20px',
              borderRadius: 999,
              letterSpacing: 0.7,
            }}
          >
            {step.phaseLabel}
          </div>
        </div>

        {/* 10-Step Segmented Progress Bar */}
        <div style={{ display: 'flex', gap: 8, width: '100%' }}>
          {Array.from({ length: totalSteps }).map((_, idx) => {
            const done = idx + 1 < step.stepNumber
            const current = idx + 1 === step.stepNumber
            const fillPct = done
              ? 100
              : current
              ? (frame / STEP_FRAMES) * 100
              : 0
            return (
              <div
                key={idx}
                style={{
                  flex: 1,
                  height: 10,
                  borderRadius: 5,
                  backgroundColor: '#EAE5D9',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${fillPct}%`,
                    height: '100%',
                    backgroundColor: current ? '#F5A623' : '#1F5D3A',
                  }}
                />
              </div>
            )
          })}
        </div>

        {/* Step Title & Plain-English Instruction */}
        <div
          style={{
            fontSize: 44,
            fontWeight: 800,
            color: '#17201A',
            letterSpacing: -0.9,
            lineHeight: 1.15,
            marginTop: 4,
          }}
        >
          {step.title}
        </div>

        <div
          style={{
            fontSize: 27,
            fontWeight: 500,
            color: '#4E5650',
            lineHeight: 1.4,
          }}
        >
          {step.subtitle}
        </div>
      </div>

      {/* 2. CENTER PORTRAIT STAGE: Uncropped 16:9 Browser Overview -> Centered Target Zoom */}
      <div
        style={{
          width: '100%',
          height: 760,
          backgroundColor: '#161B18',
          borderRadius: 34,
          border: '3px solid #DFD9CA',
          boxShadow: '0 24px 56px rgba(16, 20, 18, 0.18)',
          overflow: 'hidden',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Top Studio Status Bar */}
        <div
          style={{
            height: 64,
            backgroundColor: '#1E2521',
            borderBottom: '1.5px solid rgba(255, 255, 255, 0.08)',
            padding: '0 28px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0,
            zIndex: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 14,
                height: 14,
                borderRadius: 7,
                backgroundColor: '#FF5F56',
              }}
            />
            <div
              style={{
                width: 14,
                height: 14,
                borderRadius: 7,
                backgroundColor: '#FFBD2E',
              }}
            />
            <div
              style={{
                width: 14,
                height: 14,
                borderRadius: 7,
                backgroundColor: '#27C93F',
              }}
            />
            <span
              style={{
                marginLeft: 12,
                fontSize: 19,
                fontWeight: 600,
                color: '#B8C2BC',
              }}
            >
              mail.google.com · Desktop View
            </span>
          </div>

          <div
            style={{
              backgroundColor:
                zoomIn > 0.4
                  ? 'rgba(245, 166, 35, 0.18)'
                  : 'rgba(255, 255, 255, 0.08)',
              border: `1.5px solid ${
                zoomIn > 0.4 ? '#F5A623' : 'rgba(255, 255, 255, 0.16)'
              }`,
              color: zoomIn > 0.4 ? '#F5A623' : '#D5DDD8',
              padding: '6px 16px',
              borderRadius: 999,
              fontSize: 16,
              fontWeight: 800,
              letterSpacing: 0.7,
            }}
          >
            {zoomIn > 0.4 ? 'TARGET CENTERED' : 'FULL SCREEN OVERVIEW'}
          </div>
        </div>

        {/* Viewport Body (696px tall) */}
        <div
          style={{
            flex: 1,
            width: '100%',
            position: 'relative',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* Inner 2752x1536 Screenshot Stage fitted to 100% width (992x554) so ZERO info is cropped */}
          <div
            style={{
              width: 992,
              height: 554,
              position: 'relative',
              flexShrink: 0,
              transform: `scale(${scale}) translate(${translateXPercent}%, ${translateYPercent}%)`,
              transformOrigin: '50% 50%',
              borderRadius: 14,
              overflow: 'hidden',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.45)',
            }}
          >
          <Img
            src={staticFile(step.imageFile)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
            }}
          />

          {/* Live Character-by-Character Typing Overlay inside Gmail Input Field */}
          {step.typing ? (
            <>
              <div
                style={{
                  position: 'absolute',
                  left: `${step.typing.xPercent}%`,
                  top: `${step.typing.yPercent}%`,
                  display: 'flex',
                  alignItems: 'center',
                  fontFamily: 'Arial, Helvetica, sans-serif',
                  fontSize: step.typing.fontSizePx,
                  fontWeight: 500,
                  color: '#1F1F1F',
                  letterSpacing: 0.1,
                  whiteSpace: 'nowrap',
                  pointerEvents: 'none',
                }}
              >
                <span>{visibleTyped}</span>
                {frame < CLICK_FRAME ? (
                  <span
                    style={{
                      display: 'inline-block',
                      width: 1.8,
                      height: step.typing.fontSizePx * 1.15,
                      backgroundColor: caretBlink ? '#0B57D0' : 'transparent',
                      marginLeft: 1.5,
                    }}
                  />
                ) : null}
              </div>

              {/* Optional mask hiding Step 8 autocomplete card until typing finishes */}
              {step.typing.popupMask ? (
                <div
                  style={{
                    position: 'absolute',
                    left: `${step.typing.popupMask.xPercent}%`,
                    top: `${step.typing.popupMask.yPercent}%`,
                    width: `${step.typing.popupMask.wPercent}%`,
                    height: `${step.typing.popupMask.hPercent}%`,
                    backgroundColor: '#FFFFFF',
                    opacity: 1 - popupReveal,
                    pointerEvents: 'none',
                  }}
                />
              ) : null}
            </>
          ) : null}

          {/* Glowing Highlight Spotlight Box around target button */}
          <div
            style={{
              position: 'absolute',
              left: `${step.targetX - step.boxW / 2}%`,
              top: `${step.targetY - step.boxH / 2}%`,
              width: `${step.boxW}%`,
              height: `${step.boxH}%`,
              borderRadius: 8,
              border: '2.5px solid #F5A623',
              boxShadow: `0 0 ${12 + pulse * 10}px rgba(245, 166, 35, 0.95), inset 0 0 8px rgba(245, 166, 35, 0.28)`,
              backgroundColor: 'rgba(245, 166, 35, 0.14)',
              opacity: hasTyping
                ? interpolate(
                    frame,
                    [TYPING_END - 6, TYPING_END + 6],
                    [0.25, 1],
                    {
                      extrapolateLeft: 'clamp',
                      extrapolateRight: 'clamp',
                    }
                  )
                : 1,
              pointerEvents: 'none',
            }}
          />

          {/* Click Ripple */}
          {frame >= CLICK_FRAME ? (
            <div
              style={{
                position: 'absolute',
                left: `${step.targetX}%`,
                top: `${step.targetY}%`,
                width: 68,
                height: 68,
                marginLeft: -34,
                marginTop: -34,
                borderRadius: 34,
                border: '3px solid #F5A623',
                backgroundColor: 'rgba(245, 166, 35, 0.28)',
                transform: `scale(${interpolate(
                  rippleProgress,
                  [0, 1],
                  [0.25, 1.6]
                )})`,
                opacity: rippleOpacity,
                pointerEvents: 'none',
              }}
            />
          ) : null}

          {/* Animated Custom SVG Pointer Cursor (all baked-in cursors removed!) */}
          <div
            style={{
              position: 'absolute',
              left: `${cursorX}%`,
              top: `${cursorY}%`,
              transform: `scale(${cursorPressScale})`,
              transformOrigin: '3px 3px',
              pointerEvents: 'none',
              filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.45))',
            }}
          >
            <svg width="30" height="30" viewBox="0 0 28 28" fill="none">
              <path
                d="M5.5 3.2L22.4 13.1C23.4 13.7 23.1 15.2 22.0 15.5L15.2 17.2L11.8 23.4C11.2 24.4 9.7 24.1 9.5 23.0L5.5 3.2Z"
                fill="#1F5D3A"
                stroke="#FFFFFF"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>

        {/* Floating Motion Graphic Overlay inside Viewport: Live Typing HUD */}
        {step.typing && frame >= TYPING_START - 6 && frame < CLICK_FRAME + 8 ? (
          <div
            style={{
              position: 'absolute',
              bottom: 28,
              left: 32,
              right: 32,
              backgroundColor: 'rgba(23, 32, 26, 0.94)',
              borderRadius: 24,
              padding: '20px 28px',
              border: '2px solid #F5A623',
              boxShadow: '0 18px 40px rgba(0, 0, 0, 0.45)',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <div
              style={{
                fontSize: 17,
                fontWeight: 800,
                letterSpacing: 1.1,
                color: '#F5A623',
              }}
            >
              {step.typing.label}
            </div>
            <div
              style={{
                fontFamily: 'Menlo, Monaco, "Courier New", monospace',
                fontSize: 32,
                fontWeight: 700,
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <span>{visibleTyped}</span>
              <span
                style={{
                  display: 'inline-block',
                  width: 14,
                  height: 34,
                  backgroundColor: caretBlink ? '#F5A623' : 'transparent',
                  marginLeft: 6,
                }}
              />
            </div>
          </div>
        ) : null}

        {/* Step 6 Backend Auto-Verification Motion Graphic Banner */}
        {step.badgeNote && frame > CLICK_FRAME + 4 ? (
          <div
            style={{
              position: 'absolute',
              top: 28,
              left: 28,
              right: 28,
              transform: `scale(${interpolate(digestEnter, [0, 1], [0.9, 1])})`,
              opacity: digestEnter,
              backgroundColor: '#1F5D3A',
              borderRadius: 24,
              padding: '20px 28px',
              border: '2.5px solid #8BCBAA',
              boxShadow: '0 16px 38px rgba(0, 0, 0, 0.4)',
              display: 'flex',
              alignItems: 'center',
              gap: 18,
              color: '#FFFFFF',
            }}
          >
            <svg width="38" height="38" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" fill="#F5A623" />
              <path
                d="M8 12.5L10.8 15.2L16.2 9.5"
                stroke="#17201A"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span style={{ fontSize: 25, fontWeight: 700, lineHeight: 1.3 }}>
              {step.badgeNote}
            </span>
          </div>
        ) : null}
        </div>
      </div>

      {/* 3. BOTTOM DIGEST / PROCESSING PAUSE BAR (Holds for ~2s after action so user can absorb) */}
      <div
        style={{
          height: 170,
          borderRadius: 28,
          backgroundColor: isDigestPhase ? '#1F5D3A' : '#FFFFFF',
          border: `2px solid ${isDigestPhase ? '#1F5D3A' : '#E6E1D4'}`,
          padding: '24px 34px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 24,
          boxShadow: '0 14px 34px rgba(26, 18, 0, 0.06)',
        }}
      >
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: 32,
            backgroundColor: isDigestPhase ? '#F5A623' : '#E4EEE7',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            transform: `scale(${
              isDigestPhase ? interpolate(digestEnter, [0, 1], [0.8, 1]) : 1
            })`,
          }}
        >
          {isDigestPhase ? (
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none">
              <path
                d="M5 12.5L10 17.5L19 7.5"
                stroke="#17201A"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ) : (
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
              <circle
                cx="12"
                cy="12"
                r="9"
                stroke="#1F5D3A"
                strokeWidth="2.5"
              />
              <path
                d="M12 8V12L14.5 14.5"
                stroke="#1F5D3A"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
          )}
        </div>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
          <div
            style={{
              fontSize: 18,
              fontWeight: 800,
              letterSpacing: 0.9,
              color: isDigestPhase ? '#F7DF9C' : '#1F5D3A',
            }}
          >
            {isDigestPhase
              ? `STEP ${step.stepNumber} COMPLETED · PAUSING TO REVIEW`
              : `WATCH THE HIGHLIGHTED TARGET ABOVE`}
          </div>
          <div
            style={{
              fontSize: 26,
              fontWeight: 700,
              color: isDigestPhase ? '#FFFFFF' : '#17201A',
              lineHeight: 1.3,
            }}
          >
            {isDigestPhase ? step.digestTakeaway : step.title}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  )
}

/* ------------------------------------------------------------------ */
/* Portrait Outro Scene (3.0 seconds / 90 frames)                      */
/* ------------------------------------------------------------------ */
const OutroScene: React.FC = () => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  const enter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 110 },
  })

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#1F5D3A',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 56,
        fontFamily: '-apple-system, BlinkMacSystemFont, "Inter", sans-serif',
      }}
    >
      <Audio src={staticFile('audio/success-chime.wav')} volume={0.65} />

      <div
        style={{
          transform: `scale(${interpolate(enter, [0, 1], [0.9, 1])})`,
          opacity: enter,
          width: '100%',
          backgroundColor: '#FBF8F1',
          borderRadius: 44,
          padding: '76px 56px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          boxShadow: '0 32px 72px rgba(0, 0, 0, 0.32)',
        }}
      >
        <div
          style={{
            width: 112,
            height: 112,
            borderRadius: 56,
            backgroundColor: '#F5A623',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 32,
          }}
        >
          <svg width="58" height="58" viewBox="0 0 24 24" fill="none">
            <path
              d="M5 12.5L10 17.5L19 7.5"
              stroke="#17201A"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <div
          style={{
            fontSize: 60,
            fontWeight: 800,
            color: '#17201A',
            lineHeight: 1.15,
            letterSpacing: -1.2,
            marginBottom: 24,
          }}
        >
          You Are Connected to Sparrow
        </div>

        <div
          style={{
            fontSize: 31,
            color: '#4E5650',
            lineHeight: 1.45,
            marginBottom: 36,
          }}
        >
          Every future debit and credit alert from your bank is now parsed and
          categorised automatically.
        </div>

        <div
          style={{
            backgroundColor: '#1F5D3A',
            color: '#FFFFFF',
            padding: '22px 42px',
            borderRadius: 999,
            fontSize: 28,
            fontWeight: 800,
          }}
        >
          Tap "Start listening for alerts" below
        </div>
      </div>
    </AbsoluteFill>
  )
}

/* ------------------------------------------------------------------ */
/* Master Portrait Composition (60.0s / 1800 frames)                   */
/* ------------------------------------------------------------------ */
export const GmailForwardingTutorial: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#FBF8F1' }}>
      {/* Continuous 60s Lo-Fi Ambient Pad (5 x 12s loops = 1800 frames) */}
      {[0, 360, 720, 1080, 1440].map((startFrame) => (
        <Sequence key={startFrame} from={startFrame} durationInFrames={360}>
          <Audio src={staticFile('audio/ambient-bed.wav')} volume={0.35} />
        </Sequence>
      ))}

      <Sequence from={0} durationInFrames={INTRO_FRAMES}>
        <IntroScene />
      </Sequence>

      {STEPS.map((step, index) => (
        <Sequence
          key={step.stepNumber}
          from={INTRO_FRAMES + index * STEP_FRAMES}
          durationInFrames={STEP_FRAMES}
        >
          <StepScene step={step} totalSteps={STEPS.length} />
        </Sequence>
      ))}

      <Sequence
        from={INTRO_FRAMES + STEPS.length * STEP_FRAMES}
        durationInFrames={OUTRO_FRAMES}
      >
        <OutroScene />
      </Sequence>
    </AbsoluteFill>
  )
}
