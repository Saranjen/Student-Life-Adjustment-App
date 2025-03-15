import React, {useState, useEffect} from 'react';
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

import FullCalendar from '@fullcalendar/react';
import timeGridPlugin from '@fullcalendar/timegrid';

function CalendarExample() {
  // Local state to store DB items for FullCalendar
  const [submissions, setSubmissions] = useState([]);

  // Form data for a new event
  const [formData, setFormData] = useState({
    type: 'course',
    name: '',
    building: '',
    date: '', // Format: YYYY-MM-DD
    startTime: '', // Format: HH:MM (24-hour)
    endTime: '', // Format: HH:MM (24-hour)
    recurring: false,
  });

  const [open, setOpen] = useState(false);

  // Get userData (for username) from Redux
  const userData = useSelector(state => state.user.userData);
  console.log('Redux userData in CalendarExample:', userData);

  // Fetch items from DB when userData changes
  useEffect(() => {
    if (userData?.username) {
      fetch(`/api/getUserAddedItems?username=${userData.username}`)
        .then(res => res.json())
        .then(data => {
          setSubmissions(data);
        })
        .catch(err => console.error('Error fetching items:', err));
    }
  }, [userData]);

  // Open/close dialog handlers
  const handleOpen = () => setOpen(true);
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

  // Helper: Fix time format (e.g., "09:30:00" => "09:30")
  function fixTimeFormat(timeStr) {
    if (!timeStr) return '00:00';
    return timeStr.substring(0, 5);
  }

  // Helper: Fix date format (e.g., "2025-03-05T00:00:00.000Z" => "2025-03-05")
  function fixDateFormat(dateStr) {
    return dateStr.substring(0, 10);
  }

  // Helper: Combine date and time into an ISO string "YYYY-MM-DDTHH:MM:00"
  function combineDateTime(dateStr, hhmm) {
    return `${dateStr}T${hhmm}:00`;
  }

  // On form submission: insert into DB then re-fetch events
  const handleSubmit = e => {
    e.preventDefault();
    const {name, building, date, startTime, endTime} = formData;
    if (!name || !building || !date || !startTime || !endTime) {
      alert('Please fill out all required fields.');
      return;
    }
    const finalData = {
      ...formData,
      username: userData?.username || 'anonymous',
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
        console.log('Item inserted, DB id:', data.itemId);
        // Re-fetch events from DB
        if (userData?.username) {
          fetch(`/api/getUserAddedItems?username=${userData.username}`)
            .then(res => res.json())
            .then(data => {
              setSubmissions(data);
              handleClose();
            })
            .catch(err => console.error('Error re-fetching items:', err));
        } else {
          handleClose();
        }
      })
      .catch(error => {
        console.error(error);
        alert('Error adding item');
      });
  };

  // Convert DB items into FullCalendar events
  const calendarEvents = submissions.map(item => {
    // Use fixDateFormat to ensure we have "YYYY-MM-DD"
    const dateOnly = fixDateFormat(item.Date);
    const startT = fixTimeFormat(item.StartTime);
    const endT = fixTimeFormat(item.EndTime);

    return {
      title: `${item.Type}: ${item.Name} (${item.Building})`,
      start: combineDateTime(dateOnly, startT),
      end: combineDateTime(dateOnly, endT),
      allDay: false,
    };
  });

  console.log('Calendar events:', calendarEvents);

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
              {/* Building Acronym */}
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

      {/* FullCalendar Section */}
      <Paper sx={{mt: 4, p: 2}}>
        <Typography variant="h5" gutterBottom>
          My Weekly/Daily Calendar
        </Typography>
        <FullCalendar
          plugins={[timeGridPlugin]}
          initialView="timeGridWeek"
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: 'timeGridWeek,timeGridDay',
          }}
          events={calendarEvents}
          height="500px"
        />
      </Paper>
    </Box>
  );
}

export default CalendarExample;
