// src/Navigation/Navbar.js
import React, {useEffect, useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Container,
  Dialog,
  DialogContent,
  DialogTitle,
  TextField,
  Tabs,
  Tab,
  Box,
  Avatar,
  IconButton,
} from '@mui/material';

import {useSelector, useDispatch} from 'react-redux';
import {setUser, clearUser} from '../../store/UserSlice';

import {
  auth,
  db,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from '../Firebase/firebase';
import {onAuthStateChanged} from 'firebase/auth';
import {doc, setDoc, getDoc} from 'firebase/firestore';

import ForgotPassWordModal from '../PasswordForget';

const Navbar = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // userData is stored in Redux
  const userData = useSelector(state => state.user.userData);

  // local state just for the "user" object from Firebase
  const [user, setUserState] = useState(null);

  // Modal states
  const [openModal, setOpenModal] = useState(false);
  const [activeTab, setActiveTab] = useState(0);

  // Form fields
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [firstName, setFirstName] = useState('');
  const [password, setPassword] = useState('');

  const [loginError, setLoginError] = useState('');
  const [signUpError, setSignUpError] = useState('');

  const [forgotPaswordOpen, setForgotPasswordOpen] = useState(false);

  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async currentUser => {
      setUserState(currentUser);

      if (currentUser) {
        setIsLoggedIn(true);
        // Retrieve Firestore data
        const userRef = doc(db, 'users', currentUser.uid);
        const userSnap = await getDoc(userRef);

        if (userSnap.exists()) {
          const fetchedData = userSnap.data();
          // Dispatch to Redux
          dispatch(setUser(fetchedData));
        }
      } else {
        // Clear user data in Redux
        setIsLoggedIn(false);
        dispatch(clearUser());
      }
    });

    return () => unsubscribe();
  }, [dispatch]);

  const handleModalOpen = type => {
    setActiveTab(type === 'signUp' ? 1 : 0);
    setOpenModal(true);
  };
  const handleModalClose = () => {
    setOpenModal(false);
    setLoginError('');
    setSignUpError('');
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
    setLoginError('');
    setSignUpError('');
  };

  const handleSignUpSubmit = async () => {
    try {
      setSignUpError('');

      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password,
      );
      const user = userCredential.user;

      // Build the user data object
      const newUserData = {
        uid: user.uid,
        email,
        username,
        firstName,
        createdAt: new Date(),
      };

      // Save user details in Firestore
      await setDoc(doc(db, 'users', user.uid), newUserData);

      // Optionally store user in SQL
      await fetch('/api/createUser', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          firstName,
          username,
          email,
          uid: user.uid,
        }),
      });

      console.log('User signed up:', user);

      // Update Redux store
      dispatch(setUser(newUserData));

      handleModalClose();
    } catch (error) {
      console.error('Error signing up', error.message);

      if (error.code === 'auth/email-already-in-use') {
        setSignUpError('Email already in use.');
      } else {
        setSignUpError('Error signing up. Please try again.');
      }
    }
  };

  const handleLoginSubmit = async () => {
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password,
      );
      console.log('User logged in', userCredential.user);
      handleModalClose();
    } catch (error) {
      console.error('Error logging in:', error.message);
      setLoginError(
        'Invalid email and password combination. Please try again.',
      );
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
              <Button
                color="inherit"
                onClick={() => navigate('/contact-us')}
                sx={{ml: 2}}
              >
                Contact Us
              </Button>
            </Box>

            <Box sx={{display: 'flex', alignItems: 'center'}}>
              {!isLoggedIn ?  (
                <>
                <Button color="inherit" onClick={() => handleModalOpen('login')}>
                  Log In
                </Button>
                <Button color="inherit" onClick={() => handleModalOpen('signUp')} sx={{ml: 2}}>
                  Sign Up
                </Button>
              </>
              ) : (
                <Typography>You are already logged in</Typography>
              )}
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

      {/* Modal */}
      <Dialog open={openModal} onClose={handleModalClose}>
        <DialogTitle>
          {activeTab === 1 ? 'Sign Up for NavigateUW' : 'Log In to NavigateUW'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{width: '500px'}}>
            <Tabs value={activeTab} onChange={handleTabChange} centered>
              <Tab label="Log In" />
              <Tab label="Sign Up" />
            </Tabs>

            {/* Login Tab */}
            {activeTab === 0 && (
              <Box>
                <TextField
                  sx={{mt: 2}}
                  label="Email Address"
                  type="email"
                  onChange={e => setEmail(e.target.value)}
                  fullWidth
                />
                <TextField
                  sx={{mt: 2}}
                  label="Password"
                  type="password"
                  onChange={e => setPassword(e.target.value)}
                  fullWidth
                />

                <Typography
                  color="error"
                  sx={{
                    mt: 1,
                    minHeight: '24px',
                    visibility: loginError ? 'visible' : 'hidden',
                  }}
                >
                  {loginError || 'Placeholder'}
                </Typography>

                <Button
                  onClick={handleLoginSubmit}
                  data-cy="submit-btn"
                  color="primary"
                >
                  Log In
                </Button>
                <Button
                  onClick={() => setForgotPasswordOpen(true)}
                  color="primary"
                >
                  Forgot Password?
                </Button>
                <ForgotPassWordModal
                  open={forgotPaswordOpen}
                  onClose={() => setForgotPasswordOpen(false)}
                />
              </Box>
            )}

            {/* Sign Up Tab */}
            {activeTab === 1 && (
              <Box>
                <TextField
                  sx={{mt: 2}}
                  label="Email Address"
                  type="email"
                  onChange={e => setEmail(e.target.value)}
                  fullWidth
                />
                <TextField
                  sx={{mt: 2}}
                  label="First Name"
                  type="text"
                  onChange={e => setFirstName(e.target.value)}
                  fullWidth
                />
                <TextField
                  sx={{mt: 2}}
                  label="Username"
                  type="text"
                  onChange={e => setUsername(e.target.value)}
                  fullWidth
                />
                <TextField
                  sx={{mt: 2}}
                  label="Password"
                  type="password"
                  onChange={e => setPassword(e.target.value)}
                  fullWidth
                />

                <Typography
                  color="error"
                  sx={{
                    mt: 1,
                    minHeight: '24px',
                    visibility: signUpError ? 'visible' : 'hidden',
                  }}
                >
                  {signUpError || 'Placeholder'}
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
