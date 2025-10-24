import { useState, useEffect } from 'react'
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Box,
  CircularProgress,
  Alert,
  Button,
  IconButton,
  Tooltip,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import DeleteIcon from '@mui/icons-material/Delete'
import SendIcon from '@mui/icons-material/Send'
import HomeWorkIcon from '@mui/icons-material/HomeWork'
import { Address } from '../types/RentalApplication'
import { formatDateTime } from '../utils/dateFormatters'
import AuthorizationGate from './shared/AuthorizationGate'
import DeleteConfirmationDialog from './shared/DeleteConfirmationDialog'

const AddressesList = () => {
  const [addresses, setAddresses] = useState<Address[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isAuthorized, setIsAuthorized] = useState(false)
  const [entryCode, setEntryCode] = useState('')
  const [authError, setAuthError] = useState<string | null>(null)
  const [isAuthenticating, setIsAuthenticating] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [addressToDelete, setAddressToDelete] = useState<Address | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const fetchAddresses = async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/addresses.json')
      
      if (response.status === 401) {
        // Unauthorized - need to authenticate again
        setIsAuthorized(false)
        setAuthError('Session expired. Please enter the entry code again.')
        return
      }
      
      if (!response.ok) {
        throw new Error('Failed to fetch addresses')
      }

      const jsonData: Address[] = await response.json()
      setAddresses(jsonData)
      setIsAuthorized(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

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
        // Fetch addresses after successful authentication
        fetchAddresses()
      } else {
        setAuthError(result.message || 'Invalid entry code')
      }
    } catch (err) {
      setAuthError('An error occurred. Please try again.')
    } finally {
      setIsAuthenticating(false)
    }
  }

  useEffect(() => {
    if (isAuthorized) {
      fetchAddresses()
    }
  }, [isAuthorized])

  // Initial load attempt
  useEffect(() => {
    fetchAddresses()
  }, [])

  const handleDeleteClick = (address: Address) => {
    setAddressToDelete(address)
    setDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = async () => {
    if (!addressToDelete) return

    setIsDeleting(true)
    try {
      const response = await fetch(`/addresses/${addressToDelete.id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      const result = await response.json()
      
      if (result.success) {
        // Refresh the list to show updated data
        await fetchAddresses()
        setDeleteDialogOpen(false)
        setAddressToDelete(null)
      } else {
        setError(result.message || 'Failed to delete address')
        setDeleteDialogOpen(false)
      }
    } catch (err) {
      setError('An error occurred while deleting the address')
      setDeleteDialogOpen(false)
    } finally {
      setIsDeleting(false)
    }
  }

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false)
    setAddressToDelete(null)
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
        description="Please enter the entry code to view property addresses"
      />
    )
  }

  if (loading && addresses.length === 0) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '400px',
        }}
      >
        <CircularProgress />
      </Box>
    )
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">{error}</Alert>
      </Box>
    )
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 3,
        }}
      >
        <Box>
          <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 600 }}>
            Property Addresses
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Showing {addresses.length} address{addresses.length !== 1 ? 'es' : ''}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="text"
            href="/rental_applications"
            sx={{ textTransform: 'none' }}
          >
            View Applications
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            href="/addresses/new"
            sx={{ textTransform: 'none' }}
          >
            Add New Address
          </Button>
        </Box>
      </Box>

      {addresses.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <HomeWorkIcon sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No Addresses Yet
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Create your first property address to get started
          </Typography>
          <Button variant="contained" href="/addresses/new" startIcon={<AddIcon />}>
            Add New Address
          </Button>
        </Paper>
      ) : (
        <>
          <TableContainer component={Paper} elevation={2}>
            <Table>
              <TableHead>
                <TableRow sx={{ backgroundColor: 'primary.main' }}>
                  <TableCell sx={{ color: 'white', fontWeight: 600 }}>ID</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 600 }}>Street Address</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 600 }}>Unit</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 600 }}>City</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 600 }}>State</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 600 }}>ZIP Code</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 600 }}>Country</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 600 }}>Created</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 600 }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {addresses.map((address) => (
                  <TableRow
                    key={address.id}
                    sx={{
                      '&:nth-of-type(odd)': {
                        backgroundColor: 'action.hover',
                      },
                      '&:hover': {
                        backgroundColor: 'action.selected',
                      },
                    }}
                  >
                    <TableCell>#{address.id}</TableCell>
                    <TableCell sx={{ fontWeight: 500 }}>{address.street_address}</TableCell>
                    <TableCell>{address.unit_number || '-'}</TableCell>
                    <TableCell>{address.city}</TableCell>
                    <TableCell>{address.state}</TableCell>
                    <TableCell>{address.zip_code}</TableCell>
                    <TableCell>{address.country}</TableCell>
                    <TableCell>
                      {address.created_at ? formatDateTime(address.created_at) : '-'}
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Tooltip title="Create application for this address">
                          <Button
                            variant="outlined"
                            size="small"
                            startIcon={<SendIcon />}
                            href={`/?address_id=${address.id}`}
                            sx={{ textTransform: 'none' }}
                          >
                            Use
                          </Button>
                        </Tooltip>
                        <Tooltip title="Delete address">
                          <IconButton
                            onClick={() => handleDeleteClick(address)}
                            color="error"
                            size="small"
                            sx={{ 
                              '&:hover': { 
                                backgroundColor: 'error.light',
                                color: 'white'
                              }
                            }}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </>
      )}

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmationDialog
        open={deleteDialogOpen}
        title="Delete Address?"
        onCancel={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        isDeleting={isDeleting}
      >
        <div>
          Are you sure you want to delete this address?
          {addressToDelete && (
            <Box sx={{ mt: 2, p: 2, backgroundColor: 'action.hover', borderRadius: 1 }}>
              <Typography variant="body1" sx={{ fontWeight: 500 }}>
                {addressToDelete.street_address}
                {addressToDelete.unit_number && `, ${addressToDelete.unit_number}`}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {addressToDelete.city}, {addressToDelete.state} {addressToDelete.zip_code}
              </Typography>
            </Box>
          )}
          <Typography variant="body2" color="error" sx={{ mt: 2 }}>
            This action cannot be undone.
          </Typography>
        </div>
      </DeleteConfirmationDialog>
    </Box>
  )
}

export default AddressesList

