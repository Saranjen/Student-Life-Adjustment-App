import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db, signOut } from "../Firebase/firebase";
import { doc, getDoc, deleteDoc } from "firebase/firestore";
import { onAuthStateChanged, deleteUser } from "firebase/auth";
import { Container, Typography, Box, CircularProgress, Paper, Button } from "@mui/material";
import ProfileDetails from "./profileDetails";

const Profile = () => {
  const navigate = useNavigate(); 

  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  const handleLogout = async () => {
    try {
      await signOut(auth); 
      navigate("/");
    } catch (error) {
      console.error("Error logging out:", error);
    }
  }

  const handleDeleteAccount = async () => {
    if (user === false) return;

    const confirmDelete = window.confirm("Are you sure you want to delete your account? This action cannot be undone.")

    if (confirmDelete === false) return;

    try {
      const response = await fetch("/api/deleteUser", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: user.email })
      });

      const result = await response.json();
      if (response.ok === false) throw new Error(result.error || "Failed to delete user from MySQL database.")
      
      await deleteDoc(doc(db, "users", user.uid));

      await deleteUser(user);

      alert("Your account has been deleted")

      navigate("/");
    } catch (error) {
      console.error("Error deleting account:", error);
      alert("Failed to delete account");
    }
  }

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
<<<<<<<<< Temporary merge branch 1
      <ProfileDetails
        userData={userData}
        userEmail={user.email}
        handleLogout={handleLogout}
        handleDeleteAccount={handleDeleteAccount}
      />       
=======
      
      <Paper elevation={3} sx={{ padding: 3, marginTop: 5 }}>
        <Typography variant="h4">Profile</Typography>
        <Box mt={2} mb={3}>
          <Typography variant="h6">Name: {userData?.firstName || "N/A"}</Typography>
          <Typography variant="h6">Username: {userData?.username || "N/A"}</Typography>
          <Typography variant="h6">Email: {user.email}</Typography>
        </Box>
        <Box display="flex" flexDirection="column" gap={1}>
          <Button variant="contained" color="primary" onClick={handleLogout}>
            Log Out
          </Button>
          <Button variant="contained" color="error" onClick={handleDeleteAccount}>
            Delete Account
          </Button>
        </Box>
      </Paper>
>>>>>>>>> Temporary merge branch 2
    </Container>
  );
};

export default Profile;
