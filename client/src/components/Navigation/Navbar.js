import React, {useEffect, useState} from 'react';
import {useParams, useNavigate} from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Tabs,
  Tab,
  Box,
  Avatar,
  IconButton,
} from '@mui/material';

import {
  auth,
  db,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from '../Firebase/firebase';
import {onAuthStateChanged, signOut} from 'firebase/auth';
import {doc, setDoc, getDoc} from 'firebase/firestore';


const Navbar = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [openModal, setOpenModal] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [firstName, setFirstName] = useState('');
  const [password, setPassword] = useState('');

  const [loginError, setLoginError] = useState("");
  const [signUpError, setSignUpError] = useState("")

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async currentUser => {
      setUser(currentUser);

      if (currentUser) {
        const userRef = doc(db, 'users', currentUser.uid);
        const userSnap = await getDoc(userRef);

        if (userSnap.exists()) {
          setUserData(userSnap.data());
        }
      } else {
        setUserData(null);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleModalOpen = type => {
    setActiveTab(type === 'signUp' ? 1 : 0);
    setOpenModal(true);
  };
  const handleModalClose = () => { 
    setOpenModal(false);
    setLoginError("");
    setSignUpError("");
  }

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
    setLoginError("");
    setSignUpError("");

  };

  const handleSignUpSubmit = async () => {
    try {
      setSignUpError("");

      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password,
      );
      const user = userCredential.user;

      // Save user details in Firestore
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        email,
        username,
        firstName,
        createdAt: new Date(),
      });

      // Now store the user in your SQL table by calling the API endpoint
      await fetch('/api/createUser', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          firstName, // or use a field like Name
          username,
          email,
          uid: user.uid, // Optionally pass uid if needed
        }),
      });

      console.log('User signed up:', user);
      handleModalClose();
    } catch (error) {
      console.error('Error signing up', error.message);

      if (error.code === "auth/email-already-in-use") {
        setSignUpError("Email already in use.");
      } else {
        setSignUpError("Error signing up. Please try again.")
      }
    }
  };

  const handleLoginSubmit = async () => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      console.log('User logged in', userCredential.user);
      handleModalClose();
    } catch (error) {
      console.error('Error logging in:', error.message);
      setLoginError("Invalid email and password combination. Please try again.");
    }
  };

  const handleProfileClick = () => {
    if (user) {
      navigate('/profile');
    } else {
      setOpenModal(true);
    }
  };

  return (
    <div>
      <AppBar position="static">
        <Container>
          <Toolbar
            sx={{display: 'flex', justifyContent: 'space-between', padding: 0}}
          >
            <Box sx={{display: 'flex', alignItems: 'center'}}>
              <Typography
                variant="h6"
                sx={{flexGrow: 1, cursor: 'pointer'}}
                onClick={() => navigate('/')}
              >
                NavigateUW
              </Typography>

              {/* Navigation Buttons */}
              <Button color="inherit" onClick={() => navigate('/')}>
                Home
              </Button>
              <Button
                color="inherit"
                onClick={() => navigate('/communications')}
                sx={{ml: 2}}
              >
                Communications
              </Button>
              <Button
                color="inherit"
                onClick={() => navigate('/group-study')}
                sx={{ml: 2}}
              >
                Group Study
              </Button>
              <Button
                color="inherit"
                onClick={() => navigate('/calendar')}
                sx={{ml: 2}}
              >
                My Schedule
              </Button>
            </Box>

            <Box sx={{display: 'flex', alignItems: 'center'}}>
              <Button color="inherit" onClick={() => handleModalOpen('login')}>
                Log In
              </Button>
              <Button
                color="inherit"
                onClick={() => handleModalOpen('signUp')}
                sx={{ml: 2}}
              >
                Sign Up
              </Button>
            </Box>

            <IconButton onClick={handleProfileClick}>
              {user ? (
                <Avatar sx={{bgcolor: '#007bff'}}>
                  {userData?.firstName
                    ? userData.firstName.charAt(0).toUpperCase()
                    : '.'}
                </Avatar>
              ) : (
                <Avatar sx={{bgcolor: '#ccc'}} />
              )}
            </IconButton>
          </Toolbar>
        </Container>
      </AppBar>

      <Dialog open={openModal} onClose={handleModalClose}>
        <DialogTitle>{activeTab === 1 ? 'Sign Up' : 'Log In'}</DialogTitle>
        <DialogContent>
          <Box sx={{width: '500px'}}>
            <Tabs value={activeTab} onChange={handleTabChange} centered>
              <Tab label="Log In" />
              <Tab label="Sign Up" />
            </Tabs>

            {activeTab === 0 && (
              <Box>
                <TextField
                  label="Email Address"
                  type="email"
                  onChange={e => setEmail(e.target.value)}
                  fullWidth
                />
                <TextField
                  label="Password"
                  type="password"
                  onChange={e => setPassword(e.target.value)}
                  fullWidth
                />

                <Typography color="error" sx={{ mt: 1, minHeight:"24px", visibility: loginError ? "visible" : "hidden" }}>
                  {loginError || "Placeholder"}
                </Typography>

                <Button onClick={handleLoginSubmit} color="primary">
                  Log In
                </Button>
              </Box>
            )}

            {activeTab === 1 && (
              <Box>
                <TextField
                  label="Email Address"
                  type="email"
                  onChange={e => setEmail(e.target.value)}
                  fullWidth
                />
                <TextField
                  label="First Name"
                  type="text"
                  onChange={e => setFirstName(e.target.value)}
                  fullWidth
                />
                <TextField
                  label="Username"
                  type="text"
                  onChange={e => setUsername(e.target.value)}
                  fullWidth
                />
                <TextField
                  label="Password"
                  type="password"
                  onChange={e => setPassword(e.target.value)}
                  fullWidth
                />

                <Typography color="error" sx={{ mt: 1, minHeight:"24px", visibility: signUpError ? "visible" : "hidden" }}>
                  {signUpError || "Placeholder"}   
                </Typography>

                <Button onClick={handleSignUpSubmit} color="primary">
                  Sign Up
                </Button>
              </Box>
            )}
          </Box>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Navbar;
