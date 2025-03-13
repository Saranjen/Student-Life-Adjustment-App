import '../../mapstyles.css';
import 'leaflet/dist/leaflet.css';

import {MapContainer, TileLayer, Marker, Popup, Tooltip} from 'react-leaflet';
import {Icon, divIcon} from 'leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import {
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Checkbox,
  OutlinedInput,
} from '@mui/material';
import {useState, useEffect} from 'react';
import {useNavigate} from 'react-router-dom';
import Weather from './weather';

function Map() {
  const navigate = useNavigate();
  const [markers, setMarkers] = useState([]);
  const [filteredMarkers, setFilteredMarkers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFaculties, setSelectedFaculties] = useState([]);

  useEffect(() => {
    const fetchMarkers = async () => {
      try {
        const response = await fetch('/api/getBuildingGeocodes', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
        });
        const data = await response.json();
        if (data && data.markers) {
          setMarkers(data.markers);
          setFilteredMarkers(data.markers);
        }
      } catch (error) {
        console.error('Error fetching markers:', error);
      }
    };

    fetchMarkers();
  }, []);

  const faculties = Array.from(
    new Set(markers.map(marker => marker.faculty).filter(Boolean)),
  );

  useEffect(() => {
    const lowerSearchTerm = searchTerm.toLowerCase();
    const filtered = markers.filter(marker => {
      const buildingName = marker.buildingName || '';
      const buildingAcronym = marker.buildingAcronym || '';
      const matchesSearch = searchTerm
        ? buildingName.toLowerCase().startsWith(lowerSearchTerm) ||
          buildingAcronym.toLowerCase().startsWith(lowerSearchTerm)
        : true;
      const matchesFaculty =
        selectedFaculties.length > 0
          ? selectedFaculties.includes(marker.faculty)
          : true;
      return matchesSearch && matchesFaculty;
    });
    setFilteredMarkers(filtered);
  }, [searchTerm, selectedFaculties, markers]);

  const handleMarkerClick = buildingSlug => {
    navigate(`/${buildingSlug}`);
  };

  const handleFacultyChange = event => {
    const {
      target: {value},
    } = event;
    setSelectedFaculties(typeof value === 'string' ? value.split(',') : value);
  };

  const customIcon = new Icon({
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/1076/1076983.png',
    iconSize: [38, 38],
  });

  const createCustomClusterIcon = cluster => {
    return new divIcon({
      html: `<div class="cluster-icon">${cluster.getChildCount()}</div>`,
      className: 'custom-marker-cluster',
    });
  };

  return (
    <Grid container spacing={2}>
      {/* Filter Bar and Weather Component */}
      <Grid item xs={12}>
        {/* Reduce spacing here to 1 (or 0) */}
        <Grid container spacing={1} alignItems="center">
          {/* Filter Controls */}
          <Grid item xs={10} sm={10}>
            {/* Again reduce spacing inside filter controls */}
            <Grid container spacing={1}>
              <Grid item xs={6}>
                <TextField
                  label="Search by Building Name or Acronym"
                  variant="outlined"
                  fullWidth
                  size="small"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  placeholder="Enter building name or acronym..."
                />
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth size="small">
                  <InputLabel id="faculty-select-label">Faculty</InputLabel>
                  <Select
                    labelId="faculty-select-label"
                    multiple
                    value={selectedFaculties}
                    onChange={handleFacultyChange}
                    input={<OutlinedInput label="Faculty" />}
                    renderValue={selected => selected.join(', ')}
                  >
                    {faculties.map((faculty, index) => (
                      <MenuItem key={index} value={faculty}>
                        <Checkbox
                          checked={selectedFaculties.indexOf(faculty) > -1}
                        />
                        {faculty}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </Grid>
          {/* Weather Component */}
          <Grid item xs={2} sm={2}>
            <Weather />
          </Grid>
        </Grid>
      </Grid>

      {/* Map Container */}
      <Grid item xs={12}>
        <MapContainer
          center={[43.47229727414739, -80.54337760828776]}
          zoom={17}
          style={{height: '80vh'}}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">
              OpenStreetMap
            </a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <TileLayer
            attribution="CartoDB VoyagerNoLabels"
            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager_nolabels/{z}/{x}/{y}{r}.png"
          />
          <MarkerClusterGroup
            chunkedLoading
            iconCreateFunction={createCustomClusterIcon}
          >
            {filteredMarkers.map(marker => (
              <Marker
                key={marker.popUp} // Replace with a unique identifier if available
                position={marker.geocode}
                icon={customIcon}
                eventHandlers={{click: () => handleMarkerClick(marker.popUp)}}
              >
                <Popup>{marker.popUp}</Popup>
                <Tooltip sticky>{marker.popUp}</Tooltip>
              </Marker>
            ))}
          </MarkerClusterGroup>
        </MapContainer>
      </Grid>
    </Grid>
  );
}

export default Map;
