import { ThemeProvider, createTheme } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import AddressesList from './components/AddressesList'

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

function AddressListApp() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AddressesList />
    </ThemeProvider>
  )
}

export default AddressListApp

