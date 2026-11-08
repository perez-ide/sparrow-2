import React from 'react'
import { AbsoluteFill, Audio, Sequence, staticFile } from 'remotion'
import { TOKENS } from './constants'
import { Scene1Hook } from './scenes/Scene1Hook'
import { Scene2DashboardPhone } from './scenes/Scene2DashboardPhone'
import { Scene3RolodexStack } from './scenes/Scene3RolodexStack'
import { Scene4CheckAndInsights } from './scenes/Scene4CheckAndInsights'
import { Scene5Finale } from './scenes/Scene5Finale'

export const SparrowPromoAd: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: TOKENS.darkBackground }}>
      {/* 
        Master Background Music Bed: 
        Studio Tech/Corporate Groove from open-source royalty-free audio repository.
      */}
      <Audio src={staticFile('audio/track-newness.mp3')} volume={0.42} />

      {/* 
        High-End UI SFX Foley (CC0 uisfx repository):
        Precisely cued to the 30-fps motion events and camera transitions.
      */}

      {/* Scene 1: Floating Bank Debit Notifications */}
      {[38, 43, 48].map((f) => (
        <Sequence key={`alert-${f}`} from={f} durationInFrames={20}>
          <Audio src={staticFile('audio/uisfx-alert.mp3')} volume={0.28} />
        </Sequence>
      ))}

      {/* Camera & Scene Transitions (Air Swipes) */}
      {[72, 150, 360, 570, 765].map((f) => (
        <Sequence key={`swipe-${f}`} from={f} durationInFrames={25}>
          <Audio src={staticFile('audio/uisfx-swipe.mp3')} volume={0.34} />
        </Sequence>
      ))}

      {/* Phone & Chassis Sub Drops / Impacts */}
      {[176, 590, 812].map((f) => (
        <Sequence key={`drop-${f}`} from={f} durationInFrames={25}>
          <Audio src={staticFile('audio/uisfx-drop.mp3')} volume={0.32} />
        </Sequence>
      ))}

      {/* Rolodex Card Flips & Screen Selections */}
      {[408, 460, 512, 696].map((f) => (
        <Sequence key={`select-${f}`} from={f} durationInFrames={20}>
          <Audio src={staticFile('audio/uisfx-select.mp3')} volume={0.36} />
        </Sequence>
      ))}

      {/* UI Modal & Dropdown Toggles */}
      {[252, 278, 584, 632, 640].map((f) => (
        <Sequence key={`toggle-${f}`} from={f} durationInFrames={18}>
          <Audio src={staticFile('audio/uisfx-toggle.mp3')} volume={0.38} />
        </Sequence>
      ))}

      {/* Checklist & Pill Ticks */}
      {[482, 664].map((f) => (
        <Sequence key={`check-${f}`} from={f} durationInFrames={20}>
          <Audio src={staticFile('audio/uisfx-check.mp3')} volume={0.35} />
        </Sequence>
      ))}

      {/* Final Brand Lockup Harmonic Chime */}
      <Sequence from={812} durationInFrames={80}>
        <Audio src={staticFile('audio/uisfx-success.mp3')} volume={0.46} />
      </Sequence>

      {/* Scene 1: 00:00 - 00:05.0 (Frames 0 - 150) — Kinetic Hook & Radial Studio Wipe */}
      <Sequence from={0} durationInFrames={150}>
        <Scene1Hook />
      </Sequence>

      {/* Scene 2: 00:05.0 - 00:12.0 (Frames 150 - 360) — Giant Titanium iPhone + Real DashboardScreen */}
      <Sequence from={150} durationInFrames={210}>
        <Scene2DashboardPhone />
      </Sequence>

      {/* Scene 3: 00:12.0 - 00:19.0 (Frames 360 - 570) — 3D Rolodex Card Stack Carousel */}
      <Sequence from={360} durationInFrames={210}>
        <Scene3RolodexStack />
      </Sequence>

      {/* Scene 4: 00:19.0 - 00:25.5 (Frames 570 - 765) — Check Sheet, One-Tap Tagging & Real InsightsScreen */}
      <Sequence from={570} durationInFrames={195}>
        <Scene4CheckAndInsights />
      </Sequence>

      {/* Scene 5: 00:25.5 - 00:30.0 (Frames 765 - 900) — Rapid Kinetic Reveal & Brand Lockup */}
      <Sequence from={765} durationInFrames={135}>
        <Scene5Finale />
      </Sequence>
    </AbsoluteFill>
  )
}
