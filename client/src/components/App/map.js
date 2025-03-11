import '../../mapstyles.css';
import 'leaflet/dist/leaflet.css';

import {MapContainer, TileLayer, Marker, Popup, Tooltip} from 'react-leaflet';
import {Icon, divIcon} from 'leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import {Grid} from '@mui/material';
import {useState, useEffect} from 'react';

import {useNavigate} from 'react-router-dom';

function Map() {
  const navigate = useNavigate();
  const [markers, setMarkers] = useState([]);

  useEffect(() => {
    const fetchMarkers = async () => {
      try {
        const response = await fetch('/api/getBuildingGeocodes', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
        });
        const data = await response.json();
        // Ensure data.markers exists before setting state
        if (data && data.markers) {
          setMarkers(data.markers);
        }
      } catch (error) {
        console.error('Error fetching markers:', error);
      }
    };

    fetchMarkers();
  }, []);

  const handleMarkerClick = buildingSlug => {
    navigate(`/${buildingSlug}`);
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
    <Grid>
      <MapContainer center={[43.469, -80.5429]} zoom={17}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <TileLayer
          attribution="CartoDB VoyagerNoLabels"
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager_nolabels/{z}/{x}/{y}{r}.png'"
        />

        <MarkerClusterGroup
          chunkedLoading
          iconCreateFunction={createCustomClusterIcon}
        >
          {markers.map(marker => (
            <Marker
              position={marker.geocode}
              icon={customIcon}
              key={marker.popUp}
              eventHandlers={{
                click: () => handleMarkerClick(marker.popUp),
              }}
            >
              <Popup>{marker.popUp}</Popup>
              <Tooltip sticky>{marker.popUp}</Tooltip>
            </Marker>
          ))}
        </MarkerClusterGroup>
      </MapContainer>
    </Grid>
  );
}

export default Map;
