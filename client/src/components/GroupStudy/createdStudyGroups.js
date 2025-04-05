import React, {useState, useEffect} from 'react';
import {
  Typography,
  TextField,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Modal,
  Box,
} from '@mui/material';
import {styled} from '@mui/material/styles';
import {useSelector} from 'react-redux';
import {useNavigate} from 'react-router-dom';
import StudyGroupFilter from './StudyGroupFilter';
import {Add, Delete, Edit} from '@mui/icons-material';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import PeopleIcon from '@mui/icons-material/People';
import RoomIcon from '@mui/icons-material/Room';
import EventIcon from '@mui/icons-material/Event';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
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
  '&:hover': {backgroundColor: theme.palette.primary.dark},
}));

const modalStyle = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 600,
  bgcolor: 'background.paper',
  boxShadow: 24,
  p: 4,
  borderRadius: 2,
};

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

const CreatedStudyGroups = () => {
  const userData = useSelector(state => state.user.userData);
  const username = userData?.username || 'Anonymous';

  const [upcomingGroups, setUpcomingGroups] = useState([]);
  const [pastGroups, setPastGroups] = useState([]);
  const [filter, setFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const navigate = useNavigate();
  const [ratingsModal, setRatingsModal] = useState({
    open: false,
    groupId: null,
  });
  const [ratings, setRatings] = useState([]);

  const fetchCreatedGroups = async () => {
    try {
      const [upcomingRes, pastRes] = await Promise.all([
        fetch(
          `/api/getUserCreatedGroupsWithMemberCounts?username=${username}&filter=upcoming`,
        ),
        fetch(
          `/api/getUserCreatedGroupsWithMemberCounts?username=${username}&filter=past`,
        ),
      ]);

      const upcomingData = await upcomingRes.json();
      const pastData = await pastRes.json();

      setUpcomingGroups(upcomingData);
      setPastGroups(pastData);
    } catch (error) {
      console.error('Failed to fetch created study groups:', error);
    }
  };

  const fetchRatings = async groupId => {
    try {
      const res = await fetch(`/api/getRatingsForGroup/${groupId}`);
      const data = await res.json();
      console.log('Ratings fetched:', data); // ✅ Debug
      setRatings(Array.isArray(data) ? data : []);
      setRatingsModal({open: true, groupId});
    } catch (err) {
      console.error('Error fetching ratings:', err);
      alert('Failed to fetch ratings');
    }
  };

  useEffect(() => {
    if (username) fetchCreatedGroups();
  }, [username]);

  const handleEditChange = e => {
    const {name, value} = e.target;
    setSelectedGroup(prev => ({...prev, [name]: value}));
  };

  const handleUpdateGroup = async () => {
    try {
      const response = await fetch('/api/updateStudyGroup', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(selectedGroup),
      });

      if (!response.ok) throw new Error('Failed to update study group');
      setEditModalOpen(false);
      fetchCreatedGroups(); // Refresh the list
    } catch (error) {
      console.error('Error updating group:', error);
      alert('Failed to update study group');
    }
  };

  const handleDeleteGroup = async groupId => {
    try {
      const res = await fetch(`/api/deleteStudyGroup/${groupId}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to delete group');
      fetchCreatedGroups(); // Refresh the list
    } catch (err) {
      console.error('Delete Error:', err);
      alert('Failed to delete study group');
    }
  };

  const applyFilters = groups => {
    return groups.filter(group => {
      const matchesText =
        group.subject.toLowerCase().startsWith(filter.toLowerCase()) ||
        group.buildingCode.toLowerCase().startsWith(filter.toLowerCase()) ||
        group.title.toLowerCase().startsWith(filter.toLowerCase());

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
  };

  return (
    <div>
      <Typography variant="h4" align="center" color="primary" gutterBottom>
        My Created Study Groups
      </Typography>

      {/* Navigation */}
      <Grid container spacing={3} paddingX={2} mb={2}>
        <Grid item xs={12} md={4}>
          <StyledButton
            variant="contained"
            color="primary"
            fullWidth
            onClick={() => navigate('/group-study')}
          >
            Group Study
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
          <StyledButton variant="outlined" color="primary" fullWidth disabled>
            My Created Study Groups
          </StyledButton>
        </Grid>
      </Grid>

      {/* Filter */}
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

      <Box textAlign="center">
        <Typography variant="h5" color="primary" mt={4} mb={2}>
          Upcoming Study Groups
        </Typography>
      </Box>
      <Grid container spacing={3} paddingX={2}>
        {applyFilters(upcomingGroups).length === 0 ? (
          <Typography variant="h6" align="center" width="100%" mt={2}>
            No upcoming study groups.
          </Typography>
        ) : (
          applyFilters(upcomingGroups).map(group => (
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
                </CardContent>
                <CardActions>
                  <StyledButton
                    size="small"
                    color="primary"
                    onClick={() => {
                      setSelectedGroup({
                        ...group,
                        date: new Date(group.date).toISOString().split('T')[0],
                      });
                      setEditModalOpen(true);
                    }}
                  >
                    Manage Group
                  </StyledButton>
                </CardActions>
              </StyledCard>
            </Grid>
          ))
        )}
      </Grid>

      {/* Past Created Groups */}
      <Box textAlign="center">
        <Typography variant="h5" color="primary" mt={5} mb={2}>
          Past Study Groups
        </Typography>
      </Box>
      <Grid container spacing={3} paddingX={2}>
        {applyFilters(pastGroups).length === 0 ? (
          <Typography variant="h6" align="center" width="100%" mt={2}>
            No past study groups.
          </Typography>
        ) : (
          applyFilters(pastGroups).map(group => (
            <Grid item xs={12} sm={6} md={4} key={group.groupId}>
              <StyledCard>
                <CardContent sx={{position: 'relative'}}>
                  <IconButton
                    onClick={() => handleDeleteGroup(group.groupId)}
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

                  <StyledButton
                    variant="outlined"
                    color="primary"
                    fullWidth
                    onClick={() => fetchRatings(group.groupId)}
                    sx={{mt: 1}}
                  >
                    View Ratings
                  </StyledButton>
                </CardContent>
              </StyledCard>
            </Grid>
          ))
        )}
      </Grid>

      {/* Edit Modal */}
      <Modal open={editModalOpen} onClose={() => setEditModalOpen(false)}>
        <Box sx={modalStyle}>
          <Typography variant="h5" gutterBottom>
            Edit Study Group
          </Typography>
          {selectedGroup && (
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField
                  label="Group Title"
                  name="title"
                  value={selectedGroup.title}
                  onChange={handleEditChange}
                  fullWidth
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  label="Subject"
                  name="subject"
                  value={selectedGroup.subject}
                  onChange={handleEditChange}
                  fullWidth
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  label="Building Code"
                  name="buildingCode"
                  value={selectedGroup.buildingCode}
                  onChange={handleEditChange}
                  fullWidth
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  label="Room Number"
                  name="roomNumber"
                  value={selectedGroup.roomNumber}
                  onChange={handleEditChange}
                  fullWidth
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  label="Date"
                  type="date"
                  name="date"
                  value={selectedGroup.date}
                  onChange={handleEditChange}
                  InputLabelProps={{shrink: true}}
                  fullWidth
                />
              </Grid>
              <Grid item xs={3}>
                <TextField
                  label="Start Time"
                  type="time"
                  name="startTime"
                  value={selectedGroup.startTime}
                  onChange={handleEditChange}
                  fullWidth
                />
              </Grid>
              <Grid item xs={3}>
                <TextField
                  label="End Time"
                  type="time"
                  name="endTime"
                  value={selectedGroup.endTime}
                  onChange={handleEditChange}
                  fullWidth
                />
              </Grid>
              <Grid item xs={6}>
                <StyledButton onClick={handleUpdateGroup} fullWidth>
                  Update Group
                </StyledButton>
              </Grid>
              <Grid item xs={6}>
                <StyledButton
                  onClick={async () => {
                    try {
                      const res = await fetch(
                        `/api/deleteStudyGroup/${selectedGroup.groupId}`,
                        {method: 'DELETE'},
                      );
                      if (!res.ok) throw new Error('Failed to delete group');
                      setEditModalOpen(false);
                      fetchCreatedGroups();
                    } catch (err) {
                      console.error('Delete Error:', err);
                      alert('Failed to delete study group');
                    }
                  }}
                  style={{backgroundColor: 'red', color: 'white'}}
                  fullWidth
                >
                  Delete Group
                </StyledButton>
              </Grid>
            </Grid>
          )}
        </Box>
      </Modal>

      <Modal
        open={ratingsModal.open}
        onClose={() => setRatingsModal({open: false, groupId: null})}
      >
        <Box sx={{...modalStyle, width: 500}}>
          <Typography variant="h6" gutterBottom>
            Ratings for "
            {pastGroups.find(g => g.groupId === ratingsModal.groupId)?.title ||
              'This Group'}
            "
            {ratings.length > 0 &&
              ` (Avg ⭐ ${(
                ratings.reduce((sum, r) => sum + r.ratingValue, 0) /
                ratings.length
              ).toFixed(1)} / 5)`}
          </Typography>

          {!Array.isArray(ratings) || ratings.length === 0 ? (
            <Typography>No ratings submitted yet.</Typography>
          ) : (
            ratings.map((rating, index) => (
              <Box
                key={index}
                sx={{mb: 2, p: 2, border: '1px solid #ccc', borderRadius: 1}}
              >
                <Typography>⭐ {rating.ratingValue} / 5</Typography>
                <Typography color="textSecondary">
                  By: {rating.ratedBy}
                </Typography>
                <Typography variant="body2" color="textSecondary" sx={{mb: 1}}>
                  {rating.ratedAt
                    ? new Intl.DateTimeFormat('en-US', {
                        timeZone: 'America/New_York',
                        weekday: 'short',
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: 'numeric',
                        minute: '2-digit',
                        hour12: true,
                      }).format(new Date(rating.ratedAt.replace(' ', 'T'))) +
                      ' ET'
                    : 'Unknown date'}
                </Typography>

                <Typography mt={1}>
                  {rating.feedback || 'No feedback left.'}
                </Typography>
              </Box>
            ))
          )}
        </Box>
      </Modal>
    </div>
  );
};

export default CreatedStudyGroups;
