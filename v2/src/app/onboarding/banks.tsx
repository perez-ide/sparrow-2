import React, { useState } from 'react'
import { View, Text, StyleSheet, Pressable } from 'react-native'
import { useRouter } from 'expo-router'
import Svg, { Rect, Path, Circle, Polygon } from 'react-native-svg'
import { Feather } from '../../components/FeatherIcon'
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
    comingSoon: true,
  },
]

/**
 * Recognizable vector brand emblems for each Nigerian bank
 * so banks are represented predominantly by their visual icon.
 */
function BankBrandEmblem({ id }: { id: string }) {
  switch (id) {
    case 'gtbank':
      // Iconic GTCO / GTBank orange square with white top-right mini-square
      return (
        <Svg width={44} height={44} viewBox="0 0 44 44">
          <Rect x="2" y="2" width="40" height="40" rx="11" fill="#DD4F05" />
          <Rect x="27" y="8" width="9" height="9" rx="1.5" fill="#FFFFFF" />
        </Svg>
      )
    case 'access':
      // Iconic Access Bank triple-chevron diamond mark
      return (
        <Svg width={44} height={44} viewBox="0 0 44 44">
          <Rect x="2" y="2" width="40" height="40" rx="11" fill="#0F2C59" />
          <Path
            d="M22 9L33 20L29.5 23.5L22 16L14.5 23.5L11 20L22 9Z"
            fill="#F37021"
          />
          <Path
            d="M22 17L30 25L27 28L22 23L17 28L14 25L22 17Z"
            fill="#F5A623"
          />
          <Polygon points="22,25 26,29 22,33 18,29" fill="#8CC63F" />
        </Svg>
      )
    case 'zenith':
      // Iconic Zenith Bank red & silver split Z crest
      return (
        <Svg width={44} height={44} viewBox="0 0 44 44">
          <Rect x="2" y="2" width="40" height="40" rx="11" fill="#E30613" />
          <Path
            d="M12 13H32L19 29H32V33H12L25 17H12V13Z"
            fill="#FFFFFF"
          />
        </Svg>
      )
    case 'firstbank':
      // Iconic FirstBank deep navy & gold shield emblem
      return (
        <Svg width={44} height={44} viewBox="0 0 44 44">
          <Rect x="2" y="2" width="40" height="40" rx="11" fill="#002F6C" />
          <Circle cx="22" cy="22" r="12" fill="#F2A900" />
          <Path
            d="M17 26V18C17 16.3 18.5 15 20.5 15H25C26.5 15 28 16.5 28 18.5C28 20 27 21 25.5 21.5L28 26H17Z"
            fill="#002F6C"
          />
        </Svg>
      )
    case 'uba':
      // Iconic UBA crimson red & white ribbon emblem
      return (
        <Svg width={44} height={44} viewBox="0 0 44 44">
          <Rect x="2" y="2" width="40" height="40" rx="11" fill="#D61F26" />
          <Path
            d="M14 14V24C14 28.4 17.6 32 22 32C26.4 32 30 28.4 30 24V14H25.5V23.8C25.5 25.8 23.9 27.4 22 27.4C20.1 27.4 18.5 25.8 18.5 23.8V14H14Z"
            fill="#FFFFFF"
          />
          <Circle cx="22" cy="18" r="2.6" fill="#FFFFFF" />
        </Svg>
      )
    default:
      // Iconic Kuda royal purple K prism emblem
      return (
        <Svg width={44} height={44} viewBox="0 0 44 44">
          <Rect x="2" y="2" width="40" height="40" rx="11" fill="#40196D" />
          <Path
            d="M15 13H19.5V21L27 13H32L23.5 21.8L32.5 31H27.2L19.5 23V31H15V13Z"
            fill="#48D38A"
          />
        </Svg>
      )
  }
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
      mascotSize={245}
      floatingTags={[
        {
          label: 'Tier 1 Nigerian Banks',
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
      subtitle="Tap your bank icons below to connect transaction alerts."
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
      onRightHeaderPress={() => router.replace('/(tabs)')}
      onNext={handleNext}
    >
      {/* 3x2 Icon-Dominant Bank Grid */}
      <View style={styles.iconGrid}>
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
      </View>
    </OnboardingPosterLayout>
  )
}

const styles = StyleSheet.create({
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
  },
  bankIconTile: {
    width: '31.2%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.56)',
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
