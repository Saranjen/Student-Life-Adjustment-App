import React, {useState, useEffect} from 'react';
import {
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Button,
  TextField,
  Modal,
} from '@mui/material';
import {styled} from '@mui/material/styles';
import {useSelector} from 'react-redux';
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
  '&:hover': {backgroundColor: theme.palette.error.main},
}));

const NavigationButton = styled(Button)(({theme}) => ({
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

const JoinedStudyGroup = () => {
  const [upcomingGroups, setUpcomingGroups] = useState([]);
  const [pastGroups, setPastGroups] = useState([]);
  const [filter, setFilter] = useState('');
  const [ratingModal, setRatingModal] = useState({open: false, group: null});
  const [rating, setRating] = useState('');
  const [feedback, setFeedback] = useState('');

  const userData = useSelector(state => state.user.userData);
  const username = userData?.username || 'Anonymous';
  const navigate = useNavigate();

  const fetchJoinedGroups = async () => {
    try {
      const [upcomingRes, pastRes] = await Promise.all([
        fetch(`/api/getJoinedStudyGroups?username=${username}&filter=upcoming`),
        fetch(`/api/getJoinedStudyGroups?username=${username}&filter=past`),
      ]);

      const upcomingData = await upcomingRes.json();
      const pastData = await pastRes.json();

      setUpcomingGroups(upcomingData);
      setPastGroups(pastData);
    } catch (err) {
      console.error('Failed to fetch joined groups:', err);
    }
  };

  useEffect(() => {
    if (username !== 'Anonymous') fetchJoinedGroups();
  }, [username]);

  const handleCancel = async groupId => {
    try {
      const res = await fetch('/api/leaveStudyGroup', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({groupId, username}),
      });
      if (!res.ok) throw new Error('Failed to leave group');
      fetchJoinedGroups();
    } catch (err) {
      console.error('Leave Error:', err);
      alert('Failed to leave the study group');
    }
  };

  const filterGroups = groups =>
    filter
      ? groups.filter(group =>
          group.subject.toLowerCase().includes(filter.toLowerCase()),
        )
      : groups;

  const handleOpenRating = group => {
    setRating('');
    setFeedback('');
    setRatingModal({open: true, group});
  };

  const handleCloseRating = () => {
    setRatingModal({open: false, group: null});
  };

  const handleSubmitRating = () => {
    console.log('Rating submitted:', rating, feedback);
    handleCloseRating();
  };

  return (
    <Box textAlign="center" mt={5}>
      <Typography variant="h4" color="primary" gutterBottom>
        My Joined Study Groups
      </Typography>

      {/* Navigation */}
      <Grid container spacing={3} paddingX={2} mb={2}>
        <Grid item xs={12} md={4}>
          <NavigationButton
            variant="contained"
            fullWidth
            onClick={() => navigate('/group-study')}
          >
            Group Study
          </NavigationButton>
        </Grid>
        <Grid item xs={12} md={4}>
          <NavigationButton
            variant="outlined"
            color="primary"
            fullWidth
            disabled
          >
            My Joined Study Groups
          </NavigationButton>
        </Grid>
        <Grid item xs={12} md={4}>
          <NavigationButton
            variant="outlined"
            color="primary"
            fullWidth
            onClick={() => navigate('/my-created-groups')}
          >
            My Created Study Groups
          </NavigationButton>
        </Grid>
      </Grid>

      {/* Filter */}
      <TextField
        label="Filter by Subject"
        variant="outlined"
        value={filter}
        onChange={e => setFilter(e.target.value)}
        fullWidth
        margin="normal"
      />

      {/* Upcoming */}
      <Typography variant="h5" mt={4} mb={2} color="primary">
        Upcoming Study Groups
      </Typography>
      <Grid container spacing={3} justifyContent="center">
        {filterGroups(upcomingGroups).length === 0 ? (
          <Typography>No upcoming study groups.</Typography>
        ) : (
          filterGroups(upcomingGroups).map(group => (
            <Grid item xs={12} sm={6} md={4} key={group.groupId}>
              <StyledCard>
                <CardContent>
                  <Typography variant="h6">{group.title}</Typography>
                  <Typography color="textSecondary">{group.subject}</Typography>
                  <Typography>
                    Members: {group.joinedMembers} / {group.members}
                  </Typography>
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

                  <Grid container spacing={1} mt={2}>
                    {group.createdBy !== username ? (
                      <>
                        <Grid item xs={6}>
                          <StyledButton
                            variant="contained"
                            color="primary"
                            fullWidth
                            onClick={() =>
                              navigate(`/my-joined-groups/${group.groupId}`)
                            }
                          >
                            More Details
                          </StyledButton>
                        </Grid>
                        <Grid item xs={6}>
                          <StyledButton
                            variant="contained"
                            color="error"
                            fullWidth
                            onClick={() => handleCancel(group.groupId)}
                          >
                            Cancel
                          </StyledButton>
                        </Grid>
                      </>
                    ) : (
                      <Grid item xs={12} textAlign="center">
                        <StyledButton
                          variant="contained"
                          color="primary"
                          onClick={() =>
                            navigate(`/my-joined-groups/${group.groupId}`)
                          }
                        >
                          More Details
                        </StyledButton>
                      </Grid>
                    )}
                  </Grid>
                </CardContent>
              </StyledCard>
            </Grid>
          ))
        )}
      </Grid>

      {/* Past */}
      <Typography variant="h5" mt={6} mb={2} color="primary">
        Past Study Groups
      </Typography>
      <Grid container spacing={3} justifyContent="center">
        {filterGroups(pastGroups).length === 0 ? (
          <Typography>No past study groups.</Typography>
        ) : (
          filterGroups(pastGroups).map(group => (
            <Grid item xs={12} sm={6} md={4} key={group.groupId}>
              <StyledCard>
                <CardContent>
                  <Typography variant="h6">{group.title}</Typography>
                  <Typography color="textSecondary">{group.subject}</Typography>
                  <Typography>
                    Members: {group.joinedMembers} / {group.members}
                  </Typography>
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
                  <StyledButton
                    variant="contained"
                    color="primary"
                    fullWidth
                    onClick={() => handleOpenRating(group)}
                    sx={{mt: 2}}
                  >
                    Rate Session
                  </StyledButton>
                </CardContent>
              </StyledCard>
            </Grid>
          ))
        )}
      </Grid>

      {/* Rating Modal */}
      <Modal open={ratingModal.open} onClose={handleCloseRating}>
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            bgcolor: 'white',
            p: 4,
            borderRadius: 2,
            width: 400,
            boxShadow: 24,
          }}
        >
          <Typography variant="h6" mb={2}>
            Rate the Session
          </Typography>
          <TextField
            label="Rating (1-5)"
            type="number"
            value={rating}
            onChange={e => setRating(e.target.value)}
            fullWidth
            inputProps={{min: 1, max: 5}}
            margin="normal"
          />
          <TextField
            label="Feedback"
            multiline
            rows={4}
            value={feedback}
            onChange={e => setFeedback(e.target.value)}
            fullWidth
            margin="normal"
          />
          <StyledButton
            variant="contained"
            color="primary"
            fullWidth
            onClick={handleSubmitRating}
          >
            Submit Rating
          </StyledButton>
        </Box>
      </Modal>
    </Box>
  );
};

export default JoinedStudyGroup;
