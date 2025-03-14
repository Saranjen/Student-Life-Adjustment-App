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

function CalendarExample() {
  // State to store all submissions in an object
  const [submissions, setSubmissions] = useState({});

  // Form data for a new submission
  const [formData, setFormData] = useState({
    type: 'course',
    name: '',
    building: '',
    day: 'Monday',
    startTime: '',
    endTime: '',
    recurring: false,
  });

  // State for controlling the dialog open/close
  const [open, setOpen] = useState(false);

  // Open the modal form
  const handleOpen = () => setOpen(true);

  // Close the modal and clear the form data
  const handleClose = () => {
    setOpen(false);
    setFormData({
      type: 'course',
      name: '',
      building: '',
      day: 'Monday',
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

  // Handle form submission and store data in the submissions object
  const handleSubmit = e => {
    e.preventDefault();
    const {name, building, startTime, endTime} = formData;

    // Basic validation for required fields
    if (!name || !building || !startTime || !endTime) {
      alert('Please fill out all required fields.');
      return;
    }

    // Create a unique key using the current timestamp
    const uniqueKey = Date.now().toString();

    // Update the submissions object in state
    setSubmissions(prev => ({
      ...prev,
      [uniqueKey]: formData,
    }));

    // Clear the form and close the modal
    setFormData({
      type: 'course',
      name: '',
      building: '',
      day: 'Monday',
      startTime: '',
      endTime: '',
      recurring: false,
    });
    setOpen(false);
  };

  return (
    <Box sx={{p: 3}}>
      {/* Button to open the Add Items modal */}
      <Button variant="contained" onClick={handleOpen} sx={{mb: 3}}>
        Add Items
      </Button>

      {/* Modal Dialog for the form */}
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

              {/* Day of the Week Field */}
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel id="day-label">Day of the Week</InputLabel>
                  <Select
                    labelId="day-label"
                    label="Day of the Week"
                    name="day"
                    value={formData.day}
                    onChange={handleChange}
                  >
                    <MenuItem value="Sunday">Sunday</MenuItem>
                    <MenuItem value="Monday">Monday</MenuItem>
                    <MenuItem value="Tuesday">Tuesday</MenuItem>
                    <MenuItem value="Wednesday">Wednesday</MenuItem>
                    <MenuItem value="Thursday">Thursday</MenuItem>
                    <MenuItem value="Friday">Friday</MenuItem>
                    <MenuItem value="Saturday">Saturday</MenuItem>
                  </Select>
                </FormControl>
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
          <Button variant="contained" onClick={handleSubmit}>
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
