import React, {useEffect, useState} from 'react';
import {useNavigate} from 'react-router-dom';

import {
  AppBar, Toolbar, Typography, Button, Container, Dialog, DialogActions, 
  DialogContent, DialogTitle, TextField, Tabs, Tab, Box, Avatar, IconButton
} from "@mui/material";

import { auth, db, createUserWithEmailAndPassword, signInWithEmailAndPassword } from "../Firebase/firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";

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

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      if (authUser) {
        setUser(authUser);

        const userRef = doc(db, "users", authUser.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          setUserData(userSnap.data());
        }
      } else {
        setUser(null);
        setUserData(null);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleModalOpen = (type) => {
    setActiveTab(type ==="signUp" ? 1 : 0);
    setOpenModal(true);
  }
  const handleModalClose = () => setOpenModal(false);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleSignUpSubmit = async () => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        email,
        username,
        firstName,
        createdAt: new Date()
      });

      console.log("User signed up:", user);
      handleModalClose();

    } catch (error) {
      console.error("Error signing up", error.message);
    }
  };

  const handleLoginSubmit = async () => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      console.log("User logged in", userCredential.user);
    handleModalClose();

    } catch (error) {
      console.error("Error logging in:", error.message);
    }
  };

  const handleProfileClick = () => {
    if (user) {
      navigate("/profile");
    } else {
      setOpenModal(true);
    }
  };

  return (
    <div>
      <AppBar position="static">
        <Container>
          <Toolbar sx={{ display: 'flex', justifyContent: 'space-between', padding: 0}}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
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
              <Button color="inherit" onClick={() => navigate('/communications')} sx={{ ml: 2 }}>
                Communications
              </Button>
              <Button color="inherit" onClick={() => navigate('/group-study')} sx={{ ml: 2 }}>
                Group Study
              </Button>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Button color="inherit" onClick={() => handleModalOpen('login')}>
                Log In
              </Button>

              <Button color="inherit" onClick={() => handleModalOpen('signUp')} sx={{ ml: 2 }}>
                Sign Up
              </Button>
            </Box>

            <IconButton onClick={handleProfileClick}>
              {user ? (
                <Avatar sx={{ bgcolor: "#007bff"}}>
                  {userData?.firstName ? userData.firstName.charAt(0).toUpperCase() : "U"}
                </Avatar>
              ) : (
                <Avatar sx={{ bgcolor: "#ccc" }} /> // Default gray avatar for non-logged-in users
              )}
            </IconButton>
          </Toolbar>
        </Container>
      </AppBar>

      <Dialog open={openModal} onClose={handleModalClose}>
        <DialogTitle>{activeTab === 1 ? 'Sign Up' : 'Log In'}</DialogTitle>
        <DialogContent>
          <Box sx={{ width: '100%'}}>
            <Tabs value={activeTab} onChange={handleTabChange} centered>
              <Tab label="Log In"/>
              <Tab label="Sign Up"/>
            </Tabs>

            {/* Log In Tab */}
            {activeTab === 0 && (
              <Box>
                <TextField
                  label="Email Address"
                  type="email"
                  onChange={(e) => setEmail(e.target.value)}
                  fullWidth
                />
                <TextField
                  label="Password"
                  type="password"
                  onChange={(e) => setPassword(e.target.value)}
                  fullWidth
                />
                <Button onClick={handleLoginSubmit} color="primary">
                  Log In
                </Button>
              </Box>
            )}

            {/* Sign Up Tab */}
            {activeTab === 1 && (
              <Box>
                <TextField
                  label="Email Address"
                  type="email"
                  onChange={(e) => setEmail(e.target.value)}
                  fullWidth
                />
                <TextField
                  label="First Name"
                  type="text"
                  onChange={(e) => setFirstName(e.target.value)}
                  fullWidth
                />
                <TextField
                  label="Username"
                  type="text"
                  onChange={(e) => setUsername(e.target.value)}
                  fullWidth
                />
                <TextField
                  label="Password"
                  type="password"
                  onChange={(e) => setPassword(e.target.value)}
                  fullWidth
                />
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
