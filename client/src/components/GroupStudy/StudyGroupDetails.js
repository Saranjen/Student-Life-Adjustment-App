import React, {useEffect, useState} from 'react';
import {useParams, useNavigate} from 'react-router-dom';
import {Box, Typography, Card, CardContent, Grid, Button} from '@mui/material';
import {styled} from '@mui/material/styles';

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

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const res = await fetch(`/api/getStudyGroupDetails?groupId=${groupId}`);
        const data = await res.json();
        setGroup(data.group);
        setMembers(data.members);
      } catch (err) {
        console.error('Failed to fetch group details:', err);
      }
    };

    fetchDetails();
  }, [groupId]);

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
    </Box>
  );
};

export default StudyGroupDetails;
