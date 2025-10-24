import React from 'react'
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  CircularProgress,
} from '@mui/material'
import LockIcon from '@mui/icons-material/Lock'

interface AuthorizationGateProps {
  entryCode: string
  authError: string | null
  isAuthenticating: boolean
  onCodeChange: (code: string) => void
  onSubmit: (event: React.FormEvent) => void
  backLinkUrl?: string
  backLinkText?: string
  title?: string
  description?: string
}

const AuthorizationGate: React.FC<AuthorizationGateProps> = ({
  entryCode,
  authError,
  isAuthenticating,
  onCodeChange,
  onSubmit,
  backLinkUrl = '/rental_applications',
  backLinkText = 'Back to Applications',
  title = 'Access Required',
  description = 'Please enter the entry code to continue',
}) => {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundColor: '#f5f5f5',
        p: 3,
      }}
    >
      <Card sx={{ maxWidth: 500, width: '100%' }}>
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ textAlign: 'center', mb: 3 }}>
            <LockIcon
              sx={{
                fontSize: 60,
                color: 'primary.main',
                mb: 2,
              }}
            />
            <Typography variant="h5" component="h1" gutterBottom sx={{ fontWeight: 600 }}>
              {title}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {description}
            </Typography>
          </Box>

          <Box component="form" onSubmit={onSubmit} noValidate>
            <TextField
              fullWidth
              label="Entry Code"
              type="password"
              value={entryCode}
              onChange={(e) => onCodeChange(e.target.value)}
              error={!!authError}
              helperText={authError}
              required
              autoFocus
              sx={{ mb: 3 }}
            />

            <Button
              type="submit"
              variant="contained"
              size="large"
              fullWidth
              disabled={isAuthenticating || !entryCode}
              sx={{
                py: 1.5,
                fontSize: '1rem',
                fontWeight: 600,
                textTransform: 'none',
              }}
            >
              {isAuthenticating ? (
                <CircularProgress size={24} color="inherit" />
              ) : (
                'Verify Access'
              )}
            </Button>
          </Box>

          <Box sx={{ mt: 3, textAlign: 'center' }}>
            <Button
              variant="text"
              href={backLinkUrl}
              sx={{ textTransform: 'none', color: 'text.secondary' }}
            >
              {backLinkText}
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  )
}

export default AuthorizationGate

