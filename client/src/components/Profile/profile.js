import React, { useEffect, useState } from "react";
import { auth, db } from "../Firebase/firebase";
import { doc, getDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { Container, Typography, Box, CircularProgress, Paper } from "@mui/material";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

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
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <Container>
        <CircularProgress />
      </Container>
    );
  }

  if (!user) {
    return (
      <Container>
        <Typography variant="h5">Please log in to view your profile.</Typography>
      </Container>
    );
  }

  return (
    <Container>
      <Paper elevation={3} sx={{ padding: 3, marginTop: 5 }}>
        <Typography variant="h4">Profile</Typography>
        <Box mt={2}>
          <Typography variant="h6">Name: {userData?.firstName || "N/A"}</Typography>
          <Typography variant="h6">Username: {userData?.username || "N/A"}</Typography>
          <Typography variant="h6">Email: {user.email}</Typography>
        </Box>
      </Paper>
    </Container>
  );
};

export default Profile;
