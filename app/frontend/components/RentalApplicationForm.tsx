import React, { useState, useEffect } from 'react'
import {
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  Snackbar,
  CircularProgress,
  Chip,
  FormControlLabel,
  Checkbox,
  FormGroup,
  Divider,
  Card,
  CardContent,
} from '@mui/material'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import dayjs, { Dayjs } from 'dayjs'
import { RentalApplicationFormData, ApiResponse, ApplicationType, Address } from '../types/RentalApplication'
import HomeIcon from '@mui/icons-material/Home'
import PeopleIcon from '@mui/icons-material/People'
import LocationOnIcon from '@mui/icons-material/LocationOn'
import SuccessfulSubmission from './SuccessfulSubmission'

interface RentalApplicationFormProps {
  applicationType: ApplicationType;
}

const RentalApplicationForm: React.FC<RentalApplicationFormProps> = ({ applicationType }) => {
  const [formData, setFormData] = useState<RentalApplicationFormData>({
    name: '',
    email: '',
    move_in_date: null,
    application_type: applicationType,
    number_of_tenants: 1,
    phone_number: '',
    lease_duration: '',
  })
  
  const [errors, setErrors] = useState<{ [key: string]: string }>({})
  const [loading, setLoading] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [address, setAddress] = useState<Address | null>(null)
  const [addressLoading, setAddressLoading] = useState(false)
  const [addressError, setAddressError] = useState<string | null>(null)
  const [snackbar, setSnackbar] = useState<{
    open: boolean
    message: string
    severity: 'success' | 'error'
  }>({
    open: false,
    message: '',
    severity: 'success',
  })

  // Client-side only checkboxes
  const [agreements, setAgreements] = useState({
    creditAndBackground: false,
    backgroundCheck: false,
    onlinePayments: false,
  })

  const allAgreementsChecked = agreements.creditAndBackground && 
                                 agreements.backgroundCheck && 
                                 agreements.onlinePayments

  // Fetch address from URL parameter
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search)
    const addressId = urlParams.get('address_id')
    
    if (addressId) {
      setAddressLoading(true)
      fetch(`/addresses/${addressId}.json`)
        .then(response => {
          if (!response.ok) {
            throw new Error('Address not found')
          }
          return response.json()
        })
        .then((data: Address) => {
          setAddress(data)
          setFormData(prev => ({ ...prev, address_id: data.id }))
        })
        .catch(() => {
          setAddressError('Invalid address. Please check the URL and try again.')
        })
        .finally(() => {
          setAddressLoading(false)
        })
    } else {
      setAddressError('No address specified. This form requires an address parameter.')
    }
  }, [])

  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {}

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required'
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address'
    }

    if (!formData.move_in_date) {
      newErrors.move_in_date = 'Move-in date is required'
    }

    if (!formData.number_of_tenants || formData.number_of_tenants < 1) {
      newErrors.number_of_tenants = 'Number of tenants must be at least 1'
    } else if (formData.number_of_tenants > 20) {
      newErrors.number_of_tenants = 'Number of tenants cannot exceed 20'
    }

    if (!formData.phone_number.trim()) {
      newErrors.phone_number = 'Phone number is required'
    } else if (!/^[\d\s\-\+\(\)]+$/.test(formData.phone_number)) {
      newErrors.phone_number = 'Please enter a valid phone number'
    }

    if (!formData.lease_duration.trim()) {
      newErrors.lease_duration = 'Lease duration is required'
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
      const response = await fetch('/rental_applications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          rental_application: {
            name: formData.name,
            email: formData.email,
            move_in_date: formData.move_in_date,
            application_type: formData.application_type,
            number_of_tenants: formData.number_of_tenants,
            phone_number: formData.phone_number,
            lease_duration: formData.lease_duration,
            address_id: formData.address_id,
          },
        }),
      })

      const data: ApiResponse = await response.json()

      if (data.success) {
        setIsSubmitted(true)
      } else {
        setSnackbar({
          open: true,
          message: data.errors?.join(', ') || 'Failed to submit application',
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

  // Show success component if form was submitted successfully
  if (isSubmitted) {
    return <SuccessfulSubmission applicationType={applicationType} />
  }

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Paper
        elevation={3}
        sx={{
          p: 4,
          borderRadius: 2,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
          <Typography
            variant="h4"
            component="h1"
            sx={{ fontWeight: 600, color: 'primary.main' }}
          >
            Rental Information Form
          </Typography>
          <Chip
            icon={applicationType === 'house' ? <HomeIcon /> : <PeopleIcon />}
            label={applicationType === 'house' ? 'House' : 'Roommate'}
            color="primary"
            sx={{ fontWeight: 600, fontSize: '0.9rem', px: 1 }}
          />
        </Box>

        <Typography variant="body1" sx={{ mb: 4, color: 'text.secondary' }}>
          Thank you for your interest in renting with us. In order to move forward, we need to collect some basic information about you.
          Please fill out the form below to submit your rental application.
          Once you submit the form, we will review your information and get back to you as soon as possible.
        </Typography>

        {/* Address Display */}
        {addressLoading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', my: 3 }}>
            <CircularProgress />
          </Box>
        )}

        {addressError && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {addressError}
          </Alert>
        )}

        {address && (
          <Card
            variant="outlined"
            sx={{
              mb: 4,
              borderColor: 'divider',
              backgroundColor: 'background.paper',
            }}
          >
            <CardContent sx={{ py: 2.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5 }}>
                <LocationOnIcon sx={{ mr: 1, color: 'text.secondary', fontSize: 20 }} />
                <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  Property Address
                </Typography>
              </Box>
              <Typography variant="h6" sx={{ fontWeight: 500, mb: 0.5 }}>
                {address.street_address}
                {address.unit_number && `, ${address.unit_number}`}
              </Typography>
              <Typography variant="body1" color="text.secondary">
                {address.city}, {address.state} {address.zip_code}
              </Typography>
              {address.country && address.country !== 'USA' && (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  {address.country}
                </Typography>
              )}
            </CardContent>
          </Card>
        )}

        <Box component="form" onSubmit={handleSubmit} noValidate>
          <TextField
            fullWidth
            label="Full Name"
            variant="outlined"
            value={formData.name}
            onChange={(e) => {
              setFormData({ ...formData, name: e.target.value })
              if (errors.name) {
                setErrors({ ...errors, name: '' })
              }
            }}
            error={!!errors.name}
            helperText={errors.name}
            required
            sx={{ mb: 3 }}
          />

          <TextField
            fullWidth
            label="Email Address"
            variant="outlined"
            type="email"
            value={formData.email}
            onChange={(e) => {
              setFormData({ ...formData, email: e.target.value })
              if (errors.email) {
                setErrors({ ...errors, email: '' })
              }
            }}
            error={!!errors.email}
            helperText={errors.email}
            required
            sx={{ mb: 3 }}
          />

          <TextField
            fullWidth
            label="Phone Number"
            variant="outlined"
            type="tel"
            value={formData.phone_number}
            onChange={(e) => {
              setFormData({ ...formData, phone_number: e.target.value })
              if (errors.phone_number) {
                setErrors({ ...errors, phone_number: '' })
              }
            }}
            error={!!errors.phone_number}
            helperText={errors.phone_number || 'e.g., (555) 123-4567 or 555-123-4567'}
            required
            sx={{ mb: 3 }}
          />

          <TextField
            fullWidth
            label="Lease Duration"
            variant="outlined"
            value={formData.lease_duration}
            onChange={(e) => {
              setFormData({ ...formData, lease_duration: e.target.value })
              if (errors.lease_duration) {
                setErrors({ ...errors, lease_duration: '' })
              }
            }}
            error={!!errors.lease_duration}
            helperText={errors.lease_duration || 'e.g., 12 months, 6 months, 1 year'}
            required
            sx={{ mb: 3 }}
          />

          <TextField
            fullWidth
            label="Number of Tenants"
            variant="outlined"
            type="number"
            value={formData.number_of_tenants}
            onChange={(e) => {
              setFormData({ ...formData, number_of_tenants: parseInt(e.target.value) || 0 })
              if (errors.number_of_tenants) {
                setErrors({ ...errors, number_of_tenants: '' })
              }
            }}
            error={!!errors.number_of_tenants}
            helperText={errors.number_of_tenants || 'How many people will be living here?'}
            required
            inputProps={{ min: 1, max: 20 }}
            sx={{ mb: 3 }}
          />

          <DatePicker
            label="Move-in Date"
            value={formData.move_in_date ? dayjs(formData.move_in_date) : null}
            onChange={(newValue: Dayjs | null) => {
              setFormData({
                ...formData,
                move_in_date: newValue ? newValue.format('YYYY-MM-DD') : null,
              })
              if (errors.move_in_date) {
                setErrors({ ...errors, move_in_date: '' })
              }
            }}
            minDate={dayjs()}
            slotProps={{
              textField: {
                fullWidth: true,
                required: true,
                error: !!errors.move_in_date,
                helperText: errors.move_in_date,
                sx: { mb: 4 },
              },
            }}
          />

          <Divider sx={{ mb: 3 }} />

          <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, color: 'text.primary' }}>
            Required Agreements
          </Typography>

          <Typography variant="body2" sx={{ mb: 2, color: 'text.secondary' }}>
            Please review and agree to the following requirements before submitting your application.
          </Typography>

          <FormGroup>
            <FormControlLabel
              control={
                <Checkbox
                  checked={agreements.creditAndBackground}
                  onChange={(e) => setAgreements({ ...agreements, creditAndBackground: e.target.checked })}
                  color="primary"
                />
              }
              label={
                <Typography variant="body2">
                  I have over a {applicationType === 'house' ? '680' : '650'} credit score and a clean background (no felonies)
                </Typography>
              }
              sx={{ mb: 1.5, alignItems: 'flex-start', '& .MuiCheckbox-root': { pt: 0 } }}
            />

            <FormControlLabel
              control={
                <Checkbox
                  checked={agreements.backgroundCheck}
                  onChange={(e) => setAgreements({ ...agreements, backgroundCheck: e.target.checked })}
                  color="primary"
                />
              }
              label={
                <Typography variant="body2">
                  I am willing to pay for a credit score and background check ($35). This will be done on Zillow.com at a later time
                </Typography>
              }
              sx={{ mb: 1.5, alignItems: 'flex-start', '& .MuiCheckbox-root': { pt: 0 } }}
            />

            <FormControlLabel
              control={
                <Checkbox
                  checked={agreements.onlinePayments}
                  onChange={(e) => setAgreements({ ...agreements, onlinePayments: e.target.checked })}
                  color="primary"
                />
              }
              label={
                <Typography variant="body2">
                  I agree that I will make future rental payments online using apartments.com
                </Typography>
              }
              sx={{ mb: 3, alignItems: 'flex-start', '& .MuiCheckbox-root': { pt: 0 } }}
            />
          </FormGroup>

          {!allAgreementsChecked && (
            <Alert severity="info" sx={{ mb: 3 }}>
              Please check all required agreements above to enable the submit button.
            </Alert>
          )}

          <Button
            type="submit"
            variant="contained"
            size="large"
            fullWidth
            disabled={loading || !allAgreementsChecked}
            sx={{
              py: 1.5,
              fontSize: '1.1rem',
              fontWeight: 600,
              textTransform: 'none',
            }}
          >
            {loading ? (
              <CircularProgress size={24} color="inherit" />
            ) : (
              'Submit Application'
            )}
          </Button>
        </Box>
      </Paper>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </LocalizationProvider>
  )
}

export default RentalApplicationForm

