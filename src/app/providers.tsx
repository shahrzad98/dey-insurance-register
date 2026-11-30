import { DirectionProvider, MantineProvider, createTheme } from '@mantine/core'
import { QueryClientProvider } from '@tanstack/react-query'
import type { PropsWithChildren } from 'react'
import { queryClient } from './container'

const theme = createTheme({
  fontFamily: '"Vazirmatn Variable", sans-serif',
})

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <DirectionProvider initialDirection="rtl" detectDirection={false}>
      <MantineProvider theme={theme} forceColorScheme="light">
        <QueryClientProvider client={queryClient}>
          {children}
        </QueryClientProvider>
      </MantineProvider>
    </DirectionProvider>
  )
}
