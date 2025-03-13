import React, {useState, useEffect} from 'react';

function Weather() {
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  // UW campus coordinates
  const lat = 43.47232;
  const lon = -80.54485;

  useEffect(() => {
    const apiKey = process.env.REACT_APP_WEATHER_API_KEY;
    const url = `https://api.weatherapi.com/v1/current.json?key=${apiKey}&q=${lat},${lon}`;

    fetch(url)
      .then(response => {
        if (!response.ok) {
          throw new Error('Failed to fetch weather data');
        }
        return response.json();
      })
      .then(data => {
        setWeather(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, [lat, lon]);

  if (loading) {
    return <div>Loading weather data...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  if (!weather) {
    return <div>No weather data available.</div>;
  }

  const {current} = weather;
  const {temp_c, condition} = current;

  const iconUrl = condition.icon.startsWith('//')
    ? `https:${condition.icon}`
    : condition.icon;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <img
        src={iconUrl}
        alt={condition.text}
        style={{
          marginRight: '8px',
        }}
      />

      <div style={{display: 'flex', flexDirection: 'column'}}>
        <div style={{fontSize: '0.8em'}}>{condition.text}</div>
        <div style={{fontSize: '0.8em', fontWeight: 'bold'}}>{temp_c}°C</div>
      </div>
    </div>
  );
}

export default Weather;
