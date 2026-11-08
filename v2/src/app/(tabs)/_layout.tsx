import React from 'react'
import { Tabs } from 'expo-router'
import {
  Platform,
  StyleSheet,
  View,
  Text,
  Pressable,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs'
import {
  Home,
  ArrowLeftRight,
  Wallet,
  TrendingUp,
  Settings,
} from 'lucide-react-native'
import { colors, fontFamilies } from '../../theme/tokens'
import { TourProvider, useTourTarget } from '../../components/tour/AppTour'

/** Wraps a tab button so the app tour can spotlight it (e.g. 'tab-settings'). */
function TourTabSlot({ name, children }: { name: string; children: React.ReactNode }) {
  const target = useTourTarget(`tab-${name}`)
  return (
    <View {...target} style={styles.tabSlot}>
      {children}
    </View>
  )
}

/**
 * Prominent, Grounded Bottom Navigation Bar
 * Addresses user feedback: "The nav bar is unnoticeable, another test user failed to see it."
 *
 * Design features:
 * - Grounded, solid white surface anchored to the bottom edge
 * - High-contrast 1.5px top border (#E2DDD2) and top elevation shadow so it clearly stands apart from page content
 * - All 5 tabs feature distinct icons AND labels for immediate clarity (spoon-fed UX)
 * - Active tab features a prominent Forest Green (#1F5D3A) rounded pill badge around the icon and bold label
 * - Inactive tabs are high-contrast (#635B4E), never faint or washed out
 */
function ProminentTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets()
  const bottomPadding = Math.max(insets.bottom, Platform.OS === 'ios' ? 16 : 8)

  return (
    <View
      style={[
        styles.barContainer,
        {
          paddingBottom: bottomPadding,
        },
      ]}
    >
      <View style={styles.tabsRow}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key]
          const isFocused = state.index === index
          const label = options.title !== undefined ? options.title : route.name

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            })

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name)
            }
          }

          const renderIcon = () => {
            const iconSize = 20
            const iconColor = isFocused ? '#FFFFFF' : '#635B4E'
            const strokeWidth = isFocused ? 2.3 : 2

            switch (route.name) {
              case 'index':
                return <Home size={iconSize} color={iconColor} strokeWidth={strokeWidth} />
              case 'transactions':
                return <ArrowLeftRight size={iconSize} color={iconColor} strokeWidth={strokeWidth} />
              case 'budgets':
                return <Wallet size={iconSize} color={iconColor} strokeWidth={strokeWidth} />
              case 'insights':
                return <TrendingUp size={iconSize} color={iconColor} strokeWidth={strokeWidth} />
              case 'settings':
                return <Settings size={iconSize} color={iconColor} strokeWidth={strokeWidth} />
              default:
                return <Home size={iconSize} color={iconColor} strokeWidth={strokeWidth} />
            }
          }

          return (
            <TourTabSlot key={route.key} name={route.name}>
            <Pressable
              onPress={onPress}
              style={styles.tabButton}
              accessibilityRole="button"
              accessibilityState={{ selected: isFocused }}
              accessibilityLabel={`${label} tab`}
            >
              {/* Icon Container (Solid Forest Green badge when active) */}
              <View
                style={[
                  styles.iconContainer,
                  isFocused && styles.iconContainerActive,
                ]}
              >
                {renderIcon()}
              </View>

              {/* Label underneath */}
              <Text
                style={[
                  styles.tabLabel,
                  isFocused && styles.tabLabelActive,
                ]}
                numberOfLines={1}
              >
                {label}
              </Text>
            </Pressable>
            </TourTabSlot>
          )
        })}
      </View>
    </View>
  )
}

export default function TabsLayout() {
  return (
    <TourProvider>
    <Tabs
      tabBar={(props) => <ProminentTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
        }}
      />
      <Tabs.Screen
        name="transactions"
        options={{
          title: 'Transactions',
        }}
      />
      <Tabs.Screen
        name="budgets"
        options={{
          title: 'Budgets',
        }}
      />
      <Tabs.Screen
        name="insights"
        options={{
          title: 'Insights',
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
        }}
      />
    </Tabs>
    </TourProvider>
  )
}

const styles = StyleSheet.create({
  barContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1.5,
    borderTopColor: '#E2DDD2',
    paddingTop: 8,
    // Strong shadow to separate clearly from scroll content
    shadowColor: '#1A1200',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 12,
    zIndex: 999,
  },
  tabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 8,
  },
  tabSlot: {
    flex: 1,
  },
  tabButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 2,
    gap: 4,
  },
  iconContainer: {
    width: 44,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  iconContainerActive: {
    backgroundColor: '#1F5D3A', // Solid Forest Green
  },
  tabLabel: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 11,
    lineHeight: 14,
    color: '#635B4E',
    letterSpacing: -0.1,
  },
  tabLabelActive: {
    fontFamily: fontFamilies.sansBold,
    color: '#1F5D3A',
  },
})
