import React from 'react';
import {
  Grid,
  TextField,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  Button,
} from '@mui/material';
import {DatePicker} from '@mui/x-date-pickers/DatePicker';
import {LocalizationProvider} from '@mui/x-date-pickers/LocalizationProvider';
import {AdapterDateFns} from '@mui/x-date-pickers/AdapterDateFns';

const StudyGroupFilter = ({
  filter,
  setFilter,
  typeFilter,
  setTypeFilter,
  onlyAvailable,
  setOnlyAvailable,
  selectedDate,
  setSelectedDate,
}) => {
  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Grid container spacing={2} paddingX={2} marginBottom={2}>
        <Grid item xs={12} sm={6} md={4}>
          <TextField
            label="Filter by Subject, Building Code, or Group Title"
            variant="outlined"
            value={filter}
            data-testid="filter-input"
            onChange={e => setFilter(e.target.value)}
            fullWidth
          />
        </Grid>

        <Grid item xs={12} sm={6} md={2}>
          <FormControl fullWidth data-testid="group-type-filter">
            <InputLabel>Group Type</InputLabel>
            <Select
              value={typeFilter}
              label="Group Type"
              onChange={e => setTypeFilter(e.target.value)}
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="Discussion-Based">Discussion-based</MenuItem>
              <MenuItem value="Quiet">Quiet</MenuItem>
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Button
            variant={onlyAvailable ? 'contained' : 'outlined'}
            color="secondary"
            onClick={() => setOnlyAvailable(prev => !prev)}
            fullWidth
            data-testid="only-available-toggle"
            sx={{height: '100%'}}
          >
            {onlyAvailable ? 'Show All Groups' : 'Only Available'}
          </Button>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Grid container spacing={1}>
            <Grid item xs={8} data-testid="date-filter">
              <DatePicker
                label="Filter by Date"
                value={selectedDate}
                onChange={newDate => setSelectedDate(newDate)}
                minDate={new Date()}
                slotProps={{textField: {fullWidth: true}}}
              />
            </Grid>
            <Grid item xs={4}>
              <Button
                onClick={() => setSelectedDate(null)}
                fullWidth
                variant="outlined"
                color="secondary"
                sx={{height: '100%'}}
              >
                Clear
              </Button>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </LocalizationProvider>
  );
};

export default StudyGroupFilter;
