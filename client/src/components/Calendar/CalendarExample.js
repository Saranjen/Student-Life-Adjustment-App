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
  const [submissions, setSubmissions] = useState([]);
  const [formData, setFormData] = useState({
    type: 'course',
    name: '',
    building: '',
    date: '',
    startTime: '',
    endTime: '',
    recurring: false,
  });

  const [open, setOpen] = useState(false);
  const userData = useSelector(state => state.user.userData);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);

  useEffect(() => {
    if (userData?.username) {
      fetch(`/api/getUserAddedItems?username=${userData.username}`)
        .then(res => res.json())
        .then(data => setSubmissions(data))
        .catch(err => console.error('Error fetching items:', err));
    }
  }, [userData]);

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

  const handleChange = e => {
    const {name, value, type, checked} = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  function fixDateFormat(dateStr) {
    if (!dateStr) return '2000-01-01'; // Default fallback to avoid errors
    return dateStr.substring(0, 10);
  }

  function fixTimeFormat(timeStr) {
    if (!timeStr) return '00:00'; // Default fallback
    return timeStr.substring(0, 5);
  }

  const combineDateTime = (dateStr, hhmm) => `${dateStr}T${hhmm}:00`;

  const handleSubmit = e => {
    e.preventDefault();
    if (
      !formData.name ||
      !formData.building ||
      !formData.date ||
      !formData.startTime ||
      !formData.endTime
    ) {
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
      .then(response =>
        response.ok ? response.json() : Promise.reject('Failed to add item'),
      )
      .then(data => {
        const newEvent = {
          itemId: data.itemId,
          Type: formData.type,
          Name: formData.name,
          Building: formData.building,
          Date: formData.date,
          StartTime: formData.startTime,
          EndTime: formData.endTime,
          recurring: formData.recurring ? 1 : 0,
        };

        setSubmissions(prev => [...prev, newEvent]);

        setTimeout(() => setSubmissions(prev => [...prev]), 100);

        handleClose();
      })
      .catch(error => console.error(error));
  };

  const handleEventClick = info => {
    setSelectedEvent(info.event);
    setDeleteDialogOpen(true);
  };

  const calendarEvents = submissions
    .filter(item => item.Date && item.StartTime && item.EndTime)
    .map(item => ({
      id: String(item.itemId || item.id || Math.random()),
      title: `${item.Type}: ${item.Name} (${item.Building})`,
      start: combineDateTime(
        fixDateFormat(item.Date),
        fixTimeFormat(item.StartTime),
      ),
      end: combineDateTime(
        fixDateFormat(item.Date),
        fixTimeFormat(item.EndTime),
      ),
      allDay: false,
    }));


  if (!userData) {
    return (
      <div>
        <Typography variant="h4">
          Log in an account to create/modify your schedule.
        </Typography>
      </div>
    )}


  return (
    <Box sx={{p: 3}}>
      <Button variant="contained" onClick={handleOpen} sx={{mb: 3}}>
        Add Items
      </Button>

      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
      >
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete{' '}
            <strong>{selectedEvent?.title}</strong>?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={() => {
              fetch(`/api/deleteAddedItem/${selectedEvent.id}`, {
                method: 'DELETE',
              })
                .then(response => response.ok && response.json())
                .then(() => {
                  setSubmissions(prev =>
                    prev.filter(
                      item => item.itemId !== parseInt(selectedEvent.id),
                    ),
                  );
                  setDeleteDialogOpen(false);
                  setSelectedEvent(null);
                })
                .catch(err => {
                  console.error('Error deleting event:', err);
                  setDeleteDialogOpen(false);
                });
            }}
            color="error"
            variant="contained"
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={open} onClose={handleClose} fullWidth>
        <DialogTitle>Add Event</DialogTitle>
        <DialogContent>
          <Box component="form" onSubmit={handleSubmit}>
            <Grid container spacing={2} sx={{mt: 1}}>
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
          eventClick={handleEventClick}
          height="500px"
        />
      </Paper>
    </Box>
  );
}

export default CalendarExample;
