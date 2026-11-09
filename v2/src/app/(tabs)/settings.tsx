/**
 * Screen 3.5 — Settings Tab
 * PRD §7.15 & DESIGN.md:
 * - Connected Banks (GTBank Connected, Access Bank Connected + Add another bank)
 * - Private Sparrow Forwarding Address with Copy button
 * - Data & Privacy (NDPA), Export my data (CSV), Delete my account
 */
import React, { useState } from 'react'
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Pressable,
  StatusBar,
  Image,
} from 'react-native'
import {
  Mail,
  Shield,
  FileDown,
  HelpCircle,
  LogOut,
  ChevronRight,
  Landmark,
  Copy,
  Check,
  Trash2,
  Sparkles,
} from 'lucide-react-native'
import { router } from 'expo-router'
import { colors, fontFamilies } from '../../theme/tokens'
import { useTour, useTourTarget } from '../../components/tour/AppTour'

export default function SettingsScreen() {
  const [copied, setCopied] = useState(false)
  const { startTour } = useTour()
  const forwardingTarget = useTourTarget('settings-forwarding')

  const handleCopyAddress = () => {
    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#FBF8F1" />

      {/* Ambient background decoration */}
      <View style={styles.ambientBlobAmber} pointerEvents="none" />
      <View style={styles.ambientBlobGreen} pointerEvents="none" />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.screenTitle}>Settings</Text>
          <Text style={styles.screenSubtitle}>
            Connected banks, forwarding inbox & NDPA privacy
          </Text>
        </View>

        {/* Connected Banks Section (PRD §7.15) */}
        <Text style={styles.sectionHeading}>Connected banks</Text>
        <View style={styles.cardGroup}>
          <View style={styles.bankRow}>
            <View style={styles.bankLeft}>
              <View style={styles.bankIconCircle}>
                <Landmark size={17} color={colors.brandSecondary} />
              </View>
              <View>
                <Text style={styles.bankName}>GTBank · GeNS Alerts</Text>
                <Text style={styles.bankMeta}>Last alert: Today, 2:14 PM</Text>
              </View>
            </View>
            <View style={styles.connectedPill}>
              <Text style={styles.connectedPillText}>Connected</Text>
            </View>
          </View>

          <View style={styles.rowDivider} />

          <View style={styles.bankRow}>
            <View style={styles.bankLeft}>
              <View style={styles.bankIconCircle}>
                <Landmark size={17} color={colors.brandSecondary} />
              </View>
              <View>
                <Text style={styles.bankName}>Access Bank · Alerts</Text>
                <Text style={styles.bankMeta}>Last alert: Today, 8:15 AM</Text>
              </View>
            </View>
            <View style={styles.connectedPill}>
              <Text style={styles.connectedPillText}>Connected</Text>
            </View>
          </View>

          <View style={styles.rowDivider} />

          <Pressable
            style={styles.addBankRow}
            onPress={() => router.push('/onboarding/banks')}
          >
            <Text style={styles.addBankText}>+ Connect another bank</Text>
            <ChevronRight size={16} color={colors.brandSecondaryText} />
          </Pressable>
        </View>

        {/* Private Forwarding Address Box */}
        <Text style={styles.sectionHeading}>Forwarding address</Text>
        <View {...forwardingTarget} style={styles.forwardingCard}>
          <View style={styles.forwardingHeader}>
            <View style={styles.forwardingHeaderLeft}>
              <Mail size={17} color={colors.brandSecondary} />
              <Text style={styles.forwardingTitle}>
                YOUR SPARROW ALERT ADDRESS
              </Text>
            </View>
            <Pressable style={styles.copyPill} onPress={handleCopyAddress}>
              {copied ? (
                <Check size={13} color="#FFFFFF" />
              ) : (
                <Copy size={13} color="#FFFFFF" />
              )}
              <Text style={styles.copyPillText}>
                {copied ? 'Copied' : 'Copy'}
              </Text>
            </Pressable>
          </View>
          <Text style={styles.forwardingAddress}>
            tunde-4829@track.sparrow.ng
          </Text>
          <Text style={styles.forwardingNote}>
            Only emails from verified Nigerian bank sender domains are parsed.
            All other emails are discarded immediately.
          </Text>
        </View>

        {/* Data & Privacy Group (PRD §7.15) */}
        <Text style={styles.sectionHeading}>Data & privacy</Text>
        <View style={styles.cardGroup}>
          <Pressable style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Shield size={19} color={colors.primaryText} />
              <Text style={styles.settingLabel}>
                NDPA Privacy Notice & Consent
              </Text>
            </View>
            <ChevronRight size={18} color={colors.secondaryText} />
          </Pressable>

          <View style={styles.rowDivider} />

          <Pressable style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <FileDown size={19} color={colors.primaryText} />
              <Text style={styles.settingLabel}>Export my data (CSV)</Text>
            </View>
            <ChevronRight size={18} color={colors.secondaryText} />
          </Pressable>

          <View style={styles.rowDivider} />

          <Pressable
            style={styles.settingRow}
            onPress={() => router.push('/onboarding/connect-bank')}
          >
            <View style={styles.settingLeft}>
              <HelpCircle size={19} color={colors.primaryText} />
              <Text style={styles.settingLabel}>
                Gmail Forwarding Setup Guide
              </Text>
            </View>
            <ChevronRight size={18} color={colors.secondaryText} />
          </Pressable>

          <View style={styles.rowDivider} />

          <Pressable
            style={styles.settingRow}
            onPress={startTour}
            accessibilityRole="button"
          >
            <View style={styles.settingLeft}>
              <Sparkles size={19} color={colors.brandSecondary} />
              <Text style={styles.settingLabel}>
                Replay interactive app tour
              </Text>
            </View>
            <ChevronRight size={18} color={colors.secondaryText} />
          </Pressable>
        </View>

        {/* Replay Onboarding / Sign Out & Delete Account */}
        <View style={styles.bottomActionsStack}>
          <Pressable
            style={styles.signOutButton}
            onPress={() => router.replace('/onboarding/welcome')}
          >
            <LogOut size={18} color={colors.primaryText} />
            <Text style={styles.signOutText}>
              Sign out / Preview Onboarding
            </Text>
          </Pressable>

          <Pressable style={styles.deleteButton}>
            <Trash2 size={18} color={colors.destructive} />
            <Text style={styles.deleteText}>Delete my account & data</Text>
          </Pressable>
        </View>

        {/* Brand Footer with Sparrow App Icon */}
        <View style={styles.brandFooter}>
          <Image
            source={require('../../../assets/app-icon.webp')}
            style={styles.brandFooterIcon}
            resizeMode="cover"
            accessibilityLabel="Sparrow app icon"
          />
          <View>
            <Text style={styles.brandFooterName}>
              sparrow<Text style={styles.brandFooterDot}>.</Text>
            </Text>
            <Text style={styles.brandFooterSub}>
              Version 2.0 · Zero-password alert tracking
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FBF8F1',
    position: 'relative',
  },
  ambientBlobAmber: {
    position: 'absolute',
    top: -50,
    right: -50,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(245, 166, 35, 0.08)',
  },
  ambientBlobGreen: {
    position: 'absolute',
    top: 250,
    left: -60,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(31, 93, 58, 0.05)',
  },
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 96,
  },
  header: {
    marginBottom: 16,
  },
  screenTitle: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 26,
    lineHeight: 32,
    color: colors.primaryText,
    letterSpacing: -0.3,
  },
  screenSubtitle: {
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.secondaryText,
    marginTop: 2,
  },
  sectionHeading: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 20,
    lineHeight: 26,
    color: colors.primaryText,
    marginBottom: 8,
    marginTop: 6,
  },
  cardGroup: {
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderColor: '#EAE6DC',
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 16,
    overflow: 'hidden',
  },
  bankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
  },
  bankLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bankIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.brandSecondaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bankName: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 15.5,
    color: colors.primaryText,
  },
  bankMeta: {
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    color: colors.secondaryText,
    marginTop: 2,
  },
  connectedPill: {
    backgroundColor: colors.brandSecondaryTint,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  connectedPillText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 11.5,
    color: colors.brandSecondaryText,
  },
  addBankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
  },
  addBankText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 14,
    color: colors.brandSecondaryText,
  },
  forwardingCard: {
    backgroundColor: '#F5F9F6',
    borderColor: '#D4EAD9',
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  forwardingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  forwardingHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  forwardingTitle: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 11,
    letterSpacing: 0.7,
    color: colors.brandSecondaryText,
  },
  copyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.brandSecondary,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  copyPillText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 11.5,
    color: '#FFFFFF',
  },
  forwardingAddress: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 17,
    color: colors.primaryText,
    marginBottom: 6,
  },
  forwardingNote: {
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.secondaryText,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 15,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingLabel: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 15,
    color: colors.primaryText,
  },
  rowDivider: {
    height: 1,
    backgroundColor: colors.separator,
    marginLeft: 14,
  },
  bottomActionsStack: {
    gap: 10,
    marginTop: 4,
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.separator,
    backgroundColor: colors.cardBackground,
  },
  signOutText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 14.5,
    color: colors.primaryText,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#F2DCDC',
    backgroundColor: '#FDECEC',
  },
  deleteText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 14.5,
    color: colors.destructive,
  },
  brandFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginTop: 24,
    paddingVertical: 12,
  },
  brandFooterIcon: {
    width: 40,
    height: 40,
    borderRadius: 11,
  },
  brandFooterName: {
    fontFamily: fontFamilies.sansExtraBold,
    fontSize: 16,
    color: colors.primaryText,
    letterSpacing: -0.3,
  },
  brandFooterDot: {
    color: colors.brandPrimary,
  },
  brandFooterSub: {
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    color: colors.secondaryText,
    marginTop: 1,
  },
})
