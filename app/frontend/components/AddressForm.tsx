import React, { useState } from 'react'
import {
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  Snackbar,
  CircularProgress,
  Card,
  CardContent,
  Autocomplete,
  Divider,
} from '@mui/material'
import LocationOnIcon from '@mui/icons-material/LocationOn'
import HomeWorkIcon from '@mui/icons-material/HomeWork'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import { AddressFormData, AddressApiResponse, Address } from '../types/RentalApplication'
import { US_STATES } from '../constants/usStates'
import AuthorizationGate from './shared/AuthorizationGate'

const AddressForm: React.FC = () => {
  const [isAuthorized, setIsAuthorized] = useState(false)
  const [entryCode, setEntryCode] = useState('')
  const [authError, setAuthError] = useState<string | null>(null)
  const [isAuthenticating, setIsAuthenticating] = useState(false)

  const [formData, setFormData] = useState<AddressFormData>({
    street_address: '',
    unit_number: '',
    city: '',
    state: '',
    zip_code: '',
    country: 'USA',
  })

  const [errors, setErrors] = useState<{ [key: string]: string }>({})
  const [loading, setLoading] = useState(false)
  const [createdAddress, setCreatedAddress] = useState<Address | null>(null)
  const [snackbar, setSnackbar] = useState<{
    open: boolean
    message: string
    severity: 'success' | 'error'
  }>({
    open: false,
    message: '',
    severity: 'success',
  })

  const handleAccessSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setIsAuthenticating(true)
    setAuthError(null)

    try {
      const response = await fetch('/rental_applications/access', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code: entryCode }),
      })

      const result = await response.json()

      if (result.success && result.authorized) {
        setIsAuthorized(true)
        setAuthError(null)
      } else {
        setAuthError(result.message || 'Invalid entry code')
      }
    } catch (err) {
      setAuthError('An error occurred. Please try again.')
    } finally {
      setIsAuthenticating(false)
    }
  }

  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {}

    if (!formData.street_address.trim()) {
      newErrors.street_address = 'Street address is required'
    } else if (formData.street_address.trim().length < 3) {
      newErrors.street_address = 'Street address must be at least 3 characters'
    }

    if (formData.unit_number.length > 20) {
      newErrors.unit_number = 'Unit number must be 20 characters or less'
    }

    if (!formData.city.trim()) {
      newErrors.city = 'City is required'
    } else if (formData.city.trim().length < 2) {
      newErrors.city = 'City must be at least 2 characters'
    }

    if (!formData.state) {
      newErrors.state = 'State is required'
    }

    if (!formData.zip_code.trim()) {
      newErrors.zip_code = 'ZIP code is required'
    } else if (!/^\d{5}(-\d{4})?$/.test(formData.zip_code.trim())) {
      newErrors.zip_code = 'ZIP code must be in format 12345 or 12345-6789'
    }

    if (!formData.country.trim()) {
      newErrors.country = 'Country is required'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()

    if (!validateForm()) {
      return
    }

    setLoading(true)

    try {
      const response = await fetch('/addresses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          address: formData,
        }),
      })

      const data: AddressApiResponse = await response.json()

      if (data.success && data.data) {
        setCreatedAddress(data.data)
        setSnackbar({
          open: true,
          message: 'Address created successfully!',
          severity: 'success',
        })
        // Clear form
        setFormData({
          street_address: '',
          unit_number: '',
          city: '',
          state: '',
          zip_code: '',
          country: 'USA',
        })
        setErrors({})
      } else {
        setSnackbar({
          open: true,
          message: data.errors?.join(', ') || 'Failed to create address',
          severity: 'error',
        })
      }
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'An error occurred. Please try again.',
        severity: 'error',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false })
  }

  const handleCreateAnother = () => {
    setCreatedAddress(null)
  }

  // Show entry code form if not authorized
  if (!isAuthorized) {
    return (
      <AuthorizationGate
        entryCode={entryCode}
        authError={authError}
        isAuthenticating={isAuthenticating}
        onCodeChange={(code) => {
          setEntryCode(code)
          if (authError) setAuthError(null)
        }}
        onSubmit={handleAccessSubmit}
        description="Please enter the entry code to create property addresses"
      />
    )
  }

  // Show success message if address was created
  if (createdAddress) {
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
        <Card sx={{ maxWidth: 600, width: '100%' }}>
          <CardContent sx={{ p: 4 }}>
            <Box sx={{ textAlign: 'center', mb: 3 }}>
              <CheckCircleIcon
                sx={{
                  fontSize: 80,
                  color: 'success.main',
                  mb: 2,
                }}
              />
              <Typography variant="h5" component="h1" gutterBottom sx={{ fontWeight: 600 }}>
                Address Created Successfully!
              </Typography>
            </Box>

            <Card
              sx={{
                mb: 4,
                backgroundColor: 'primary.light',
                borderLeft: 4,
                borderColor: 'primary.main',
              }}
            >
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <LocationOnIcon sx={{ mr: 1, color: 'primary.main' }} />
                  <Typography variant="h6" sx={{ fontWeight: 600, color: 'primary.main' }}>
                    Property Address (ID: {createdAddress.id})
                  </Typography>
                </Box>
                <Typography variant="body1" sx={{ fontWeight: 500 }}>
                  {createdAddress.street_address}
                  {createdAddress.unit_number && `, ${createdAddress.unit_number}`}
                </Typography>
                <Typography variant="body1">
                  {createdAddress.city}, {createdAddress.state} {createdAddress.zip_code}
                </Typography>
                {createdAddress.country && createdAddress.country !== 'USA' && (
                  <Typography variant="body2" color="text.secondary">
                    {createdAddress.country}
                  </Typography>
                )}
              </CardContent>
            </Card>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Button
                variant="contained"
                size="large"
                onClick={handleCreateAnother}
                sx={{ textTransform: 'none', fontWeight: 600 }}
              >
                Create Another Address
              </Button>
              <Button
                variant="outlined"
                size="large"
                href={`/?address_id=${createdAddress.id}`}
                sx={{ textTransform: 'none', fontWeight: 600 }}
              >
                Use This Address for Application
              </Button>
              <Button
                variant="text"
                href="/addresses"
                sx={{ textTransform: 'none' }}
              >
                View All Addresses
              </Button>
              <Button
                variant="text"
                href="/rental_applications"
                sx={{ textTransform: 'none' }}
              >
                View All Applications
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Box>
    )
  }

  // Show address form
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
      <Paper
        elevation={3}
        sx={{
          p: 4,
          borderRadius: 2,
          maxWidth: 600,
          width: '100%',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <HomeWorkIcon sx={{ fontSize: 40, color: 'primary.main', mr: 2 }} />
          <Typography
            variant="h4"
            component="h1"
            sx={{ fontWeight: 600, color: 'primary.main' }}
          >
            Add New Property Address
          </Typography>
        </Box>

        <Typography variant="body1" sx={{ mb: 4, color: 'text.secondary' }}>
          Create a new property address that can be used for rental applications.
          All fields marked with * are required.
        </Typography>

        <Box component="form" onSubmit={handleSubmit} noValidate>
          <TextField
            fullWidth
            label="Street Address"
            variant="outlined"
            value={formData.street_address}
            onChange={(e) => {
              setFormData({ ...formData, street_address: e.target.value })
              if (errors.street_address) {
                setErrors({ ...errors, street_address: '' })
              }
            }}
            error={!!errors.street_address}
            helperText={errors.street_address}
            required
            sx={{ mb: 3 }}
            placeholder="123 Main Street"
          />

          <TextField
            fullWidth
            label="Unit Number"
            variant="outlined"
            value={formData.unit_number}
            onChange={(e) => {
              setFormData({ ...formData, unit_number: e.target.value })
              if (errors.unit_number) {
                setErrors({ ...errors, unit_number: '' })
              }
            }}
            error={!!errors.unit_number}
            helperText={errors.unit_number || 'Optional - e.g., Apt 4B, Unit 2, etc.'}
            sx={{ mb: 3 }}
            placeholder="Apt 4B"
          />

          <TextField
            fullWidth
            label="City"
            variant="outlined"
            value={formData.city}
            onChange={(e) => {
              setFormData({ ...formData, city: e.target.value })
              if (errors.city) {
                setErrors({ ...errors, city: '' })
              }
            }}
            error={!!errors.city}
            helperText={errors.city}
            required
            sx={{ mb: 3 }}
            placeholder="Boston"
          />

          <Autocomplete
            options={US_STATES}
            getOptionLabel={(option) => `${option.name} (${option.code})`}
            value={US_STATES.find((s) => s.code === formData.state) || null}
            onChange={(_event, newValue) => {
              setFormData({ ...formData, state: newValue?.code || '' })
              if (errors.state) {
                setErrors({ ...errors, state: '' })
              }
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                label="State"
                required
                error={!!errors.state}
                helperText={errors.state}
              />
            )}
            sx={{ mb: 3 }}
          />

          <TextField
            fullWidth
            label="ZIP Code"
            variant="outlined"
            value={formData.zip_code}
            onChange={(e) => {
              setFormData({ ...formData, zip_code: e.target.value })
              if (errors.zip_code) {
                setErrors({ ...errors, zip_code: '' })
              }
            }}
            error={!!errors.zip_code}
            helperText={errors.zip_code || 'Format: 12345 or 12345-6789'}
            required
            sx={{ mb: 3 }}
            placeholder="02101"
          />

          <TextField
            fullWidth
            label="Country"
            variant="outlined"
            value={formData.country}
            onChange={(e) => {
              setFormData({ ...formData, country: e.target.value })
              if (errors.country) {
                setErrors({ ...errors, country: '' })
              }
            }}
            error={!!errors.country}
            helperText={errors.country}
            required
            sx={{ mb: 4 }}
          />

          <Divider sx={{ mb: 3 }} />

          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              type="submit"
              variant="contained"
              size="large"
              fullWidth
              disabled={loading}
              sx={{
                py: 1.5,
                fontSize: '1rem',
                fontWeight: 600,
                textTransform: 'none',
              }}
            >
              {loading ? <CircularProgress size={24} color="inherit" /> : 'Create Address'}
            </Button>
            <Button
              variant="outlined"
              size="large"
              href="/rental_applications"
              sx={{
                py: 1.5,
                fontSize: '1rem',
                fontWeight: 600,
                textTransform: 'none',
              }}
            >
              Cancel
            </Button>
          </Box>
        </Box>
      </Paper>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default AddressForm

