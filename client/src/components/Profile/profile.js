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
      <ProfileDetails
        userData={userData}
        userEmail={user.email}
        handleLogout={handleLogout}
        handleDeleteAccount={handleDeleteAccount}
      />       
    </Container>
  );
};

export default Profile;
