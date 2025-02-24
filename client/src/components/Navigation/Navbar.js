import React from 'react';
import {useNavigate} from 'react-router-dom';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';

const Navbar = () => {
  const navigate = useNavigate(); // React Router Hook for Navigation

  return (
    <AppBar position="static">
      <Container>
        <Toolbar>
          {/* Logo or Brand Name */}
          <Typography
            variant="h6"
            sx={{flexGrow: 1, cursor: 'pointer'}}
            onClick={() => navigate('/')}
          >
            MyWebsite
          </Typography>

          {/* Navigation Buttons */}
          <Button color="inherit" onClick={() => navigate('/')}>
            Home
          </Button>

          <Button color="inherit" onClick={() => navigate('/communications')}>
            Communications
          </Button>
          <Button color="inherit" onClick={() => navigate('/group-study')}>
            Group Study
          </Button>
        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default Navbar;
