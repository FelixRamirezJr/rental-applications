import React from 'react'
import {
  Paper,
  Typography,
  Box,
  Button,
} from '@mui/material'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import { ApplicationType } from '../types/RentalApplication'

interface SuccessfulSubmissionProps {
  applicationType: ApplicationType;
}

const SuccessfulSubmission: React.FC<SuccessfulSubmissionProps> = ({ applicationType }) => {
  return (
    <Paper
      elevation={3}
      sx={{
        p: 4,
        borderRadius: 2,
        textAlign: 'center',
      }}
    >
      <Box sx={{ mb: 3 }}>
        <CheckCircleIcon 
          sx={{ 
            fontSize: 80, 
            color: 'success.main',
            mb: 2 
          }} 
        />
      </Box>

      <Typography
        variant="h4"
        component="h1"
        sx={{ 
          fontWeight: 600, 
          color: 'primary.main',
          mb: 3 
        }}
      >
        Thank you for submitting your information
      </Typography>

      <Typography 
        variant="body1" 
        sx={{ 
          mb: 4, 
          color: 'text.secondary',
          maxWidth: '600px',
          margin: '0 auto 2rem auto',
          lineHeight: 1.6
        }}
      >
        We will be reviewing the information that you provided as soon as we can. 
        We will reach out to you with next steps. Thanks again for taking the time 
        to complete this {applicationType === 'house' ? 'house' : 'roommate'} rental application form.
      </Typography>

      <Box sx={{ mt: 4 }}>
        <Button
          variant="contained"
          size="large"
          href="/"
          sx={{
            py: 1.5,
            px: 4,
            fontSize: '1.1rem',
            fontWeight: 600,
            textTransform: 'none',
            borderRadius: 2,
          }}
        >
          Submit Another Application
        </Button>
      </Box>
    </Paper>
  )
}

export default SuccessfulSubmission
