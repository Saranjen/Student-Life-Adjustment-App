import React, {useState} from 'react';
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
import GroupStudy from '../GroupStudy/GroupStudy';
import CalendarExample from '../Calendar/CalendarExample';
import Profile from '../Profile/profile';
import ContactUs from '../ContactUs';
import JoinedStudyGroup from '../GroupStudy/joinedStudyGroup';
import CreatedStudyGroups from '../GroupStudy/createdStudyGroups';
import StudyGroupDetails from '../GroupStudy/StudyGroupDetails';

function App() {
  const [isSidebarHidden, setIsSidebarHidden] = useState(false); // State to toggle sidebar visibility

  const handleToggleSidebar = () => {
    setIsSidebarHidden(!isSidebarHidden); // Toggle sidebar visibility
  };

  return (
    <Provider store={store}>
      <Router>
        {/* Navbar with Hamburger Icon */}
        <Navbar />
        <Box
          sx={{
            position: 'absolute',
            top: '16px', // Just below the top edge of the navbar
            left: '16px', // Align it with the left side of the navbar
            zIndex: 9999, // Make sure the hamburger icon stays on top
            cursor: 'pointer',
          }}
        >
          <button
            onClick={handleToggleSidebar}
            style={{
              backgroundColor: '#00796b',
              color: '#fff',
              border: 'none',
              borderRadius: '50%',
              width: '40px',
              height: '40px',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              cursor: 'pointer',
            }}
          >
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-around',
                height: '16px',
                width: '24px',
              }}
            >
              <div
                style={{
                  height: '3px',
                  backgroundColor: '#fff',
                  borderRadius: '2px',
                }}
              ></div>
              <div
                style={{
                  height: '3px',
                  backgroundColor: '#fff',
                  borderRadius: '2px',
                }}
              ></div>
              <div
                style={{
                  height: '3px',
                  backgroundColor: '#fff',
                  borderRadius: '2px',
                }}
              ></div>
            </div>
          </button>
        </Box>

        <Grid container>
          {/* Sidebar Grid - dynamically adjust width based on sidebar visibility */}
          <Grid
            item
            sx={{
              position: 'fixed',
              top: '64px', // Below Navbar (assuming Navbar is 64px tall)
              left: 0,
              height: 'calc(100vh - 64px)', // Full height minus navbar
              width: isSidebarHidden ? '0' : '25%', // Sidebar width toggles
              backgroundColor: '#f5f5f5',
              display: 'flex',
              flexDirection: 'column',
              overflowY: 'auto',
              transition: 'width 0.3s ease', // Smooth transition for hiding/showing sidebar
            }}
          >
            <CommentSidebar
              onToggle={handleToggleSidebar}
              isHidden={isSidebarHidden}
            />
          </Grid>

          {/* Main Content Grid - dynamically adjust based on sidebar visibility */}
          <Grid
            item
            sx={{
              marginLeft: isSidebarHidden ? 0 : '25%', // Adjust layout based on sidebar visibility
              width: isSidebarHidden ? '100%' : '75%', // Full screen when sidebar is hidden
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
              <Route path="/my-joined-groups" element={<JoinedStudyGroup />} />
              <Route
                path="/my-created-groups"
                element={<CreatedStudyGroups />}
              />
              <Route
                path="/my-joined-groups/:groupId"
                element={<StudyGroupDetails />}
              />
            </Routes>
          </Grid>
        </Grid>
      </Router>
    </Provider>
  );
}

export default App;
