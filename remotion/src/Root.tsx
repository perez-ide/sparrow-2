import React from 'react'
import { Composition } from 'remotion'
import {
  GmailForwardingTutorial,
  TOTAL_DURATION_FRAMES,
  VIDEO_FPS,
  VIDEO_HEIGHT,
  VIDEO_WIDTH,
} from './GmailForwardingTutorial'
import { SparrowPromoAd } from './PromoAd'
import {
  PROMO_DURATION_FRAMES,
  PROMO_FPS,
  PROMO_HEIGHT,
  PROMO_WIDTH,
} from './PromoAd/constants'

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="SparrowPromoAd"
        component={SparrowPromoAd}
        durationInFrames={PROMO_DURATION_FRAMES}
        fps={PROMO_FPS}
        width={PROMO_WIDTH}
        height={PROMO_HEIGHT}
      />
      <Composition
        id="GmailForwardingTutorial"
        component={GmailForwardingTutorial}
        durationInFrames={TOTAL_DURATION_FRAMES}
        fps={VIDEO_FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
      />
    </>
  )
}
