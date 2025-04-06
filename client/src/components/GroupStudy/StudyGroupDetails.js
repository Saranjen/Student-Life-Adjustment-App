import React, {useEffect, useState} from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  TextField,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {Add, Delete, Edit} from '@mui/icons-material';
import {styled} from '@mui/material/styles';
import {useParams, useNavigate} from 'react-router-dom';
import {useSelector} from 'react-redux';
import Paper from '@mui/material/Paper';
import EventIcon from '@mui/icons-material/Event';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import RoomIcon from '@mui/icons-material/Room';
import SubjectIcon from '@mui/icons-material/Subject';
import PersonIcon from '@mui/icons-material/Person';
import Divider from '@mui/material/Divider';
import GroupIcon from '@mui/icons-material/Group';

const StyledCard = styled(Card)(({theme}) => ({
  borderRadius: theme.shape.borderRadius,
  boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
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

const StudyGroupDetails = () => {
  const {groupId} = useParams();
  const navigate = useNavigate();
  const [group, setGroup] = useState(null);
  const [members, setMembers] = useState([]);
  const [poll, setPoll] = useState(null);
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState([]);
  const [hasVoted, setHasVoted] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const userData = useSelector(state => state.user.userData);
  const username = userData?.username;
  const isCreator = username && group?.createdBy === username;
  const [showPreviousPolls, setShowPreviousPolls] = useState(true);

  const [previousPolls, setPreviousPolls] = useState([]);

  const fetchDetails = async () => {
    try {
      const res = await fetch(
        `/api/getStudyGroupDetails?groupId=${groupId}&username=${username}`,
      );
      const data = await res.json();
      setGroup(data.group);
      setMembers(data.members);
      setPoll(data.poll);
      setHasVoted(data.hasVoted);
      setPreviousPolls(data.previousPolls || []);
    } catch (err) {
      console.error('Failed to fetch group details:', err);
    }
  };

  useEffect(() => {
    if (username) fetchDetails();
  }, [groupId, username]);

  const handleCreatePoll = async () => {
    try {
      const validOptions = options.filter(o => o.text.trim() !== '');
      const res = await fetch('/api/createPoll', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          groupId,
          question,
          options: validOptions.map(o => o.text),
          createdBy: username,
        }),
      });
      const data = await res.json();
      if (data.success) {
        fetchDetails();
        setQuestion('');
        setOptions([]);
      }
    } catch (err) {
      console.error('Poll creation failed:', err);
    }
  };

  const handleVote = async optionId => {
    try {
      const res = await fetch('/api/revote', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({optionId, username}),
      });
      if (res.ok) {
        fetchDetails();
      } else {
        const err = await res.json();
        alert(err.error);
      }
    } catch (err) {
      console.error('Voting failed:', err);
    }
  };

  const handleClosePoll = async () => {
    try {
      const res = await fetch('/api/closePoll', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({pollId: poll.pollId}),
      });
      if (res.ok) {
        setQuestion('');
        setOptions([]);
        fetchDetails();
      }
    } catch (err) {
      console.error('Failed to close poll:', err);
    }
  };

  const handleDeletePoll = async pollId => {
    if (!window.confirm('Are you sure you want to delete this poll?')) return;

    try {
      const res = await fetch(`/api/deletePoll/${pollId}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        fetchDetails(); // refresh the data
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to delete poll.');
      }
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  const openEditDialog = () => {
    setQuestion(poll.question);
    setOptions(poll.options.map(o => ({optionId: o.optionId, text: o.text})));
    setEditDialogOpen(true);
  };

  const handleEditPoll = async () => {
    try {
      const validOptions = options.filter(o => o.text.trim() !== '');
      const res = await fetch('/api/updatePoll', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          pollId: poll.pollId,
          question,
          options: validOptions,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setEditDialogOpen(false);
        fetchDetails();
      }
    } catch (err) {
      console.error('Failed to edit poll:', err);
    }
  };

  const validOptionCount = options.filter(opt => opt.text.trim() !== '').length;

  if (!group) return <Typography>Loading...</Typography>;

  return (
    <Box p={4}>
      <StyledButton variant="outlined" onClick={() => navigate(-1)}>
        Back
      </StyledButton>

      <Typography variant="h4" color="primary" gutterBottom mt={2}>
        {group.title}
      </Typography>

      <Paper elevation={3} sx={{p: 3, mb: 4}}>
        <Typography variant="h5" gutterBottom color="primary">
          Study Group Information
        </Typography>
        <Divider sx={{mb: 2}} />

        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <Typography>
              <SubjectIcon
                fontSize="small"
                sx={{mr: 1, verticalAlign: 'middle'}}
              />
              <strong>Subject:</strong> {group.subject}
            </Typography>
            <Typography>
              <EventIcon
                fontSize="small"
                sx={{mr: 1, verticalAlign: 'middle'}}
              />
              <strong>Date:</strong> {formatDate(group.date)}
            </Typography>
            <Typography>
              <AccessTimeIcon
                fontSize="small"
                sx={{mr: 1, verticalAlign: 'middle'}}
              />
              <strong>Time:</strong> {formatTime(group.startTime)} -{' '}
              {formatTime(group.endTime)}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography>
              <RoomIcon
                fontSize="small"
                sx={{mr: 1, verticalAlign: 'middle'}}
              />
              <strong>Location:</strong> {group.buildingCode} {group.roomNumber}
            </Typography>
            <Typography>
              <GroupIcon
                fontSize="small"
                sx={{mr: 1, verticalAlign: 'middle'}}
              />
              <strong>Group Type:</strong> {group.type}
            </Typography>
            <Typography>
              <PersonIcon
                fontSize="small"
                sx={{mr: 1, verticalAlign: 'middle'}}
              />
              <strong>Created By:</strong> {group.createdBy}
            </Typography>
          </Grid>
        </Grid>
      </Paper>

      <Typography variant="h5" mb={2}>
        Participants
      </Typography>

      <Grid container spacing={2}>
        {members.map((member, index) => (
          <Grid item xs={12} sm={6} md={4} key={index}>
            <Paper elevation={2} sx={{p: 2}}>
              <Typography fontWeight="bold">{member.Name}</Typography>
              <Typography color="textSecondary">{member.Email}</Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {poll && (
        <Box mt={5}>
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            mb={2}
          >
            <Typography variant="h5">Poll: {poll.question}</Typography>
            {isCreator && poll.status === 'active' && (
              <Box display="flex" gap={1}>
                <Button
                  variant="outlined"
                  startIcon={<Edit />}
                  onClick={openEditDialog}
                >
                  Edit
                </Button>
                <Button
                  variant="outlined"
                  color="error"
                  onClick={handleClosePoll}
                >
                  Close Poll
                </Button>
              </Box>
            )}

            {isCreator && poll?.status === 'closed' && (
              <Box mt={4}>
                <Button
                  variant="contained"
                  color="primary"
                  onClick={() => {
                    setQuestion('');
                    setOptions([]); // clear options explicitly
                    setPoll(null);
                  }}
                >
                  Create New Poll
                </Button>
              </Box>
            )}
          </Box>

          <Box display="flex" flexDirection="column" gap={2}>
            {poll.options.map(opt => {
              const totalVotes = poll.options.reduce(
                (sum, o) => sum + o.votes,
                0,
              );
              const percentage =
                totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0;
              return (
                <Card key={opt.optionId}>
                  <CardContent>
                    <Box
                      display="flex"
                      justifyContent="space-between"
                      alignItems="center"
                    >
                      <Typography variant="subtitle1">{opt.text}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {opt.votes} vote{opt.votes !== 1 ? 's' : ''} (
                        {percentage}%)
                      </Typography>
                    </Box>
                    <Box
                      mt={1}
                      height={10}
                      bgcolor="#e0e0e0"
                      borderRadius={5}
                      overflow="hidden"
                    >
                      <Box
                        width={`${percentage}%`}
                        height="100%"
                        bgcolor="#1976d2"
                      />
                    </Box>
                    {poll.status === 'active' ? (
                      opt.votedByUser ? (
                        <Typography
                          variant="body2"
                          sx={{mt: 1, color: 'green', fontWeight: 'bold'}}
                        >
                          ✅ You voted for this
                        </Typography>
                      ) : (
                        <Button
                          variant="contained"
                          size="small"
                          onClick={() => handleVote(opt.optionId)}
                          sx={{mt: 1}}
                        >
                          Vote
                        </Button>
                      )
                    ) : null}
                  </CardContent>
                </Card>
              );
            })}
          </Box>

          {poll.status === 'closed' && (
            <Typography variant="body2" mt={2} color="error" fontWeight="bold">
              This poll is closed. Voting is disabled.
            </Typography>
          )}
        </Box>
      )}

      {isCreator && !poll && (
        <Box mt={5}>
          <Typography variant="h5" mb={2}>
            Create a Poll
          </Typography>
          <TextField
            label="Poll Question"
            value={question}
            onChange={e => setQuestion(e.target.value)}
            fullWidth
            margin="normal"
          />
          {options.map((opt, idx) => (
            <Box key={idx} display="flex" alignItems="center" gap={2} mb={1}>
              <TextField
                label={`Option ${idx + 1}`}
                value={opt.text}
                onChange={e => {
                  const updated = [...options];
                  updated[idx].text = e.target.value;
                  setOptions(updated);
                }}
                fullWidth
              />
              {options.length > 2 && (
                <IconButton
                  onClick={() =>
                    setOptions(options.filter((_, i) => i !== idx))
                  }
                  color="error"
                >
                  <Delete />
                </IconButton>
              )}
            </Box>
          ))}
          <Box display="flex" gap={2} mt={2}>
            <Button
              variant="outlined"
              startIcon={<Add />}
              onClick={() => setOptions([...options, {text: ''}])}
              disabled={options.length >= 10}
            >
              Add Option
            </Button>
            <Button
              variant="contained"
              color="primary"
              onClick={handleCreatePoll}
              disabled={!question || validOptionCount < 2}
            >
              Create Poll
            </Button>
          </Box>
        </Box>
      )}

      {previousPolls.length > 0 && (
        <Box mt={6}>
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            mb={2}
          >
            <Typography variant="h5">Previous Polls</Typography>
            <Button
              variant="outlined"
              onClick={() => setShowPreviousPolls(prev => !prev)}
            >
              {showPreviousPolls ? 'Hide' : 'Show'}
            </Button>
          </Box>

          {showPreviousPolls &&
            [...previousPolls]
              .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
              .map(prev => (
                <Box key={prev.pollId} mb={3}>
                  <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                  >
                    <Typography variant="h6">{prev.question}</Typography>
                    {isCreator && (
                      <Button
                        variant="contained"
                        color="error"
                        onClick={() => handleDeletePoll(prev.pollId)}
                        sx={{color: 'white'}}
                      >
                        Delete
                      </Button>
                    )}
                  </Box>
                  {prev.options.map(opt => {
                    const total = prev.options.reduce(
                      (sum, o) => sum + o.votes,
                      0,
                    );
                    const percent =
                      total > 0 ? Math.round((opt.votes / total) * 100) : 0;
                    return (
                      <Card key={opt.optionId} sx={{mt: 1}}>
                        <CardContent>
                          <Typography>
                            {opt.text} — {opt.votes} vote
                            {opt.votes !== 1 ? 's' : ''} ({percent}%)
                          </Typography>
                          <Box
                            mt={1}
                            height={10}
                            bgcolor="#e0e0e0"
                            borderRadius={5}
                          >
                            <Box
                              height="100%"
                              width={`${percent}%`}
                              bgcolor="#1976d2"
                            />
                          </Box>
                        </CardContent>
                      </Card>
                    );
                  })}
                </Box>
              ))}
        </Box>
      )}

      <Dialog
        open={editDialogOpen}
        onClose={() => setEditDialogOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Edit Poll</DialogTitle>
        <DialogContent>
          <TextField
            label="Poll Question"
            value={question}
            onChange={e => setQuestion(e.target.value)}
            fullWidth
            margin="normal"
          />
          {options.map((opt, idx) => (
            <Box key={idx} display="flex" alignItems="center" gap={2} mb={1}>
              <TextField
                label={`Option ${idx + 1}`}
                value={opt.text}
                onChange={e => {
                  const updated = [...options];
                  updated[idx].text = e.target.value;
                  setOptions(updated);
                }}
                fullWidth
              />
            </Box>
          ))}
          <Button
            variant="outlined"
            startIcon={<Add />}
            onClick={() => setOptions([...options, {text: ''}])}
            disabled={options.length >= 10}
            sx={{mt: 1}}
          >
            Add Option
          </Button>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleEditPoll}
            variant="contained"
            disabled={!question || validOptionCount < 2}
          >
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default StudyGroupDetails;
