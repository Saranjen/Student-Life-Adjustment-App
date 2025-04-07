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
import {toast, ToastContainer} from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import {useSelector} from 'react-redux';

function ContactUs() {
  // Get username and email from Redux
  const userData = useSelector(state => state.user.userData);
  const username = userData?.username || 'Anonymous';
  const useremail = userData?.email || '';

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

  const handleSubmit = async e => {
    e.preventDefault();

    const inquiryData = {
      username,
      useremail,
      inquiryType: formData.inquiryType,
      message: formData.message,
    };

    try {
      const response = await fetch('/api/submitInquiry', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(inquiryData),
      });

      if (!response.ok) throw new Error('Failed to submit inquiry');

      toast.success('✅ Inquiry submitted successfully!', {
        position: 'top-center',
        autoClose: 3000,
      });

      setFormData({inquiryType: '', message: ''});
    } catch (error) {
      console.error('Error submitting inquiry:', error);
      toast.error('❌ Failed to submit inquiry.');
    }
  };

  return (
    <Container maxWidth="sm">
      <ToastContainer />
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

          {!userData && (
            <Typography color="error" sx={{ paddingBottom: '16px'}}>
              You must log in before subitting feedback
            </Typography>
          )}

          <Button type="submit" variant="contained" color="primary" fullWidth disabled={!userData}>
            Submit
          </Button>
        </form>
      </Box>
    </Container>
  );
}

export default ContactUs;
