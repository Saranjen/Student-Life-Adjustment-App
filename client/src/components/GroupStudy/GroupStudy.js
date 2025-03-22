import React, {useState, useEffect} from 'react';
import {
  Typography,
  TextField,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
} from '@mui/material';
import {styled} from '@mui/material/styles';
import CreateStudyGroupForm from './CreateStudyGroupForm';
import {useNavigate} from 'react-router-dom';

const StyledCard = styled(Card)(({theme}) => ({
  borderRadius: theme.shape.borderRadius,
  boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
  transition: 'transform 0.3s ease-in-out',
  '&:hover': {transform: 'scale(1.03)'},
}));

const StyledButton = styled(Button)(({theme}) => ({
  fontWeight: 'bold',
  boxShadow: '0 2px 5px rgba(0,0,0,0.2)',
  '&:hover': {backgroundColor: theme.palette.primary.dark},
}));

const formatDate = dateStr =>
  new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
const formatTime = timeStr => {
  const [hours, minutes] = timeStr.split(':');
  const date = new Date();
  date.setHours(hours);
  date.setMinutes(minutes);
  return date.toLocaleTimeString('en-US', {hour: 'numeric', minute: '2-digit'});
};

const GroupStudy = () => {
  const [studyGroups, setStudyGroups] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [filter, setFilter] = useState('');
  const navigate = useNavigate();

  const fetchGroups = async () => {
    try {
      const response = await fetch('/api/getStudyGroups');
      const data = await response.json();
      setStudyGroups(data);
    } catch (err) {
      console.error('Failed to fetch study groups:', err);
    }
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  const filteredGroups = filter
    ? studyGroups.filter(group =>
        group.subject.toLowerCase().includes(filter.toLowerCase()),
      )
    : studyGroups;

  return (
    <div>
      <Typography variant="h4" align="center" color="primary" gutterBottom>
        Create or Join a Study Session
      </Typography>
      <TextField
        label="Filter by Subject"
        variant="outlined"
        value={filter}
        onChange={e => setFilter(e.target.value)}
        fullWidth
        margin="normal"
      />
      <Grid container spacing={3} paddingX={2}>
        <Grid item xs={12} md={4}>
          <StyledButton
            variant="contained"
            color="primary"
            fullWidth
            onClick={() => setModalOpen(true)}
          >
            Create New Study Group
          </StyledButton>
        </Grid>
        <Grid item xs={12} md={4}>
          <StyledButton
            variant="outlined"
            color="primary"
            fullWidth
            onClick={() => navigate('/my-joined-groups')}
          >
            My Joined Study Groups
          </StyledButton>
        </Grid>
        <Grid item xs={12} md={4}>
          <StyledButton
            variant="outlined"
            color="primary"
            fullWidth
            onClick={() => navigate('/my-created-groups')}
          >
            My Created Study Groups
          </StyledButton>
        </Grid>

        {filteredGroups.map(group => (
          <Grid item xs={12} sm={6} md={4} key={group.id}>
            <StyledCard>
              <CardContent>
                <Typography variant="h6">{group.title}</Typography>
                <Typography variant="subtitle1" color="textSecondary">
                  {group.subject}
                </Typography>
                <Typography>Members: {group.members}</Typography>
                <Typography>Type: {group.type}</Typography>
                <Typography>
                  Room: {group.buildingCode} {group.roomNumber}
                </Typography>
                <Typography>Date: {formatDate(group.date)}</Typography>
                <Typography>
                  Time: {formatTime(group.startTime)} -{' '}
                  {formatTime(group.endTime)}
                </Typography>
                <Typography>Created By: {group.createdBy}</Typography>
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

      <CreateStudyGroupForm
        open={modalOpen}
        handleClose={() => setModalOpen(false)}
        fetchGroups={fetchGroups}
      />
    </div>
  );
};

export default GroupStudy;
