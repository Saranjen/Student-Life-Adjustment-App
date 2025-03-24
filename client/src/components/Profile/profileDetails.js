import React from "react";
import { Paper, Typography, Box, Button } from "@mui/material";

const ProfileDetails = ({userData, userEmail, handleLogout, handleDelete }) => {
    return (
        <Paper elevation={3} sx={{ padding: 3, marginTop: 5 }}>
            <Typography variant="h4">Profile</Typography>
                <Box mt={2} mb={3}>
                    <Typography variant="h6">Name: {userData?.firstName || "N/A"}</Typography>
                    <Typography variant="h6">Username: {userData?.username || "N/A"}</Typography>
                    <Typography variant="h6">Email: {userEmail}</Typography>
                </Box>
            <Button variant="contained" color="primary" onClick={handleLogout}>
                Log Out
            </Button>
            <Button variant="contained" color="primary" onClick={handleDelete}>
                Delete Account
            </Button>
        </Paper>
    );
};

export default React.memo(ProfileDetails);

