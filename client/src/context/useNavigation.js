
import { useContext } from 'react'
import { NavigationContext } from './NavigationContext'

export function useNavigation() {
  const context = useContext(NavigationContext)

  if (!context) {
    throw new Error(
      'useNavigation doit être utilisé dans NavigationProvider'
    )
  }

  return context
}
