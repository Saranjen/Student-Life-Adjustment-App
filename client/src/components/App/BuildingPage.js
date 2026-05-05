import React, {useEffect, useState} from 'react';
import {useParams, useNavigate} from 'react-router-dom';
import {
  Container,
  Grid,
  Typography,
  Card,
  CardActionArea,
  CardContent,
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  Chip,
  Breadcrumbs,
  Link,
  Tooltip,
  IconButton,
  Fab,
  TextField,
} from '@mui/material';
import AccessibleIcon from '@mui/icons-material/Accessible';
import ElevatorIcon from '@mui/icons-material/Elevator';
import RestaurantIcon from '@mui/icons-material/Restaurant';
import WcIcon from '@mui/icons-material/Wc';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import CloseIcon from '@mui/icons-material/Close';
import ChatIcon from '@mui/icons-material/Chat';
import { getAuth } from 'firebase/auth';


function BuildingPage() {
  const [userEmail, setUserEmail] = useState('');
  const {buildingSlug} = useParams();
  const [buildings, setBuildings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [floorPlanURL, setFloorPlanURL] = useState(null);
  const [open, setOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState([
    
    {
      role: 'assistant',
      content:
        "Hi! I'm your Waterloo Campus Assistant. Ask me anything about buildings, directions, or services!",
    },
  ]);
  const [chatLoading, setChatLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const auth = getAuth();
    const user = auth.currentUser;
    if (user) {
      setUserEmail(user.email);
    }
    
    const getBuildings = async () => {
      try {
        const response = await fetch('/api/getBuildingInfo', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
        });
        const data = await response.json();
        setBuildings(data.buildings);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };
    getBuildings();
  }, []);

  const building = buildings.find(
    b => b.acronym.toLowerCase() === buildingSlug.toLowerCase(),
  );

  const handleFloorClick = floor => {
    if (!userEmail.endsWith('@uwaterloo.ca')) {
      if(!userEmail) {
        alert('Access denied. You must be signed in to a UWaterloo account to view floorplans.');
      }
      else {
        alert('Access denied. Floorplans are only available to UWaterloo users.');
      }
      return;
    }

    if (floor.floorplan_link) {
      setFloorPlanURL(floor.floorplan_link);
      setOpen(true);
    } else {
      setFloorPlanURL(null);
    }
  };

  const handleClose = () => {
    setOpen(false);
    setFloorPlanURL(null);
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;
    const userMessage = {role: 'user', content: chatInput};
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setChatInput('');
    setChatLoading(true);

    const openaiKey = process.env.REACT_APP_OPENAI_API_KEY;
    if (!openaiKey) {
      setMessages([
        ...newMessages,
        {
          role: 'assistant',
          content:
            'Campus chat is not configured (missing REACT_APP_OPENAI_API_KEY). Add it to client/.env and restart the dev server.',
        },
      ]);
      setChatLoading(false);
      return;
    }

    try {
      const response = await fetch(
        'https://api.openai.com/v1/chat/completions',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${openaiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [
              {
                role: 'system',
                content:
                  'You are a helpful assistant for the University of Waterloo campus...',
              },
              ...newMessages,
            ],
          }),
        },
      );

      const data = await response.json();
      const assistantReply = data.choices[0].message;
      setMessages([...newMessages, assistantReply]);
    } catch (err) {
      setMessages([
        ...newMessages,
        {
          role: 'assistant',
          content: 'Sorry, something went wrong. Please try again later.',
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const featureIcons = {
    'Accessible Entrances': <AccessibleIcon />,
    Elevators: <ElevatorIcon />,
    'Food and Drink': <RestaurantIcon />,
    Washrooms: <WcIcon />,
  };

  if (loading) return <Typography align="center">Loading...</Typography>;
  if (error || !building)
    return (
      <Typography align="center" color="error">
        Building not found.
      </Typography>
    );

  return (
    <Container sx={{paddingY: 4}}>
      <Grid
        container
        justifyContent="space-between"
        alignItems="center"
        sx={{mb: 2}}
      >
        <Breadcrumbs>
          <Link underline="hover" color="inherit" href="/">
            Home
          </Link>
          <Typography color="text.primary">{building.acronym}</Typography>
        </Breadcrumbs>
      </Grid>

      <Grid
        container
        spacing={4}
        sx={{
          background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
          borderRadius: 4,
          p: 4,
          boxShadow: 3,
        }}
      >
        <Grid item xs={12} md={6}>
          <Typography variant="h3" fontWeight="bold" gutterBottom>
            {building.name}
          </Typography>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            {building.acronym} • {building.faculty}
          </Typography>

          <Box sx={{mt: 2}}>
            <Typography variant="body1" fontWeight="bold" gutterBottom>
              Features:
            </Typography>
            <Box sx={{display: 'flex', flexWrap: 'wrap', gap: 1}}>
              {(Array.isArray(building.features)
                ? building.features
                : building.features.split(',')
              ).map((feature, index) => {
                const trimmed = feature.trim();
                return (
                  <Tooltip key={index} title={trimmed} arrow>
                    <Chip
                      label={trimmed}
                      icon={featureIcons[trimmed] || <HelpOutlineIcon />}
                      variant="outlined"
                      color="primary"
                    />
                  </Tooltip>
                );
              })}
            </Box>
          </Box>
        </Grid>

        <Grid item xs={12} md={6}>
          <img
            src={building.pictureLink}
            alt={building.name}
            style={{
              width: '100%',
              height: 'auto',
              borderRadius: '16px',
              boxShadow: '0 4px 14px rgba(0, 0, 0, 0.2)',
            }}
          />
        </Grid>
      </Grid>

      <Grid container justifyContent="flex-end" sx={{mt: 4.5}}>
        <Grid item>
          <Button
            variant="outlined"
            onClick={() => navigate('/')}
            sx={{textTransform: 'none'}}
          >
            Go Back
          </Button>
        </Grid>
      </Grid>

      <Typography variant="h5" fontWeight="bold" sx={{mt: 2, mb: 2}}>
        Floors
      </Typography>
      <Grid container spacing={3}>
        {building.floors &&
          building.floors.map(floor => (
            <Grid item xs={12} sm={6} md={4} key={floor.id}>
              <Card
                sx={{
                  borderRadius: 4,
                  boxShadow: 4,
                  transition: 'transform 0.25s',
                  '&:hover': {
                    transform: 'scale(1.04)',
                    boxShadow: 6,
                    cursor: 'pointer',
                  },
                  height: '100%',
                }}
              >
                <CardActionArea onClick={() => handleFloorClick(floor)}>
                  <CardContent sx={{textAlign: 'center'}}>
                    <Typography variant="h6" fontWeight="bold">
                      {floor.floor_name}
                    </Typography>
                  </CardContent>
                </CardActionArea>
              </Card>
            </Grid>
          ))}
      </Grid>

      <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
        <DialogTitle
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontWeight: 'bold',
          }}
        >
          Floor Plan - {building.name} ({building.acronym})
          <IconButton onClick={handleClose}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          {floorPlanURL ? (
            floorPlanURL.endsWith('.pdf') ? (
              <iframe
                src={floorPlanURL}
                title="Floor Plan PDF"
                style={{
                  width: '100%',
                  height: '80vh',
                  border: '2px solid #ddd',
                  borderRadius: '8px',
                }}
              />
            ) : (
              <img
                src={floorPlanURL}
                alt="Floor Plan"
                style={{
                  width: '100%',
                  height: 'auto',
                  marginTop: '10px',
                  border: '2px solid #ddd',
                  borderRadius: '8px',
                  boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.2)',
                }}
              />
            )
          ) : (
            <Typography variant="h6" color="error" align="center">
              No floor plan available.
            </Typography>
          )}
        </DialogContent>
      </Dialog>

      <Fab
        color="primary"
        aria-label="chat"
        onClick={() => setChatOpen(true)}
        sx={{position: 'fixed', bottom: 24, right: 24}}
      >
        <ChatIcon />
      </Fab>

      <Dialog
        open={chatOpen}
        onClose={() => setChatOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle sx={{display: 'flex', justifyContent: 'space-between'}}>
          Campus Chat Assistant
          <IconButton onClick={() => setChatOpen(false)}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 1,
              maxHeight: '50vh',
              overflowY: 'auto',
              mb: 2,
            }}
          >
            {messages.map((msg, i) => (
              <Box
                key={i}
                sx={{
                  alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                  background: msg.role === 'user' ? '#cceefc' : '#f3f3f3',
                  px: 2,
                  py: 1,
                  borderRadius: 2,
                  maxWidth: '75%',
                }}
              >
                <Typography variant="body2">{msg.content}</Typography>
              </Box>
            ))}
          </Box>

          <Box display="flex" gap={1}>
            <TextField
              fullWidth
              variant="outlined"
              size="small"
              placeholder="Ask me anything..."
              value={chatInput}
              onChange={e => setChatInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
              disabled={chatLoading}
            />
            <Button
              variant="contained"
              onClick={handleSendMessage}
              disabled={chatLoading}
            >
              Send
            </Button>
          </Box>
        </DialogContent>
      </Dialog>
    </Container>
  );
}

export default BuildingPage;
