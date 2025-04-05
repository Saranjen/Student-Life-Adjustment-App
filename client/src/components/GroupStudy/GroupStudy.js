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
import {DatePicker} from '@mui/x-date-pickers/DatePicker';
import {LocalizationProvider} from '@mui/x-date-pickers/LocalizationProvider';
import {AdapterDateFns} from '@mui/x-date-pickers/AdapterDateFns';
import StudyGroupFilter from './StudyGroupFilter';
import {Divider} from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import EventIcon from '@mui/icons-material/Event';
import RoomIcon from '@mui/icons-material/Room';
import StarIcon from '@mui/icons-material/Star';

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
  const [selectedDate, setSelectedDate] = useState(null);

  const fetchGroups = async () => {
    try {
      const response = await fetch(
        `/api/getStudyGroupsWithMemberCounts?username=${username}`,
      );
      const data = await response.json();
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

  return (
    <div>
      <Typography variant="h4" align="center" color="primary" gutterBottom>
        Create or Join a Study Session
      </Typography>

      <Grid container spacing={3} paddingX={2} mb={2}>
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

      <Grid container spacing={3} paddingX={2}>
        {filteredGroups.map(group => {
          const isCreator = group.createdBy === username;
          const isFull = group.joinedMembers >= group.members;
          const hasJoined = group.alreadyJoined;

          return (
            <Grid item xs={12} sm={6} md={4} key={group.groupId}>
              <StyledCard>
                <CardContent data-testid="study-group-card">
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
