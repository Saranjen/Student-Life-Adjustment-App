import React from 'react';
import {Box, TextField, Button} from '@mui/material';
import {styled} from '@mui/material/styles';

const StyledButton = styled(Button)(({theme}) => ({
  fontWeight: 'bold',
  boxShadow: '0 2px 5px rgba(0,0,0,0.2)',
  '&:hover': {backgroundColor: theme.palette.primary.dark},
}));

const RatingForm = ({
  rating,
  feedback,
  setRating,
  setFeedback,
  onSubmit,
  onCancel,
}) => {
  return (
    <Box mt={2}>
      <TextField
        label="Rating (1-5)"
        type="number"
        fullWidth
        value={rating}
        onChange={e => setRating(e.target.value)}
        inputProps={{min: 1, max: 5}}
        margin="dense"
      />
      <TextField
        label="Feedback"
        multiline
        rows={3}
        fullWidth
        value={feedback}
        onChange={e => setFeedback(e.target.value)}
        margin="dense"
      />
      <StyledButton
        variant="contained"
        color="primary"
        fullWidth
        sx={{mt: 1}}
        onClick={onSubmit}
      >
        Submit Rating
      </StyledButton>
      <Button onClick={onCancel} sx={{mt: 1}} fullWidth>
        Cancel
      </Button>
    </Box>
  );
};

export default RatingForm;
