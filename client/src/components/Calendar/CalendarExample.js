import React, {useState} from 'react';
import {
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  Grid,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  TextField,
  Typography,
} from '@mui/material';
import {useSelector} from 'react-redux';

function CalendarExample() {
  // Access userData from Redux (if needed)
  const userData = useSelector(state => state.user.userData);
  console.log('Redux userData in CalendarExample:', userData);

  // Local state to store submissions (for display in the UI)
  const [submissions, setSubmissions] = useState({});

  // Form data for a new submission
  const [formData, setFormData] = useState({
    type: 'course',
    name: '',
    building: '',
    date: '', // format: YYYY-MM-DD
    startTime: '', // format: HH:MM (24-hour)
    endTime: '', // format: HH:MM (24-hour)
    recurring: false,
  });

  const [open, setOpen] = useState(false);

  // Open the modal form
  const handleOpen = () => setOpen(true);

  // Close the modal and reset form data
  const handleClose = () => {
    setOpen(false);
    setFormData({
      type: 'course',
      name: '',
      building: '',
      date: '',
      startTime: '',
      endTime: '',
      recurring: false,
    });
  };

  // Handle form input changes
  const handleChange = e => {
    const {name, value, type, checked} = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  // Submit data to /api/createAddedItem
  const handleSubmit = e => {
    e.preventDefault();
    const {name, building, date, startTime, endTime} = formData;

    // Basic validation
    if (!name || !building || !date || !startTime || !endTime) {
      alert('Please fill out all required fields.');
      return;
    }

    // Merge in username from Redux
    const finalData = {
      ...formData,
      username: userData?.username || '',
    };

    fetch('/api/createAddedItem', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(finalData),
    })
      .then(response => {
        if (!response.ok) {
          throw new Error('Failed to add item to SQL table');
        }
        return response.json();
      })
      .then(data => {
        // Update local submissions
        const uniqueKey = Date.now().toString();
        setSubmissions(prev => ({
          ...prev,
          [uniqueKey]: finalData,
        }));
        // Reset form and close
        setFormData({
          type: 'course',
          name: '',
          building: '',
          date: '',
          startTime: '',
          endTime: '',
          recurring: false,
        });
        setOpen(false);
      })
      .catch(error => {
        console.error(error);
        alert('Error adding item');
      });
  };

  return (
    <Box sx={{p: 3}}>
      <Button variant="contained" onClick={handleOpen} sx={{mb: 3}}>
        Add Items
      </Button>

      <Dialog open={open} onClose={handleClose} fullWidth>
        <DialogTitle>Add Event</DialogTitle>
        <DialogContent>
          <Box component="form" onSubmit={handleSubmit}>
            <Grid container spacing={2} sx={{mt: 1}}>
              {/* Type Field */}
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel id="type-label">Type</InputLabel>
                  <Select
                    labelId="type-label"
                    label="Type"
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                  >
                    <MenuItem value="course">Course</MenuItem>
                    <MenuItem value="extracurricular">Extracurricular</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              {/* Name Field */}
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Name"
                  name="name"
                  fullWidth
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </Grid>

              {/* Building Acronym Field */}
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Building Acronym"
                  name="building"
                  fullWidth
                  value={formData.building}
                  onChange={handleChange}
                  required
                />
              </Grid>

              {/* Date Field */}
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Date"
                  name="date"
                  type="date"
                  fullWidth
                  value={formData.date}
                  onChange={handleChange}
                  InputLabelProps={{shrink: true}}
                  required
                />
              </Grid>

              {/* Time From Field */}
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Time From"
                  name="startTime"
                  type="time"
                  fullWidth
                  value={formData.startTime}
                  onChange={handleChange}
                  InputLabelProps={{shrink: true}}
                  required
                />
              </Grid>

              {/* Time Until Field */}
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Time Until"
                  name="endTime"
                  type="time"
                  fullWidth
                  value={formData.endTime}
                  onChange={handleChange}
                  InputLabelProps={{shrink: true}}
                  required
                />
              </Grid>

              {/* Recurring Checkbox */}
              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Checkbox
                      name="recurring"
                      checked={formData.recurring}
                      onChange={handleChange}
                    />
                  }
                  label="Recurring"
                />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button variant="contained" type="submit" onClick={handleSubmit}>
            Add to Calendar
          </Button>
        </DialogActions>
      </Dialog>

      {/* Submissions Section */}
      <Paper elevation={3} sx={{p: 3}}>
        <Typography variant="h5" gutterBottom>
          Submissions
        </Typography>
        <Box component="pre" sx={{backgroundColor: '#f3f3f3', p: 2}}>
          {JSON.stringify(submissions, null, 2)}
        </Box>
      </Paper>
    </Box>
  );
}

export default CalendarExample;
