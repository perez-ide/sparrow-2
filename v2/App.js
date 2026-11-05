import React, { useEffect, useState } from 'react'
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import { useReduceMotion } from './src/hooks/reduceMotion'

export default function App() {
  const navigation = useNavigation()
  const reduceMotion = useReduceMotion()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    // Simulate async auth check (Clerk setup would go here)
    const timer = setTimeout(() => setReady(true), 2500)
    return () => clearTimeout(timer)
  }, [navigation])

  if (!ready) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="brandSecondary" />
        <Text style={styles.title}>Sparrow v2</Text>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sparrow v2 — Design Tokens Loaded</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'background',
  },
  title: {
    fontFamily: 'Lora_600SemiBold',
    fontSize: 24,
    marginTop: 16,
    color: 'primaryText',
  },
})