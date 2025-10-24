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
  IconButton,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import HomeIcon from '@mui/icons-material/Home'
import PeopleIcon from '@mui/icons-material/People'
import DeleteIcon from '@mui/icons-material/Delete'
import { ApplicationsListResponse } from '../types/Pagination'
import { formatDate, formatDateTime } from '../utils/dateFormatters'
import { formatAddress } from '../utils/addressFormatters'
import AuthorizationGate from './shared/AuthorizationGate'
import DeleteConfirmationDialog from './shared/DeleteConfirmationDialog'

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
        backLinkUrl="/"
        backLinkText="Back to Application Form"
        description="Please enter the entry code to view rental applications"
      />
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
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="outlined"
            startIcon={<HomeIcon />}
            href="/addresses"
            sx={{ textTransform: 'none' }}
          >
            Manage Addresses
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            href="/"
            sx={{ textTransform: 'none' }}
          >
            New Application
          </Button>
        </Box>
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
                  <TableCell sx={{ color: 'white', fontWeight: 600 }}>Address</TableCell>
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
                    <TableCell sx={{ maxWidth: 200 }}>
                      {formatAddress(application.address)}
                    </TableCell>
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
                        onClick={() => application.id && handleDeleteClick(application.id)}
                        color="error"
                        size="small"
                        disabled={!application.id}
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
      <DeleteConfirmationDialog
        open={deleteDialogOpen}
        title="Delete Application"
        onCancel={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        isDeleting={isDeleting}
      >
        <div>
          Are you sure you want to delete this rental application? This action cannot be undone.
        </div>
      </DeleteConfirmationDialog>
    </Box>
  )
}

export default ApplicationsList

