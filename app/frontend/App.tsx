import { ThemeProvider, createTheme } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import RentalApplicationForm from './components/RentalApplicationForm'
import { ApplicationType } from './types/RentalApplication'

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
  },
})

function App() {
  // Get application type from data attribute
  const rootElement = document.getElementById('root')
  const applicationType = (rootElement?.getAttribute('data-application-type') || 'house') as ApplicationType

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: '#f5f5f5',
          py: 4,
        }}
      >
        <Container maxWidth="md">
          <RentalApplicationForm applicationType={applicationType} />
        </Container>
      </Box>
    </ThemeProvider>
  )
}

export default App

