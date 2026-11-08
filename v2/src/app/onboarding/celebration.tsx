import { markTourPendingAfterLogin } from '../../components/tour/AppTour'
import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { useRouter } from 'expo-router'
import { Feather } from '../../components/FeatherIcon'
import { MASCOT } from '../../constants/mascot'
import { fontFamilies } from '../../theme/tokens'
import {
  OnboardingPosterLayout,
  ONBOARDING_PALETTES,
} from '../../components/OnboardingPosterLayout'

export default function CelebrationScreen() {
  const router = useRouter()

  return (
    <OnboardingPosterLayout
      palette={ONBOARDING_PALETTES.mint}
      mascotSource={MASCOT.celebrate}
      mascotSize={295}
      floatingTags={[
        {
          label: 'GTBank Connected',
          icon: 'check-circle',
          top: 14,
          left: 14,
          rotate: '-5deg',
        },
        {
          label: 'Verified Alert',
          icon: 'shield',
          top: 20,
          right: 14,
          rotate: '5deg',
        },
      ]}
      eyebrow="FIRST ALERT RECEIVED"
      title={'Your GTBank is\nnow connected!'}
      subtitle="Every debit and credit alert from now on is parsed, categorised, and added to your budget automatically."
      statusTotal={11}
      statusActiveIndex={10}
      totalDots={3}
      activeDotIndex={2}
      nextLabel="Go to Dashboard"
      onNext={() => (markTourPendingAfterLogin(), router.replace('/(tabs)'))}
      onBack={() => router.back()}
      onSwipePrev={() => router.back()}
      onSwipeNext={() => (markTourPendingAfterLogin(), router.replace('/(tabs)'))}
    >
      <View style={styles.alertPreviewCard}>
        <View style={styles.alertIconCircle}>
          <Feather name="check" size={16} color="#1F5D3A" />
        </View>
        <View style={styles.alertInfo}>
          <Text style={styles.alertMerchant}>POS/CHICKEN REPUBLIC</Text>
          <Text style={styles.alertSub}>EATING OUT · VERIFIED GTBANK ALERT</Text>
        </View>
        <Text style={styles.alertAmount}>-₦4,500</Text>
      </View>
    </OnboardingPosterLayout>
  )
}

const styles = StyleSheet.create({
  alertPreviewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(255,255,255,0.68)',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(139, 203, 170, 0.6)',
  },
  alertIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#E4EEE7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertInfo: {
    flex: 1,
  },
  alertMerchant: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 15,
    color: '#142019',
  },
  alertSub: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 10,
    letterSpacing: 0.4,
    color: '#2E4538',
    marginTop: 2,
  },
  alertAmount: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 15,
    color: '#142019',
  },
})
