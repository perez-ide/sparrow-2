import React from 'react'
import { Tabs } from 'expo-router'
import { Platform, StyleSheet, View } from 'react-native'
import {
  Home,
  ArrowLeftRight,
  Wallet,
  TrendingUp,
  Settings,
} from 'lucide-react-native'
import { colors, fontFamilies } from '../../theme/tokens'

/**
 * Bottom Tab Bar — DESIGN.md §6.1 & Sparrow-PRD-v2.0.md §0.4
 * - 5 tabs: Home, Transactions, Budgets, Insights, Settings
 * - Background: cardBackground (#FFFFFF), 1px separator (#E6E4DA) top border
 * - Active tab: icon + label in brandSecondaryText (#1F5D3A), with 32x24 radius999
 *   brandPrimaryTint (#FDF0D5) pill indicator behind the icon
 * - Inactive tab: icon + label in secondaryText (#5A645D)
 */
function TabIconPill({
  focused,
  children,
}: {
  focused: boolean
  children: React.ReactNode
}) {
  return (
    <View style={[styles.iconPill, focused && styles.iconPillActive]}>
      {children}
    </View>
  )
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.brandSecondaryText,
        tabBarInactiveTintColor: colors.secondaryText,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabLabel,
        tabBarItemStyle: styles.tabItem,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <TabIconPill focused={focused}>
              <Home size={20} color={color} strokeWidth={2} />
            </TabIconPill>
          ),
        }}
      />
      <Tabs.Screen
        name="transactions"
        options={{
          title: 'Transactions',
          tabBarIcon: ({ color, focused }) => (
            <TabIconPill focused={focused}>
              <ArrowLeftRight size={20} color={color} strokeWidth={2} />
            </TabIconPill>
          ),
        }}
      />
      <Tabs.Screen
        name="budgets"
        options={{
          title: 'Budgets',
          tabBarIcon: ({ color, focused }) => (
            <TabIconPill focused={focused}>
              <Wallet size={20} color={color} strokeWidth={2} />
            </TabIconPill>
          ),
        }}
      />
      <Tabs.Screen
        name="insights"
        options={{
          title: 'Insights',
          tabBarIcon: ({ color, focused }) => (
            <TabIconPill focused={focused}>
              <TrendingUp size={20} color={color} strokeWidth={2} />
            </TabIconPill>
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color, focused }) => (
            <TabIconPill focused={focused}>
              <Settings size={20} color={color} strokeWidth={2} />
            </TabIconPill>
          ),
        }}
      />
    </Tabs>
  )
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.cardBackground,
    borderTopWidth: 1,
    borderTopColor: colors.separator,
    height: Platform.OS === 'ios' ? 84 : 64,
    paddingTop: 6,
    paddingBottom: Platform.OS === 'ios' ? 24 : 8,
    elevation: 0,
  },
  tabItem: {
    gap: 3,
  },
  iconPill: {
    width: 32,
    height: 24,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPillActive: {
    backgroundColor: colors.brandPrimaryTint,
  },
  tabLabel: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 11,
    lineHeight: 14,
  },
})
