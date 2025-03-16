import React, {useState} from 'react';
import {
  Box,
  Button,
  Container,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
} from '@mui/material';

function ContactUs() {
  const [formData, setFormData] = useState({
    inquiryType: '',
    message: '',
  });

  const handleChange = e => {
    const {name, value} = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = e => {
    e.preventDefault();
    console.log('Form Data Submitted:', formData);
    alert('Thank you! Your message has been submitted.');
    setFormData({inquiryType: '', message: ''}); // Reset form after submission
  };

  return (
    <Container maxWidth="sm">
      <Box
        sx={{
          mt: 5,
          p: 4,
          boxShadow: 3,
          borderRadius: 2,
          backgroundColor: '#f9f9f9',
        }}
      >
        <Typography variant="h4" align="center" gutterBottom>
          Contact Us
        </Typography>
        <Typography variant="body1" align="center" sx={{mb: 3}}>
          We'd love to hear from you! Please select an inquiry type and provide
          details below.
        </Typography>

        <form onSubmit={handleSubmit}>
          {/* Inquiry Type Dropdown */}
          <FormControl fullWidth sx={{mb: 3}}>
            <InputLabel id="inquiry-label">Inquiry Type</InputLabel>
            <Select
              labelId="inquiry-label"
              name="inquiryType"
              value={formData.inquiryType}
              onChange={handleChange}
              required
            >
              <MenuItem value="Feature Recommendation/Improvement">
                Feature Recommendation/Improvement
              </MenuItem>
              <MenuItem value="Bug">Bug Report</MenuItem>
              <MenuItem value="General Inquiry">General Inquiry</MenuItem>
            </Select>
          </FormControl>

          {/* Message Input */}
          <TextField
            name="message"
            label="Your Message"
            multiline
            rows={5}
            fullWidth
            value={formData.message}
            onChange={handleChange}
            required
            sx={{mb: 3}}
          />

          {/* Submit Button */}
          <Button type="submit" variant="contained" color="primary" fullWidth>
            Submit
          </Button>
        </form>
      </Box>
    </Container>
  );
}

export default ContactUs;
