import { markTourPendingAfterLogin } from '../../components/tour/AppTour'
import React, { useState } from 'react'
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native'
import { useRouter } from 'expo-router'
import { Feather } from '../../components/FeatherIcon'
import { BankLogo } from '../../components/BankLogo'
import { MASCOT } from '../../constants/mascot'
import { fontFamilies } from '../../theme/tokens'
import {
  OnboardingPosterLayout,
  ONBOARDING_PALETTES,
} from '../../components/OnboardingPosterLayout'

export interface BankOption {
  id: string
  name: string
  short: string
  senderEmail: string
  accent: string
  tint: string
  comingSoon?: boolean
  isDigital?: boolean
}

export const NIGERIAN_BANKS: BankOption[] = [
  {
    id: 'gtbank',
    name: 'GTBank',
    short: 'GTB',
    senderEmail: 'gens@gtbank.com',
    accent: '#DD4F05',
    tint: '#FDECE3',
  },
  {
    id: 'access',
    name: 'Access',
    short: 'ACC',
    senderEmail: 'alerts@accessbankplc.com',
    accent: '#F37021',
    tint: '#FFF0E5',
  },
  {
    id: 'zenith',
    name: 'Zenith',
    short: 'ZEN',
    senderEmail: 'ebusiness@zenithbank.com',
    accent: '#E30613',
    tint: '#FDE8E8',
  },
  {
    id: 'firstbank',
    name: 'FirstBank',
    short: 'FBN',
    senderEmail: 'firstalert@firstbanknigeria.com',
    accent: '#002F6C',
    tint: '#E6EEF6',
  },
  {
    id: 'uba',
    name: 'UBA',
    short: 'UBA',
    senderEmail: 'cfc@ubagroup.com',
    accent: '#D61F26',
    tint: '#FCE6E6',
  },
  {
    id: 'kuda',
    name: 'Kuda',
    short: 'KUD',
    senderEmail: 'no-reply@kuda.com',
    accent: '#40196D',
    tint: '#EFE8F8',
    isDigital: true,
  },
  {
    id: 'opay',
    name: 'OPay',
    short: 'OPY',
    senderEmail: 'pos-notification@opay-inc.com',
    accent: '#1DCEA0',
    tint: '#E6FAF5',
    isDigital: true,
  },
  {
    id: 'moniepoint',
    name: 'Moniepoint',
    short: 'MNP',
    senderEmail: 'notify@moniepoint.com',
    accent: '#0368FF',
    tint: '#E8F1FF',
    isDigital: true,
  },
  {
    id: 'stanbic',
    name: 'Stanbic IBTC',
    short: 'STB',
    senderEmail: 'customercarenigeria@stanbicibtc.com',
    accent: '#0033AA',
    tint: '#E6EDF8',
  },
  {
    id: 'fidelity',
    name: 'Fidelity',
    short: 'FID',
    senderEmail: 'true.serve@fidelitybank.ng',
    accent: '#002D62',
    tint: '#E6ECF4',
  },
  {
    id: 'fcmb',
    name: 'FCMB',
    short: 'FCMB',
    senderEmail: 'customerservice@fcmb.com',
    accent: '#5C1D82',
    tint: '#F0E7F5',
  },
  {
    id: 'wema',
    name: 'Wema',
    short: 'WEM',
    senderEmail: 'purpleconnect@wemabank.com',
    accent: '#83084C',
    tint: '#F5E6EE',
  },
  {
    id: 'alat',
    name: 'ALAT',
    short: 'ALT',
    senderEmail: 'help@alat.ng',
    accent: '#9A1C5C',
    tint: '#F7E7F0',
    isDigital: true,
  },
  {
    id: 'sterling',
    name: 'Sterling',
    short: 'STE',
    senderEmail: 'customercare@sterling.ng',
    accent: '#E60000',
    tint: '#FCE6E6',
  },
  {
    id: 'palmpay',
    name: 'PalmPay',
    short: 'PLM',
    senderEmail: 'support@palmpay.co',
    accent: '#652D90',
    tint: '#F1EBF6',
    isDigital: true,
  },
]

/**
 * Official high-resolution brand emblems for each Nigerian bank
 */
function BankBrandEmblem({ id }: { id: string }) {
  return <BankLogo bankId={id} size={42} borderRadius={10} />
}

export default function SelectBanksScreen() {
  const router = useRouter()
  const [selectedIds, setSelectedIds] = useState<string[]>(['gtbank', 'access'])

  const toggleBank = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const nextLabel =
    selectedIds.length === 0
      ? 'Select a bank'
      : selectedIds.length === 1
      ? 'Next'
      : `Connect (${selectedIds.length})`

  const handleNext = () => {
    if (selectedIds.length === 0) return
    router.push({
      pathname: '/onboarding/connect-bank',
      params: { banks: selectedIds.join(',') },
    })
  }

  return (
    <OnboardingPosterLayout
      palette={ONBOARDING_PALETTES.sky}
      mascotSource={MASCOT.thoughtful}
      mascotSize={150}
      floatingTags={[
        {
          label: '15 Nigerian Banks',
          icon: 'credit-card',
          top: 10,
          left: 14,
          rotate: '-4deg',
        },
        {
          label: 'Multi-bank ready',
          icon: 'layers',
          top: 16,
          right: 14,
          rotate: '4deg',
        },
      ]}
      eyebrow="SELECT YOUR BANKS"
      title={'Which banks do\nyou use?'}
      subtitle="Tap your bank icons below. Scroll to see all 15 banks."
      statusTotal={11}
      statusActiveIndex={4}
      totalDots={3}
      activeDotIndex={0}
      nextLabel={nextLabel}
      nextDisabled={selectedIds.length === 0}
      onBack={() => router.back()}
      onSwipePrev={() => router.back()}
      onSwipeNext={selectedIds.length > 0 ? handleNext : undefined}
      rightHeaderLabel="Skip"
      onRightHeaderPress={() => (markTourPendingAfterLogin(), router.replace('/(tabs)'))}
      onNext={handleNext}
    >
      {/* 3-Column Scrollable Bank Grid (All 15 Banks) */}
      <ScrollView
        style={styles.gridScroll}
        contentContainerStyle={styles.iconGrid}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled
      >
        {NIGERIAN_BANKS.map((bank) => {
          const isSelected = selectedIds.includes(bank.id)
          return (
            <Pressable
              key={bank.id}
              onPress={() => toggleBank(bank.id)}
              style={[
                styles.bankIconTile,
                isSelected && styles.bankIconTileSelected,
              ]}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: isSelected }}
              accessibilityLabel={bank.name}
            >
              <View style={styles.emblemWrapper}>
                <BankBrandEmblem id={bank.id} />
                {isSelected ? (
                  <View style={styles.cornerCheckBadge}>
                    <Feather name="check" size={10} color="#FFFFFF" />
                  </View>
                ) : null}
              </View>
              <Text style={styles.tileLabel} numberOfLines={1}>
                {bank.name}
              </Text>
            </Pressable>
          )
        })}
      </ScrollView>
    </OnboardingPosterLayout>
  )
}

const styles = StyleSheet.create({
  gridScroll: {
    maxHeight: 275,
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
    paddingBottom: 10,
  },
  bankIconTile: {
    width: '31.2%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.64)',
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: 'rgba(130, 182, 222, 0.45)',
    gap: 5,
  },
  bankIconTileSelected: {
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderColor: '#121C24',
  },
  emblemWrapper: {
    position: 'relative',
  },
  cornerCheckBadge: {
    position: 'absolute',
    top: -4,
    right: -5,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#121C24',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileLabel: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 11,
    color: '#121C24',
  },
})
