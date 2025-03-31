import React, {useState} from 'react';
import {
  Typography,
  Grid,
  TextField,
  MenuItem,
  FormControlLabel,
  Checkbox,
  Box,
  Modal,
} from '@mui/material';
import {styled} from '@mui/material/styles';
import {useSelector} from 'react-redux';

const StyledButton = styled('button')({
  fontWeight: 'bold',
  padding: '10px 20px',
  backgroundColor: '#1976d2',
  color: '#fff',
  border: 'none',
  borderRadius: '8px',
  cursor: 'pointer',
});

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

const CreateStudyGroupForm = ({open, handleClose, fetchGroups}) => {
  const userData = useSelector(state => state.user.userData);
  const createdBy = userData?.username || 'Anonymous';
  const today = new Date().toISOString().split('T')[0];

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

  // ✅ Handle form changes
  const handleChange = e => {
    const {name, value, checked, type} = e.target;
    setGroup(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  // ✅ Submit and insert creator into StudyGroupMembers
  const handleSubmit = async e => {
    e.preventDefault();
    try {
      const baseDate = new Date(group.date);

      for (let i = 0; i < (group.recurring ? 4 : 1); i++) {
        const sessionDate = new Date(baseDate);
        sessionDate.setDate(baseDate.getDate() + i * 7);

        const sessionGroup = {
          ...group,
          title: group.recurring
            ? `Week${i + 1} - ${group.title}`
            : group.title,
          date: sessionDate.toISOString().split('T')[0],
        };

        const response = await fetch('/api/createStudyGroup', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({...sessionGroup, createdBy}),
        });

        if (!response.ok) throw new Error('Failed to create study group');
        const result = await response.json();
        const newGroupId = result.groupId;

        // Add creator to each session
        await fetch('/api/addGroupMember', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({
            groupId: newGroupId,
            username: createdBy,
          }),
        });
      }

      fetchGroups();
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
      console.error('Error:', error);
      alert('Failed to create study group');
    }
  };

  return (
    <Modal open={open} onClose={handleClose}>
      <Box sx={modalStyle}>
        <Typography variant="h5" align="center">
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
            <StyledButton onClick={handleSubmit}>Add Group</StyledButton>
          </Grid>
        </Grid>
      </Box>
    </Modal>
  );
};

export default CreateStudyGroupForm;
