import { ThemeProvider, createTheme } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import ApplicationsList from './components/ApplicationsList'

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

function AppList() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <ApplicationsList />
    </ThemeProvider>
  )
}

export default AppList

