import * as React from 'react'
import { TabNavigator } from '@react-navigation/native-tabs'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import SplashScreen from '../SplashScreen'
import WelcomeScreen from '../WelcomeScreen'
import Dashboard from '../Dashboard'
import { useReduceMotion } from '../hooks/reduceMotion'

const Tab = createBottomTabNavigator()

function TabIcon({ focused, size = 24 }) {
  // Icon would be rendered based on route name
  return null
}

export default function Tabs() {
  const reduceMotion = useReduceMotion()
  
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarShowLabel: true,
        tabBarStyle: { backgroundColor: 'brandSecondaryTint' },
        tabBarActiveTintColor: 'brandSecondary',
        tabBarInactiveTintColor: 'secondaryText',
        headerShown: false,
        // Reduce motion: replace tab bar animation with fade
        ...(reduceMotion ? { animationEnabled: false } : {}),
      }}
    >
      <Tab.Screen name="Splash" component={SplashScreen} />
      <Tab.Screen name="Welcome" component={WelcomeScreen} />
      <Tab.Screen name="Dashboard" component={Dashboard} />
    </Tab.Navigator>
  )