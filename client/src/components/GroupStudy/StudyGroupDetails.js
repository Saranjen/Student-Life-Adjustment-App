import React, {useEffect, useState} from 'react';
import {useParams, useNavigate} from 'react-router-dom';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  TextField,
} from '@mui/material';
import {styled} from '@mui/material/styles';
import {useSelector} from 'react-redux';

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
  const [options, setOptions] = useState(['', '']);
  const [hasVoted, setHasVoted] = useState(false);
  const userData = useSelector(state => state.user.userData);
  const username = userData?.username;
  const isCreator = username && group?.createdBy === username;

  const fetchDetails = async () => {
    try {
      const res = await fetch(
        `/api/getStudyGroupDetails?groupId=${groupId}&username=${username}`,
      );
      const data = await res.json();
      setGroup(data.group);
      setMembers(data.members);
      if (data.poll) {
        setPoll(data.poll);
      }
      setHasVoted(data.hasVoted);
    } catch (err) {
      console.error('Failed to fetch group details:', err);
    }
  };

  useEffect(() => {
    if (username) fetchDetails();
  }, [groupId, username]);

  const handleCreatePoll = async () => {
    try {
      const res = await fetch('/api/createPoll', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({groupId, question, options, createdBy: username}),
      });
      const data = await res.json();
      if (data.success) {
        fetchDetails();
        setQuestion('');
        setOptions(['', '']);
      }
    } catch (err) {
      console.error('Poll creation failed:', err);
    }
  };

  const handleVote = async optionId => {
    try {
      const res = await fetch('/api/vote', {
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

  if (!group) return <Typography>Loading...</Typography>;

  return (
    <Box p={4}>
      <StyledButton variant="outlined" onClick={() => navigate(-1)}>
        Back
      </StyledButton>

      <Typography variant="h4" color="primary" gutterBottom mt={2}>
        {group.title}
      </Typography>

      <StyledCard>
        <CardContent>
          <Typography>
            <strong>Subject:</strong> {group.subject}
          </Typography>
          <Typography>
            <strong>Date:</strong> {formatDate(group.date)}
          </Typography>
          <Typography>
            <strong>Time:</strong> {formatTime(group.startTime)} -{' '}
            {formatTime(group.endTime)}
          </Typography>
          <Typography>
            <strong>Room:</strong> {group.buildingCode} {group.roomNumber}
          </Typography>
          <Typography>
            <strong>Type:</strong> {group.type}
          </Typography>
          <Typography>
            <strong>Created By:</strong> {group.createdBy}
          </Typography>
        </CardContent>
      </StyledCard>

      <Typography variant="h5" mt={4} mb={2}>
        Participants
      </Typography>
      <Grid container spacing={2}>
        {members.map((member, index) => (
          <Grid item xs={12} sm={6} md={4} key={index}>
            <Card>
              <CardContent>
                <Typography>
                  <strong>Name:</strong> {member.Name}
                </Typography>
                <Typography>
                  <strong>Email:</strong> {member.Email}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {poll ? (
        <Box mt={5}>
          <Typography variant="h5" mb={2}>
            Poll: {poll.question}
          </Typography>
          <Box display="flex" flexDirection="column" gap={2}>
            {poll.options.map((opt, idx) => {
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

                    {/* Vote Bar */}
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

                    {/* Action */}
                    {!hasVoted ? (
                      <Button
                        variant="contained"
                        onClick={() => handleVote(opt.optionId)}
                        fullWidth
                        sx={{mt: 1}}
                      >
                        Vote
                      </Button>
                    ) : opt.votedByUser ? (
                      <Typography
                        variant="body2"
                        sx={{mt: 1, color: 'green', fontWeight: 'bold'}}
                      >
                        ✅ You voted for this
                      </Typography>
                    ) : null}
                  </CardContent>
                </Card>
              );
            })}
          </Box>
        </Box>
      ) : (
        isCreator && (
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
              <TextField
                key={idx}
                label={`Option ${idx + 1}`}
                value={opt}
                onChange={e => {
                  const updated = [...options];
                  updated[idx] = e.target.value;
                  setOptions(updated);
                }}
                fullWidth
                margin="normal"
              />
            ))}
            <Button
              variant="contained"
              color="primary"
              onClick={handleCreatePoll}
              disabled={!question || options.some(opt => opt.trim() === '')}
            >
              Create Poll
            </Button>
          </Box>
        )
      )}
    </Box>
  );
};

export default StudyGroupDetails;
