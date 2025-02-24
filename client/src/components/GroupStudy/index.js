import React from 'react';
import {
  Typography,
  Button,
  Card,
  CardContent,
  CardActions,
  Grid,
} from '@mui/material';
import {styled} from '@mui/material/styles';

// Styling for the cards
const StyledCard = styled(Card)(({theme}) => ({
  borderRadius: theme.shape.borderRadius,
  boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
  transition: 'transform 0.3s ease-in-out',
  '&:hover': {
    transform: 'scale(1.05)',
  },
}));

const StyledButton = styled(Button)(({theme}) => ({
  fontWeight: 'bold',
  boxShadow: '0 2px 5px rgba(0,0,0,0.2)',
  '&:hover': {
    backgroundColor: theme.palette.primary.dark,
  },
}));

// Mock data for group studies
const studyGroups = [
  {id: 1, title: 'Calculus Study Group', subject: 'Mathematics', members: 5},
  {id: 2, title: 'Chemistry Prep Team', subject: 'Chemistry', members: 3},
  {id: 3, title: 'Physics Problem Solvers', subject: 'Physics', members: 4},
];

const GroupStudy = () => {
  return (
    <div>
      <Typography
        variant="h4"
        gutterBottom
        color="primary"
        style={{textAlign: 'center', margin: '20px 0'}}
      >
        Create or Join a Study Session
      </Typography>
      <Grid container spacing={3} style={{padding: '0 20px'}}>
        <Grid item xs={12}>
          <StyledButton
            variant="contained"
            color="primary"
            style={{marginBottom: 20}}
          >
            Create New Study Group
          </StyledButton>
        </Grid>
        {studyGroups.map(group => (
          <Grid item xs={12} sm={6} md={4} key={group.id}>
            <StyledCard>
              <CardContent>
                <Typography variant="h5" component="div">
                  {group.title}
                </Typography>
                <Typography
                  variant="subtitle1"
                  color="textSecondary"
                  gutterBottom
                >
                  {group.subject}
                </Typography>
                <Typography variant="body2">
                  Members: {group.members}
                </Typography>
              </CardContent>
              <CardActions>
                <StyledButton size="small" color="primary">
                  Join Group
                </StyledButton>
              </CardActions>
            </StyledCard>
          </Grid>
        ))}
      </Grid>
    </div>
  );
};

export default GroupStudy;
