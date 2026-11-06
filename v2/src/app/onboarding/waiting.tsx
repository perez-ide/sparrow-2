import React from 'react'
import { Text, StyleSheet, Pressable } from 'react-native'
import { useRouter, useLocalSearchParams } from 'expo-router'
import { Feather } from '../../components/FeatherIcon'
import { MASCOT } from '../../constants/mascot'
import { fontFamilies } from '../../theme/tokens'
import {
  OnboardingPosterLayout,
  ONBOARDING_PALETTES,
} from '../../components/OnboardingPosterLayout'

export default function WaitingForAlertScreen() {
  const router = useRouter()
  const params = useLocalSearchParams<{ banks?: string }>()

  const handleNext = () => {
    router.push({
      pathname: '/onboarding/celebration',
      params: { banks: params.banks || 'gtbank' },
    })
  }

  return (
    <OnboardingPosterLayout
      palette={ONBOARDING_PALETTES.lavender}
      mascotSource={MASCOT.sleepy}
      mascotSize={295}
      floatingTags={[
        {
          label: 'Listening for alerts...',
          icon: 'radio',
          top: 14,
          left: 14,
          rotate: '-4deg',
        },
        {
          label: 'Log cash anytime',
          icon: 'plus-circle',
          top: 20,
          right: 14,
          rotate: '4deg',
        },
      ]}
      eyebrow="WAITING FOR FIRST ALERT"
      title={'Listening for your\nfirst bank alert.'}
      subtitle="Sparrow will notify you the moment your next transaction arrives. You can also log cash right away."
      statusTotal={11}
      statusActiveIndex={9}
      totalDots={3}
      activeDotIndex={1}
      nextLabel="Simulate Alert"
      onNext={handleNext}
      onBack={() => router.back()}
      onSwipeNext={handleNext}
      onSwipePrev={() => router.back()}
      rightHeaderLabel="Dashboard"
      onRightHeaderPress={() => router.replace('/(tabs)')}
    >
      <Pressable style={styles.simulateBadge} onPress={handleNext}>
        <Feather name="zap" size={15} color="#171420" />
        <Text style={styles.simulateText}>
          Tap to preview a live GTBank alert arrival
        </Text>
      </Pressable>
    </OnboardingPosterLayout>
  )
}

const styles = StyleSheet.create({
  simulateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.58)',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: 'rgba(176, 160, 222, 0.55)',
  },
  simulateText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 13,
    color: '#171420',
  },
})
