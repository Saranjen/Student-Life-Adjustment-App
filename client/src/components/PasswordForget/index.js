import { useState } from "react";
import { getAuth, sendPasswordResetEmail } from "firebase/auth";
import { Dialog, DialogTitle, DialogContent, TextField, Button, Typography } from "@mui/material";
import { typography } from "@mui/system";

const ForgotPassWordModal = ({ open, onClose }) => {
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [isError, setIsError] = useState(false);

    const handleResetPassword = async () => {
        if (!email) {
            setIsError(true);
            setMessage("Please enter your email");
            return
        }

        const auth = getAuth();
        try { 
            await sendPasswordResetEmail(auth, email);
            setIsError(false);
            setMessage("Password reset email sent.");
        } catch (error) {
            setIsError(true);
            setMessage("error: " + error.message);
        }

        
    };

    const handleClose = () => {
        onClose();
        setEmail("");
        setMessage("");
        setIsError(false);
    };

    return (
        <Dialog open={open} onClose = {handleClose}>
            <DialogTitle>Reset Password</DialogTitle>
            <DialogContent>
                <TextField
                    label="Email"
                    fullWidth
                    style={{ marginTop: "10px "}}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
                <Button
                    variant="contained"
                    onClick={handleResetPassword}
                    style={{ marginTop: "10px" }}
                >
                    Sent Password Reset Email
                </Button>
                {message && <Typography variant="body2" color= {isError ? "error" : "primary"}>{message}</Typography>}
            </DialogContent>
        </Dialog>
    )
};

export default ForgotPassWordModal