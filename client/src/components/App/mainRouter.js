import React from 'react';
import {BrowserRouter as Router, Routes, Route} from 'react-router-dom';
import {Grid, Box} from '@mui/material';
import Navbar from '../Navigation/Navbar';
import CommentSidebar from '../CommentSidebar/CommentSidebar';
import {Provider} from 'react-redux';
import {store} from '../../store/index';
import Map from './map';
import BuildingPage from './BuildingPage';

import 'leaflet/dist/leaflet.css';
import Communications from '../Communications/communications';
import GroupStudy from '../GroupStudy';
import CalendarExample from '../Calendar/CalendarExample';
import Profile from '../Profile/profile';
import ContactUs from '../ContactUs';

function App() {
  return (
    <Provider store={store}>
      <Router>
        <Navbar />
        <Grid container>
          {/* Sidebar Grid */}
          <Grid
            item
            sx={{
              position: 'fixed',
              top: '64px', // Below Navbar (assuming Navbar is 64px tall)
              left: 0,
              height: 'calc(100vh - 64px)', // Full height minus navbar
              width: '25%', // Sidebar width
              backgroundColor: '#f5f5f5',
              display: 'flex',
              flexDirection: 'column',
              overflowY: 'auto',
              padding: '0px',
              marginBottom: '50px',
            }}
          >
            <CommentSidebar />
          </Grid>

          {/* Main Content Grid */}
          <Grid
            item
            sx={{
              marginLeft: '25%', // Offset to make room for the sidebar
              width: '75%', // Remaining width for content
              height: 'calc(100vh - 64px)', // Ensures it fills the full height minus navbar
              overflowY: 'auto',
              padding: '16px', // Ensure padding is included to prevent overlap
            }}
          >
            <Routes>
              <Route path="/" element={<Map />} />
              <Route path="/:buildingSlug" element={<BuildingPage />} />
              <Route path="/communications" element={<Communications />} />
              <Route path="/group-study" element={<GroupStudy />} />
              <Route path="/calendar" element={<CalendarExample />} />
              <Route path="/contact-us" element={<ContactUs />} />
              <Route path="/profile" element={<Profile />} />
            </Routes>
          </Grid>
        </Grid>
      </Router>
    </Provider>
  );
}

export default App;
