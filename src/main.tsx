import { DirectionProvider, MantineProvider, createTheme } from '@mantine/core'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'

const theme = createTheme({
  fontFamily: '"Vazirmatn Variable", sans-serif',
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DirectionProvider initialDirection="rtl" detectDirection={false}>
      <MantineProvider theme={theme} forceColorScheme="light">
        <App />
      </MantineProvider>
    </DirectionProvider>
  </StrictMode>,
)
