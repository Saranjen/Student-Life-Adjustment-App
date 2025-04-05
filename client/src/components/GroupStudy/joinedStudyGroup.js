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
import StudyGroupFilter from './StudyGroupFilter';
import {IconButton} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import PeopleIcon from '@mui/icons-material/People';
import RoomIcon from '@mui/icons-material/Room';
import EventIcon from '@mui/icons-material/Event';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import StarIcon from '@mui/icons-material/Star';
import Divider from '@mui/material/Divider';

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
  const [typeFilter, setTypeFilter] = useState('');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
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

  const handleDeleteGroup = async groupId => {
    try {
      const res = await fetch(`/api/deleteStudyGroup/${groupId}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to delete group');
      fetchJoinedGroups();
    } catch (err) {
      console.error('Delete Error:', err);
      alert('Failed to delete the study group');
    }
  };

  const handleHideGroup = async groupId => {
    try {
      await fetch('/api/hideStudyGroup', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({username, groupId}),
      });
      fetchJoinedGroups(); // Refresh UI
    } catch (err) {
      console.error('Hide error:', err);
      alert('Failed to hide the group');
    }
  };

  const filterGroups = groups =>
    groups.filter(group => {
      const searchTerm = filter.toLowerCase();
      const matchesText =
        group.subject.toLowerCase().startsWith(searchTerm) ||
        group.buildingCode.toLowerCase().startsWith(searchTerm) ||
        group.title.toLowerCase().startsWith(searchTerm);

      const matchesType = typeFilter ? group.type === typeFilter : true;
      const hasSpots = group.joinedMembers < group.members;
      const matchesDate = selectedDate
        ? new Date(group.date).toDateString() === selectedDate.toDateString()
        : true;

      return (
        matchesText &&
        matchesType &&
        (onlyAvailable ? hasSpots : true) &&
        matchesDate
      );
    });

  const handleOpenRating = group => {
    setRating('');
    setFeedback('');
    setRatingModal({open: true, group});
  };

  const handleCloseRating = () => {
    setRatingModal({open: false, group: null});
  };

  const handleSubmitRating = async () => {
    if (!rating || rating < 1 || rating > 5) {
      alert('Please enter a rating between 1 and 5');
      return;
    }

    try {
      const res = await fetch('/api/submitRating', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          groupId: ratingModal.group.groupId,
          ratedBy: username,
          ownerUsername: ratingModal.group.createdBy,
          ratingValue: parseInt(rating),
          feedback,
        }),
      });

      if (!res.ok) throw new Error('Failed to submit rating');

      // ✅ Update in pastGroups, not modal
      setPastGroups(prev =>
        prev.map(group =>
          group.groupId === ratingModal.group.groupId
            ? {...group, hasRated: true}
            : group,
        ),
      );

      // ✅ Close modal
      handleCloseRating();
    } catch (err) {
      console.error('Error submitting rating:', err);
      alert('Failed to submit rating');
    }
  };

  return (
    <Box mt={0}>
      <Box textAlign="center">
        <Typography variant="h4" color="primary" gutterBottom>
          My Joined Study Groups
        </Typography>
      </Box>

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

      <StudyGroupFilter
        filter={filter}
        setFilter={setFilter}
        typeFilter={typeFilter}
        setTypeFilter={setTypeFilter}
        onlyAvailable={onlyAvailable}
        setOnlyAvailable={setOnlyAvailable}
        selectedDate={selectedDate}
        setSelectedDate={setSelectedDate}
      />

      {/* Upcoming */}
      <Box textAlign="center">
        <Typography variant="h5" mt={4} mb={2} color="primary">
          Upcoming Study Groups
        </Typography>
      </Box>

      <Grid container spacing={3} justifyContent="center">
        {filterGroups(upcomingGroups).length === 0 ? (
          <Typography>No upcoming study groups.</Typography>
        ) : (
          filterGroups(upcomingGroups).map(group => (
            <Grid item xs={12} sm={6} md={4} key={group.groupId}>
              <StyledCard>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    {group.title}
                  </Typography>

                  <Divider sx={{my: 1}} />

                  <Typography
                    variant="body2"
                    color="textSecondary"
                    gutterBottom
                  >
                    Subject: <strong>{group.subject}</strong>
                  </Typography>

                  <Typography variant="body2">
                    <PeopleIcon
                      fontSize="small"
                      sx={{verticalAlign: 'middle', mr: 0.5}}
                    />
                    {group.joinedMembers} / {group.members} members
                  </Typography>

                  <Typography variant="body2">
                    <RoomIcon
                      fontSize="small"
                      sx={{verticalAlign: 'middle', mr: 0.5}}
                    />
                    {group.buildingCode} - Room {group.roomNumber}
                  </Typography>

                  <Typography variant="body2">
                    <EventIcon
                      fontSize="small"
                      sx={{verticalAlign: 'middle', mr: 0.5}}
                    />
                    {formatDate(group.date)}
                  </Typography>

                  <Typography variant="body2">
                    <AccessTimeIcon
                      fontSize="small"
                      sx={{verticalAlign: 'middle', mr: 0.5}}
                    />
                    {formatTime(group.startTime)} - {formatTime(group.endTime)}
                  </Typography>

                  <Typography variant="body2" gutterBottom>
                    <strong>Group Type:</strong> {group.type}
                  </Typography>

                  <Divider sx={{my: 1}} />

                  <Typography variant="body2" gutterBottom>
                    <strong>Created By:</strong> {group.createdBy}
                  </Typography>

                  <Typography variant="body2">
                    <StarIcon
                      fontSize="small"
                      sx={{verticalAlign: 'middle', mr: 0.5}}
                    />
                    <span>Avg Host Rating: </span>
                    {group.creatorAverageRating
                      ? `${group.creatorAverageRating.toFixed(2)} / 5`
                      : 'N/A'}
                  </Typography>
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

      <Box textAlign="center">
        <Typography variant="h5" mt={6} mb={2} color="primary">
          Past Study Groups
        </Typography>
      </Box>
      <Grid container spacing={3} justifyContent="center">
        {filterGroups(pastGroups).length === 0 ? (
          <Typography>No past study groups.</Typography>
        ) : (
          filterGroups(pastGroups).map(group => (
            <Grid item xs={12} sm={6} md={4} key={group.groupId}>
              <StyledCard>
                <CardContent sx={{position: 'relative'}}>
                  <IconButton
                    onClick={() => handleHideGroup(group.groupId)}
                    sx={{
                      position: 'absolute',
                      top: 0,
                      right: 0,
                      color: 'red',
                    }}
                    aria-label="delete"
                  >
                    <CloseIcon />
                  </IconButton>

                  <Typography variant="h6" gutterBottom>
                    {group.title}
                  </Typography>

                  <Divider sx={{my: 1}} />

                  <Typography
                    variant="body2"
                    color="textSecondary"
                    gutterBottom
                  >
                    Subject: <strong>{group.subject}</strong>
                  </Typography>

                  <Typography variant="body2">
                    <PeopleIcon
                      fontSize="small"
                      sx={{verticalAlign: 'middle', mr: 0.5}}
                    />
                    {group.joinedMembers} / {group.members} members
                  </Typography>

                  <Typography variant="body2">
                    <RoomIcon
                      fontSize="small"
                      sx={{verticalAlign: 'middle', mr: 0.5}}
                    />
                    {group.buildingCode} - Room {group.roomNumber}
                  </Typography>

                  <Typography variant="body2">
                    <EventIcon
                      fontSize="small"
                      sx={{verticalAlign: 'middle', mr: 0.5}}
                    />
                    {formatDate(group.date)}
                  </Typography>

                  <Typography variant="body2">
                    <AccessTimeIcon
                      fontSize="small"
                      sx={{verticalAlign: 'middle', mr: 0.5}}
                    />
                    {formatTime(group.startTime)} - {formatTime(group.endTime)}
                  </Typography>

                  <Typography variant="body2" gutterBottom>
                    <strong>Group Type:</strong> {group.type}
                  </Typography>

                  <Divider sx={{my: 1}} />

                  <Typography variant="body2" gutterBottom>
                    <strong>Created By:</strong> {group.createdBy}
                  </Typography>

                  <Typography variant="body2">
                    <StarIcon
                      fontSize="small"
                      sx={{verticalAlign: 'middle', mr: 0.5}}
                    />
                    <span>Avg Host Rating: </span>
                    {group.creatorAverageRating
                      ? `${group.creatorAverageRating.toFixed(2)} / 5`
                      : 'N/A'}
                  </Typography>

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

          {ratingModal.group?.hasRated ? (
            <Typography color="success.main" mt={2}>
              ✅ You have already submitted a rating for this session.
            </Typography>
          ) : (
            <>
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
                color={ratingModal.group?.hasRated ? 'success' : 'primary'}
                fullWidth
                onClick={handleSubmitRating}
                sx={{mt: 2}}
                disabled={ratingModal.group?.hasRated}
              >
                {ratingModal.group?.hasRated ? 'Rated' : 'Rate Session'}
              </StyledButton>
            </>
          )}
        </Box>
      </Modal>
    </Box>
  );
};

export default JoinedStudyGroup;
