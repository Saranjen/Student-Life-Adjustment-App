import React, {useState, useEffect} from 'react';
import {
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Button,
  TextField,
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
  const userData = useSelector(state => state.user.userData);
  const username = userData?.username || 'Anonymous';
  const navigate = useNavigate();

  const fetchJoinedGroups = async () => {
    try {
      const res = await fetch(`/api/getJoinedStudyGroups?username=${username}`);
      const data = await res.json();
      setUpcomingGroups(data.upcoming);
      setPastGroups(data.past);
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
      fetchJoinedGroups(); // Refresh after leaving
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

  return (
    <Box textAlign="center" mt={5}>
      <Typography variant="h4" color="primary" gutterBottom>
        My Joined Study Groups
      </Typography>

      {/* Navigation Buttons */}
      <Grid container spacing={3} paddingX={2} mb={2}>
        <Grid item xs={12} md={4}>
          <NavigationButton
            variant="contained"
            color="primary"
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

      {/* Filter Bar */}
      <TextField
        label="Filter by Subject"
        variant="outlined"
        value={filter}
        onChange={e => setFilter(e.target.value)}
        fullWidth
        margin="normal"
      />

      {/* Upcoming Section */}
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

                  {/* ✅ Only show Cancel if user did NOT create this group */}
                  {group.createdBy !== username && (
                    <StyledButton
                      variant="contained"
                      color="error"
                      fullWidth
                      onClick={() => handleCancel(group.groupId)}
                    >
                      Cancel
                    </StyledButton>
                  )}
                </CardContent>
              </StyledCard>
            </Grid>
          ))
        )}
      </Grid>

      {/* Past Section */}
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
                </CardContent>
              </StyledCard>
            </Grid>
          ))
        )}
      </Grid>
    </Box>
  );
};

export default JoinedStudyGroup;
