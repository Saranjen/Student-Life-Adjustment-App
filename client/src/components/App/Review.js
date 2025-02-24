import React from 'react';
import { BrowserRouter as Router, Route, Link, Routes } from 'react-router-dom';
import { Grid, Typography, Button, AppBar, Toolbar, useMediaQuery } from '@mui/material';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import GroupStudy from '../GroupStudy';

// Custom theme settings
const theme = createTheme({
  palette: {
    primary: {
      main: '#004A99', // Waterloo primary blue
    },
    secondary: {
      main: '#FFD54F', // Accent yellow
    },
  },
});

const Maps = () => (
  <div>
    <Typography variant="h4" gutterBottom>University of Waterloo Campus Maps</Typography>
    <img src="https://cs.uwaterloo.ca/~brecht/directions/campus-map.gif" alt="UW Campus Map" style={{ width: '100%', height: 'auto' }} />
  </div>
);

const Communications = () => (
  <Typography variant="h4" gutterBottom>Communications Tools</Typography>
);



function App() {
  const matches = useMediaQuery(theme.breakpoints.up('sm'));

  return (
    <ThemeProvider theme={theme}>
      <Router>
        <AppBar position="static" elevation={4}>
          <Toolbar>
            <Button color="inherit" component={Link} to="/" style={{ fontWeight: 'bold' }}>Home</Button>
            <Button color="inherit" component={Link} to="/maps" style={{ fontWeight: 'bold' }}>Maps</Button>
            <Button color="inherit" component={Link} to="/communications" style={{ fontWeight: 'bold' }}>Communications</Button>
            <Button color="inherit" component={Link} to="/group-study" style={{ fontWeight: 'bold' }}>Group Study</Button>
          </Toolbar>
        </AppBar>
        <Grid container spacing={2} style={{ padding: matches ? 20 : 10 }}>
          <Routes>
            <Route path="/maps" element={<Maps />} />
            <Route path="/communications" element={<Communications />} />
            <Route path="/group-study" element={<GroupStudy />} />
            <Route path="/" element={
              <div style={{ width: '100%', textAlign: 'center' }}>
                <img src="https://www.jellybrothers.com/cdn/shop/products/Waterloo-University.jpg?v=1734522923" alt="University of Waterloo" style={{ maxWidth: '80%', height: 'auto' }} />
              </div>
            } />
          </Routes>
        </Grid>
      </Router>
    </ThemeProvider>
  );
}

export default App;
