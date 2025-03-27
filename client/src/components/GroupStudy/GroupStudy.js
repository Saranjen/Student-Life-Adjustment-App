import React, {useState, useEffect} from 'react';
import {
  Typography,
  TextField,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
} from '@mui/material';
import {styled} from '@mui/material/styles';
import CreateStudyGroupForm from './CreateStudyGroupForm';
import {useNavigate} from 'react-router-dom';
import {useSelector} from 'react-redux';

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

const RedBox = styled('div')({
  fontWeight: 'bold',
  color: 'red',
  border: '1px solid red',
  borderRadius: '8px',
  padding: '8px',
  textAlign: 'center',
  width: '100%',
});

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
  const userData = useSelector(state => state.user.userData);
  const username = userData?.username || 'Anonymous';
  const [typeFilter, setTypeFilter] = useState('');
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  const fetchGroups = async () => {
    try {
      const response = await fetch(
        `/api/getStudyGroupsWithMemberCounts?username=${username}`,
      );
      const data = await response.json();
      console.log(data); // Check if alreadyJoined is coming properly
      setStudyGroups(data);
    } catch (err) {
      console.error('Failed to fetch study groups:', err);
    }
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  const handleJoinGroup = async groupId => {
    try {
      const res = await fetch('/api/addGroupMember', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({groupId, username}),
      });
      if (!res.ok) throw new Error('Failed to join the group');

      // Optimistically update state (optional)
      setStudyGroups(prevGroups =>
        prevGroups.map(group =>
          group.groupId === groupId
            ? {
                ...group,
                joinedMembers: group.joinedMembers + 1,
                alreadyJoined: 1,
              }
            : group,
        ),
      );

      // Optionally still fetch for safety
      // fetchGroups();
    } catch (err) {
      console.error('Join Error:', err);
      alert('Failed to join the study group');
    }
  };

  const filteredGroups = studyGroups.filter(group => {
    const searchTerm = filter.toLowerCase();

    const matchesText =
      group.subject.toLowerCase().startsWith(searchTerm) ||
      group.buildingCode.toLowerCase().startsWith(searchTerm) ||
      group.title.toLowerCase().startsWith(searchTerm);

    const matchesType = typeFilter ? group.type === typeFilter : true;

    const hasSpots = group.joinedMembers < group.members;

    return matchesText && matchesType && (onlyAvailable ? hasSpots : true);
  });

  return (
    <div>
      <Typography variant="h4" align="center" color="primary" gutterBottom>
        Create or Join a Study Session
      </Typography>
      <Grid container spacing={2} paddingX={2} marginBottom={2}>
        <Grid item xs={12} md={8}>
          <TextField
            label="Filter by Subject, Building, or Title"
            variant="outlined"
            value={filter}
            onChange={e => setFilter(e.target.value)}
            fullWidth
          />
        </Grid>

        <Grid item xs={6} md={2}>
          <FormControl fullWidth>
            <InputLabel>Group Type</InputLabel>
            <Select
              value={typeFilter}
              label="Group Type"
              onChange={e => setTypeFilter(e.target.value)}
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="Discussion-Based">Discussion-based</MenuItem>
              <MenuItem value="Quiet">Quiet</MenuItem>
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={6} md={2}>
          <Button
            variant={onlyAvailable ? 'contained' : 'outlined'}
            color="secondary"
            onClick={() => setOnlyAvailable(prev => !prev)}
            fullWidth
            sx={{height: '100%'}}
          >
            {onlyAvailable ? 'Show All Groups' : 'Show Only Available'}
          </Button>
        </Grid>
      </Grid>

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

        {filteredGroups.map(group => {
          const isCreator = group.createdBy === username;
          const isFull = group.joinedMembers >= group.members;
          const hasJoined = group.alreadyJoined;

          return (
            <Grid item xs={12} sm={6} md={4} key={group.groupId}>
              <StyledCard>
                <CardContent>
                  <Typography variant="h6">{group.title}</Typography>
                  <Typography variant="subtitle1" color="textSecondary">
                    {group.subject}
                  </Typography>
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
                <CardActions>
                  {isCreator ? (
                    <StyledButton size="small" color="primary" disabled>
                      Your Group
                    </StyledButton>
                  ) : isFull ? (
                    <RedBox>Max Capacity</RedBox>
                  ) : hasJoined ? (
                    <StyledButton size="small" color="primary" disabled>
                      Joined
                    </StyledButton>
                  ) : (
                    <StyledButton
                      size="small"
                      color="primary"
                      onClick={() => handleJoinGroup(group.groupId)}
                    >
                      Join Group
                    </StyledButton>
                  )}
                </CardActions>
              </StyledCard>
            </Grid>
          );
        })}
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
