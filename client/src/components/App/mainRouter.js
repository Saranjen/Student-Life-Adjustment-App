import React from 'react';
import {BrowserRouter as Router, Routes, Route} from 'react-router-dom';
import Navbar from '../Navigation/Navbar';

import Map from './map';

import 'leaflet/dist/leaflet.css';
import BuildingPage from './BuildingPage';

import Communications from '../Communications/communications';
import GroupStudy from '../GroupStudy';

// Import other building pages...

function App() {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<Map />} />
        <Route path="/:buildingSlug" element={<BuildingPage />} />

        <Route path="/communications" element={<Communications />} />
        <Route path="/group-study" element={<GroupStudy />} />
      </Routes>
    </Router>
  );
}

export default App;
