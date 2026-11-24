import React, { useState } from 'react'
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { AlertCircle, Cloud, Eye, EyeOff } from 'lucide-react-native'
import { MASCOT } from '../../constants/mascot'
import { colors, fontFamilies } from '../../theme/tokens'

interface AuthGateCardProps {
  configured: boolean
  onSignIn: (email: string, password: string) => Promise<void>
  onSignUp: (email: string, password: string) => Promise<void>
}

export function AuthGateCard({
  configured,
  onSignIn,
  onSignUp,
}: AuthGateCardProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async () => {
    const cleanEmail = email.trim().toLowerCase()
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Enter a valid email address.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    if (mode === 'signup' && password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setError(null)
    setSubmitting(true)
    try {
      if (mode === 'signin') {
        await onSignIn(cleanEmail, password)
      } else {
        await onSignUp(cleanEmail, password)
      }
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : 'Unable to sign in right now. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.flex}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <View style={styles.mascotWrap}>
            <Image
              source={MASCOT.standingFront}
              style={styles.mascot}
              resizeMode="contain"
              accessibilityElementsHidden
              importantForAccessibility="no"
            />
          </View>

          <View style={styles.headingBlock}>
            <View style={styles.cloudPill}>
              <Cloud size={13} color={colors.brandSecondaryText} />
              <Text style={styles.cloudPillText}>Multi-device sync</Text>
            </View>
            <Text style={styles.title}>Sparrow Budgets</Text>
            <Text style={styles.subtitle}>
              Sign in with your email so your budget lists stay saved and
              synced across your phone and computer.
            </Text>
          </View>

          {!configured ? (
            <View style={styles.configNotice}>
              <AlertCircle size={17} color={colors.brandPrimaryText} />
              <Text style={styles.configNoticeText}>
                Cloud sync needs <Text style={styles.boldText}>NEON_DATABASE_URL</Text>{' '}
                added in Vercel Environment Variables before sign-in can save to
                the database.
              </Text>
            </View>
          ) : null}

          {/* Mode Switcher matching budgets.tsx */}
          <View style={styles.segmentContainer}>
            <Pressable
              onPress={() => {
                setMode('signin')
                setError(null)
              }}
              style={[
                styles.segmentTab,
                mode === 'signin' && styles.segmentTabActive,
              ]}
              accessibilityRole="button"
              accessibilityState={{ selected: mode === 'signin' }}
            >
              <Text
                style={[
                  styles.segmentTabText,
                  mode === 'signin' && styles.segmentTabTextActive,
                ]}
              >
                Sign in
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                setMode('signup')
                setError(null)
              }}
              style={[
                styles.segmentTab,
                mode === 'signup' && styles.segmentTabActive,
              ]}
              accessibilityRole="button"
              accessibilityState={{ selected: mode === 'signup' }}
            >
              <Text
                style={[
                  styles.segmentTabText,
                  mode === 'signup' && styles.segmentTabTextActive,
                ]}
              >
                Create account
              </Text>
            </Pressable>
          </View>

          {error ? (
            <View style={styles.errorBanner}>
              <AlertCircle size={16} color={colors.destructive} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>EMAIL ADDRESS</Text>
            <TextInput
              value={email}
              onChangeText={(t) => {
                setEmail(t)
                if (error) setError(null)
              }}
              placeholder="you@example.com"
              placeholderTextColor={colors.secondaryText}
              keyboardType="email-address"
              inputMode="email"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              style={styles.input}
              accessibilityLabel="Email address"
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>PASSWORD</Text>
            <View style={styles.passwordRow}>
              <TextInput
                value={password}
                onChangeText={(t) => {
                  setPassword(t)
                  if (error) setError(null)
                }}
                placeholder="At least 6 characters"
                placeholderTextColor={colors.secondaryText}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete={
                  mode === 'signup' ? 'new-password' : 'current-password'
                }
                textContentType={mode === 'signup' ? 'newPassword' : 'password'}
                style={styles.passwordInput}
                accessibilityLabel="Password"
              />
              <Pressable
                onPress={() => setShowPassword((prev) => !prev)}
                style={styles.eyeBtn}
                accessibilityRole="button"
                accessibilityLabel={
                  showPassword ? 'Hide password' : 'Show password'
                }
              >
                {showPassword ? (
                  <EyeOff size={18} color={colors.secondaryText} />
                ) : (
                  <Eye size={18} color={colors.secondaryText} />
                )}
              </Pressable>
            </View>
          </View>

          {mode === 'signup' ? (
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>CONFIRM PASSWORD</Text>
              <TextInput
                value={confirmPassword}
                onChangeText={(t) => {
                  setConfirmPassword(t)
                  if (error) setError(null)
                }}
                placeholder="Re-enter password"
                placeholderTextColor={colors.secondaryText}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="new-password"
                textContentType="newPassword"
                style={styles.input}
                accessibilityLabel="Confirm password"
              />
            </View>
          ) : null}

          <Pressable
            onPress={handleSubmit}
            disabled={submitting}
            style={({ pressed }) => [
              styles.primaryBtn,
              pressed && { backgroundColor: '#17472C' },
              submitting && { opacity: 0.7 },
            ]}
            accessibilityRole="button"
            accessibilityLabel={
              mode === 'signin' ? 'Sign in to budgets' : 'Create budget account'
            }
          >
            {submitting ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryBtnText}>
                {mode === 'signin' ? 'Sign in' : 'Create account'}
              </Text>
            )}
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#EAE6DC',
    padding: 20,
    gap: 14,
  },
  mascotWrap: {
    alignItems: 'center',
  },
  mascot: {
    width: 96,
    height: 96,
  },
  headingBlock: {
    alignItems: 'center',
    gap: 6,
  },
  cloudPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.brandSecondaryTint,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  cloudPillText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 11.5,
    color: colors.brandSecondaryText,
  },
  title: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 24,
    lineHeight: 30,
    color: colors.primaryText,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: fontFamilies.sans,
    fontSize: 13.5,
    lineHeight: 19,
    color: colors.secondaryText,
    textAlign: 'center',
  },
  configNotice: {
    backgroundColor: colors.brandPrimaryTint,
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  configNoticeText: {
    flex: 1,
    fontFamily: fontFamilies.sans,
    fontSize: 12.5,
    lineHeight: 18,
    color: colors.brandPrimaryText,
  },
  boldText: {
    fontFamily: fontFamilies.sansSemiBold,
  },
  segmentContainer: {
    flexDirection: 'row',
    backgroundColor: '#F5F0E4',
    borderRadius: 12,
    padding: 3,
    borderWidth: 1,
    borderColor: '#EAE6DC',
  },
  segmentTab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 9,
  },
  segmentTabActive: {
    backgroundColor: '#FFFFFF',
  },
  segmentTabText: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 13,
    color: colors.secondaryText,
  },
  segmentTabTextActive: {
    fontFamily: fontFamilies.sansSemiBold,
    color: '#142019',
  },
  errorBanner: {
    backgroundColor: 'rgba(179, 38, 30, 0.10)',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  errorText: {
    flex: 1,
    fontFamily: fontFamilies.sansMedium,
    fontSize: 13,
    lineHeight: 18,
    color: colors.destructive,
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 10.5,
    letterSpacing: 0.7,
    color: colors.secondaryText,
  },
  input: {
    minHeight: 46,
    backgroundColor: '#FAF7EF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EAE6DC',
    paddingHorizontal: 13,
    paddingVertical: 10,
    fontFamily: fontFamilies.sans,
    fontSize: 16,
    color: colors.primaryText,
  },
  passwordRow: {
    minHeight: 46,
    backgroundColor: '#FAF7EF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EAE6DC',
    flexDirection: 'row',
    alignItems: 'center',
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: 13,
    paddingVertical: 10,
    fontFamily: fontFamilies.sans,
    fontSize: 16,
    color: colors.primaryText,
  },
  eyeBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtn: {
    backgroundColor: colors.brandSecondary,
    borderRadius: 12,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  primaryBtnText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 15,
    color: '#FFFFFF',
  },
})

export default AuthGateCard
