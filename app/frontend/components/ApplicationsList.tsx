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
  Pagination,
  Chip,
  Button,
  TextField,
  Card,
  CardContent,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import LockIcon from '@mui/icons-material/Lock'
import HomeIcon from '@mui/icons-material/Home'
import PeopleIcon from '@mui/icons-material/People'
import DeleteIcon from '@mui/icons-material/Delete'
import { ApplicationsListResponse } from '../types/Pagination'

const ApplicationsList = () => {
  const [data, setData] = useState<ApplicationsListResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [isAuthorized, setIsAuthorized] = useState(false)
  const [entryCode, setEntryCode] = useState('')
  const [authError, setAuthError] = useState<string | null>(null)
  const [isAuthenticating, setIsAuthenticating] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [applicationToDelete, setApplicationToDelete] = useState<number | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const fetchApplications = async (page: number) => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`/rental_applications.json?page=${page}`)
      
      if (response.status === 401) {
        // Unauthorized - need to authenticate again
        setIsAuthorized(false)
        setAuthError('Session expired. Please enter the entry code again.')
        return
      }
      
      if (!response.ok) {
        throw new Error('Failed to fetch applications')
      }

      const jsonData: ApplicationsListResponse = await response.json()
      setData(jsonData)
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
        // Fetch applications after successful authentication
        fetchApplications(1)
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
      fetchApplications(currentPage)
    }
  }, [currentPage, isAuthorized])

  const handlePageChange = (_event: React.ChangeEvent<unknown>, page: number) => {
    setCurrentPage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDeleteClick = (applicationId: number) => {
    setApplicationToDelete(applicationId)
    setDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = async () => {
    if (!applicationToDelete) return

    setIsDeleting(true)
    try {
      const response = await fetch(`/rental_applications/${applicationToDelete}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      const result = await response.json()
      
      if (result.success) {
        // Refresh the current page to show updated data
        await fetchApplications(currentPage)
        setDeleteDialogOpen(false)
        setApplicationToDelete(null)
      } else {
        setError(result.message || 'Failed to delete application')
      }
    } catch (err) {
      setError('An error occurred while deleting the application')
    } finally {
      setIsDeleting(false)
    }
  }

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false)
    setApplicationToDelete(null)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  // Show entry code form if not authorized
  if (!isAuthorized) {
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
                Access Required
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Please enter the entry code to view rental applications
              </Typography>
            </Box>

            <Box component="form" onSubmit={handleAccessSubmit} noValidate>
              <TextField
                fullWidth
                label="Entry Code"
                type="password"
                value={entryCode}
                onChange={(e) => {
                  setEntryCode(e.target.value)
                  if (authError) setAuthError(null)
                }}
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
                href="/"
                sx={{ textTransform: 'none', color: 'text.secondary' }}
              >
                Back to Application Form
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Box>
    )
  }

  if (loading && !data) {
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
            Rental Applications
          </Typography>
          {data && (
            <Typography variant="body2" color="text.secondary">
              Showing {data.pagination.from} to {data.pagination.to} of{' '}
              {data.pagination.count} applications
            </Typography>
          )}
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          href="/"
          sx={{ textTransform: 'none' }}
        >
          New Application
        </Button>
      </Box>

      {data && data.applications.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No applications yet
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Start by creating your first rental application
          </Typography>
          <Button variant="contained" href="/" startIcon={<AddIcon />}>
            Create Application
          </Button>
        </Paper>
      ) : (
        <>
          <TableContainer component={Paper} elevation={2}>
            <Table>
              <TableHead>
                <TableRow sx={{ backgroundColor: 'primary.main' }}>
                  <TableCell sx={{ color: 'white', fontWeight: 600 }}>ID</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 600 }}>Name</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 600 }}>Email</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 600 }}>Phone</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 600 }}>Type</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 600 }}>Tenants</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 600 }}>
                    Move-in Date
                  </TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 600 }}>
                    Lease Duration
                  </TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 600 }}>
                    Submitted
                  </TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 600 }}>Status</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 600 }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {data?.applications.map((application) => (
                  <TableRow
                    key={application.id}
                    sx={{
                      '&:nth-of-type(odd)': {
                        backgroundColor: 'action.hover',
                      },
                      '&:hover': {
                        backgroundColor: 'action.selected',
                      },
                    }}
                  >
                    <TableCell>#{application.id}</TableCell>
                    <TableCell sx={{ fontWeight: 500 }}>{application.name}</TableCell>
                    <TableCell>{application.email}</TableCell>
                    <TableCell>{application.phone_number}</TableCell>
                    <TableCell>
                      <Chip
                        icon={application.application_type === 'house' ? <HomeIcon /> : <PeopleIcon />}
                        label={application.application_type === 'house' ? 'House' : 'Roommate'}
                        color={application.application_type === 'house' ? 'primary' : 'secondary'}
                        size="small"
                        sx={{ fontWeight: 500 }}
                      />
                    </TableCell>
                    <TableCell>{application.number_of_tenants}</TableCell>
                    <TableCell>{formatDate(application.move_in_date)}</TableCell>
                    <TableCell>{application.lease_duration}</TableCell>
                    <TableCell>{formatDateTime(application.created_at)}</TableCell>
                    <TableCell>
                      <Chip
                        label="Submitted"
                        color="success"
                        size="small"
                        sx={{ fontWeight: 500 }}
                      />
                    </TableCell>
                    <TableCell>
                      <IconButton
                        onClick={() => handleDeleteClick(application.id)}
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
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          {data && data.pagination.pages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
              <Pagination
                count={data.pagination.pages}
                page={currentPage}
                onChange={handlePageChange}
                color="primary"
                size="large"
                showFirstButton
                showLastButton
              />
            </Box>
          )}
        </>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={handleDeleteCancel}
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-description"
      >
        <DialogTitle id="delete-dialog-title">
          Delete Application
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="delete-dialog-description">
            Are you sure you want to delete this rental application? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteCancel} disabled={isDeleting}>
            Cancel
          </Button>
          <Button 
            onClick={handleDeleteConfirm} 
            color="error" 
            variant="contained"
            disabled={isDeleting}
            startIcon={isDeleting ? <CircularProgress size={20} /> : <DeleteIcon />}
          >
            {isDeleting ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default ApplicationsList

