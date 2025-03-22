import React, {useState, useEffect} from 'react';
import {
  Typography,
  Button,
  Card,
  CardContent,
  CardActions,
  Grid,
  Modal,
  Box,
  TextField,
  MenuItem,
  FormControlLabel,
  Checkbox,
} from '@mui/material';
import {styled} from '@mui/material/styles';
import {useSelector} from 'react-redux';
import {useNavigate} from 'react-router-dom';

const StyledCard = styled(Card)(({theme}) => ({
  borderRadius: theme.shape.borderRadius,
  boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
  transition: 'transform 0.3s ease-in-out',
  '&:hover': {
    transform: 'scale(1.03)',
  },
}));

const StyledButton = styled(Button)(({theme}) => ({
  fontWeight: 'bold',
  boxShadow: '0 2px 5px rgba(0,0,0,0.2)',
  '&:hover': {
    backgroundColor: theme.palette.primary.dark,
  },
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

// Helper functions for formatting
const formatDate = dateStr => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

const formatTime = timeStr => {
  const [hours, minutes] = timeStr.split(':');
  const date = new Date();
  date.setHours(hours);
  date.setMinutes(minutes);
  return date.toLocaleTimeString('en-US', {hour: 'numeric', minute: '2-digit'});
};

const CreateStudyGroupForm = ({open, handleClose, fetchGroups}) => {
  const userData = useSelector(state => state.user.userData);
  const createdBy = userData?.username || 'Anonymous';

  const [group, setGroup] = useState({
    title: '',
    subject: '',
    members: 1,
    type: 'Quiet',
    recurring: false,
    buildingCode: '',
    roomNumber: '',
    date: '',
    startTime: '',
    endTime: '',
  });

  const handleChange = e => {
    const {name, value, checked, type} = e.target;
    setGroup(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async e => {
    e.preventDefault();

    try {
      const response = await fetch('/api/createStudyGroup', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({...group, createdBy}),
      });

      if (!response.ok) throw new Error('Failed to create study group');

      fetchGroups(); // Refetch updated groups
      setGroup({
        title: '',
        subject: '',
        members: 1,
        type: 'Quiet',
        recurring: false,
        buildingCode: '',
        roomNumber: '',
        date: '',
        startTime: '',
        endTime: '',
      });
      handleClose();
    } catch (error) {
      console.error('Error creating study group:', error);
      alert('Failed to create study group');
    }
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <Modal open={open} onClose={handleClose}>
      <Box sx={modalStyle}>
        <Typography variant="h5" gutterBottom align="center">
          Create New Study Group
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={6}>
            <TextField
              label="Group Title"
              name="title"
              value={group.title}
              onChange={handleChange}
              fullWidth
              required
            />
          </Grid>
          <Grid item xs={6}>
            <TextField
              label="Subject"
              name="subject"
              value={group.subject}
              onChange={handleChange}
              fullWidth
              required
            />
          </Grid>
          <Grid item xs={6}>
            <TextField
              label="Building Code"
              name="buildingCode"
              value={group.buildingCode}
              onChange={handleChange}
              fullWidth
              required
            />
          </Grid>
          <Grid item xs={6}>
            <TextField
              label="Room Number"
              name="roomNumber"
              value={group.roomNumber}
              onChange={handleChange}
              fullWidth
              required
            />
          </Grid>
          <Grid item xs={6}>
            <TextField
              label="Date"
              type="date"
              name="date"
              value={group.date}
              onChange={handleChange}
              InputLabelProps={{shrink: true}}
              fullWidth
              required
              inputProps={{min: today}}
            />
          </Grid>
          <Grid item xs={3}>
            <TextField
              label="Start Time"
              type="time"
              name="startTime"
              value={group.startTime}
              onChange={handleChange}
              InputLabelProps={{shrink: true}}
              fullWidth
              required
            />
          </Grid>
          <Grid item xs={3}>
            <TextField
              label="End Time"
              type="time"
              name="endTime"
              value={group.endTime}
              onChange={handleChange}
              InputLabelProps={{shrink: true}}
              fullWidth
              required
            />
          </Grid>
          <Grid item xs={6}>
            <TextField
              label="Members"
              type="number"
              name="members"
              value={group.members}
              onChange={handleChange}
              fullWidth
              inputProps={{min: 1}}
            />
          </Grid>
          <Grid item xs={6}>
            <TextField
              select
              label="Type"
              name="type"
              value={group.type}
              onChange={handleChange}
              fullWidth
              required
            >
              <MenuItem value="Quiet">Quiet</MenuItem>
              <MenuItem value="Discussion-Based">Discussion-Based</MenuItem>
            </TextField>
          </Grid>
          <Grid item xs={12}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={group.recurring}
                  onChange={handleChange}
                  name="recurring"
                />
              }
              label="Recurring Session"
            />
          </Grid>
          <Grid item xs={12}>
            <StyledButton
              variant="contained"
              color="primary"
              fullWidth
              onClick={handleSubmit}
            >
              Add Group
            </StyledButton>
          </Grid>
        </Grid>
      </Box>
    </Modal>
  );
};

const GroupStudy = () => {
  const [studyGroups, setStudyGroups] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [filter, setFilter] = useState('');
  const navigate = useNavigate();

  // Fetch Study Groups from backend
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
      <Typography variant="h4" gutterBottom align="center" color="primary">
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
                <Typography variant="h6" gutterBottom>
                  {group.title}
                </Typography>
                <Typography variant="subtitle1" color="textSecondary">
                  {group.subject}
                </Typography>
                <Typography variant="body2">
                  Members: {group.members}
                </Typography>
                <Typography variant="body2">Type: {group.type}</Typography>
                <Typography variant="body2">
                  Room: {group.buildingCode} {group.roomNumber}
                </Typography>
                <Typography variant="body2">
                  Date: {formatDate(group.date)}
                </Typography>
                <Typography variant="body2">
                  Time: {formatTime(group.startTime)} -{' '}
                  {formatTime(group.endTime)}
                </Typography>
                <Typography variant="body2">
                  Created By: {group.createdBy}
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

      <CreateStudyGroupForm
        open={modalOpen}
        handleClose={() => setModalOpen(false)}
        fetchGroups={fetchGroups}
      />
    </div>
  );
};

export default GroupStudy;
