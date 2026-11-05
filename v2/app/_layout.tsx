import * as React from 'react'
import { NavigationContainer } from '@react-navigation/native'
import { useEffect } from 'react'

export default function RootLayout() {
  useEffect(() => {
    // Clerk auth state setup would go here
  }, [])
  return (
    <NavigationContainer>
    </NavigationContainer>
  )
}