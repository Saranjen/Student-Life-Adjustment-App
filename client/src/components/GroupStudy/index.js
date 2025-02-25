import React, {useState} from 'react';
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

const StyledCard = styled(Card)(({theme}) => ({
  borderRadius: theme.shape.borderRadius,
  boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
  transition: 'transform 0.3s ease-in-out',
  '&:hover': {
    transform: 'scale(1.05)',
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
  width: 400,
  bgcolor: 'background.paper',
  boxShadow: 24,
  p: 4,
};

const CreateStudyGroupForm = ({open, handleClose, addStudyGroup}) => {
  const [group, setGroup] = useState({
    title: '',
    subject: '',
    members: 1,
    type: 'Quiet',
    recurring: false,
    ratings: [],
  });

  const handleChange = e => {
    const {name, value, checked, type} = e.target;
    setGroup(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = e => {
    e.preventDefault();
    if (!group.title || !group.subject) return;
    addStudyGroup(group);
    setGroup({
      title: '',
      subject: '',
      members: 1,
      type: 'Quiet',
      recurring: false,
      ratings: [],
    });
    handleClose();
  };

  return (
    <Modal open={open} onClose={handleClose}>
      <Box sx={modalStyle}>
        <Typography variant="h6" gutterBottom>
          Create New Study Group
        </Typography>
        <TextField
          fullWidth
          label="Group Title"
          name="title"
          value={group.title}
          onChange={handleChange}
          margin="dense"
          required
        />
        <TextField
          fullWidth
          label="Subject"
          name="subject"
          value={group.subject}
          onChange={handleChange}
          margin="dense"
          required
        />
        <TextField
          fullWidth
          label="Members"
          type="number"
          name="members"
          value={group.members}
          onChange={handleChange}
          margin="dense"
          inputProps={{min: 1}}
        />
        <TextField
          select
          label="Type"
          name="type"
          value={group.type}
          onChange={handleChange}
          margin="dense"
          fullWidth
          required
        >
          <MenuItem value="Quiet">Quiet</MenuItem>
          <MenuItem value="Discussion-Based">Discussion-Based</MenuItem>
        </TextField>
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
        <StyledButton
          variant="contained"
          color="primary"
          fullWidth
          style={{marginTop: 10}}
          onClick={handleSubmit}
        >
          Add Group
        </StyledButton>
      </Box>
    </Modal>
  );
};

const GroupStudy = () => {
  const [studyGroups, setStudyGroups] = useState([
    {
      id: 1,
      title: 'Calculus Study Group',
      subject: 'Mathematics',
      members: 5,
      type: 'Quiet',
      recurring: true,
      ratings: [4, 5],
    },
    {
      id: 2,
      title: 'Chemistry Prep Team',
      subject: 'Chemistry',
      members: 3,
      type: 'Discussion-Based',
      recurring: false,
      ratings: [3, 4, 5],
    },
    {
      id: 3,
      title: 'Physics Problem Solvers',
      subject: 'Physics',
      members: 4,
      type: 'Quiet',
      recurring: true,
      ratings: [5],
    },
  ]);
  const [modalOpen, setModalOpen] = useState(false);
  const [filter, setFilter] = useState('');

  const addStudyGroup = newGroup => {
    setStudyGroups(prevGroups => [
      ...prevGroups,
      {id: prevGroups.length + 1, ...newGroup},
    ]);
  };

  const filteredGroups = filter
    ? studyGroups.filter(group =>
        group.subject.toLowerCase().includes(filter.toLowerCase()),
      )
    : studyGroups;

  return (
    <div>
      <Typography
        variant="h4"
        gutterBottom
        color="primary"
        style={{textAlign: 'center', margin: '20px 0'}}
      >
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
      <Grid container spacing={3} style={{padding: '0 20px'}}>
        <Grid item xs={12}>
          <StyledButton
            variant="contained"
            color="primary"
            style={{marginBottom: 20}}
            onClick={() => setModalOpen(true)}
          >
            Create New Study Group
          </StyledButton>
        </Grid>
        {filteredGroups.map(group => (
          <Grid item xs={12} sm={6} md={4} key={group.id}>
            <StyledCard>
              <CardContent>
                <Typography variant="h5" component="div">
                  {group.title}
                </Typography>
                <Typography
                  variant="subtitle1"
                  color="textSecondary"
                  gutterBottom
                >
                  {group.subject}
                </Typography>
                <Typography variant="body2">
                  Members: {group.members}
                </Typography>
                <Typography variant="body2">Type: {group.type}</Typography>
                <Typography variant="body2">
                  Recurring: {group.recurring ? 'Yes' : 'No'}
                </Typography>
                <Typography variant="body2">
                  Average Rating:{' '}
                  {group.ratings.length
                    ? (
                        group.ratings.reduce((a, b) => a + b, 0) /
                        group.ratings.length
                      ).toFixed(1)
                    : 'Not rated'}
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
        addStudyGroup={addStudyGroup}
      />
    </div>
  );
};

export default GroupStudy;
