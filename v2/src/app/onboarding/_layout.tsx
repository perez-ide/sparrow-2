import React from 'react'
import { Stack } from 'expo-router'

export default function OnboardingLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'none',
      }}
    >
      <Stack.Screen name="welcome" />
      <Stack.Screen name="signin" />
      <Stack.Screen name="banks" />
      <Stack.Screen name="connect-bank" />
      <Stack.Screen name="waiting" />
      <Stack.Screen name="celebration" />
      <Stack.Screen name="age" />
      <Stack.Screen name="consent" />
      <Stack.Screen name="value-promise" />
    </Stack>
  )
}
