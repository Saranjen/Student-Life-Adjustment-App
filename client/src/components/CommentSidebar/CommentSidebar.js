import React, { useState } from "react";
import { Grid, Paper, Typography, TextField, Button } from "@mui/material";

const CommentSidebar = ({ onToggle, isHidden }) => {
  const [comments, setComments] = useState([]);
  const [newHeading, setNewHeading] = useState("");  // Heading for the comment
  const [newComment, setNewComment] = useState("");  // Comment text

  const handleAddComment = () => {
    if (newHeading.trim() !== "" && newComment.trim() !== "") {
      setComments([...comments, { heading: newHeading, comment: newComment }]);
      setNewHeading("");  // Clear heading input
      setNewComment("");  // Clear comment input
    }
  };

  return (
    <Grid container direction="column" spacing={2}>
      {/* Hideable Sidebar */}
      {!isHidden && (
        <Grid item xs={12}>
          <Paper
            elevation={3}
            style={{
              height: "250%",
              padding: "16px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <Typography variant="h6" gutterBottom>
              Comments
            </Typography>

            {/* Display Comments */}
            <div style={{ flexGrow: 1, overflowY: "auto" }}>
              {comments.length === 0 ? (
                <Typography color="textSecondary">No comments yet.</Typography>
              ) : (
                comments.map((comment, index) => (
                  <Paper key={index} style={{ padding: "8px", marginBottom: "8px" }}>
                    <Typography variant="subtitle1" fontWeight="bold">{comment.heading}</Typography>
                    <Typography>{comment.comment}</Typography>
                  </Paper>
                ))
              )}
            </div>

            {/* Add Comment Section */}
            <div>
              <TextField
                fullWidth
                variant="outlined"
                placeholder="Enter title..."
                value={newHeading}
                onChange={(e) => setNewHeading(e.target.value)}
                style={{ marginBottom: "8px" }}
              />
              <TextField
                fullWidth
                variant="outlined"
                placeholder="Enter comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                multiline
                rows={4}
                style={{ marginBottom: "8px" }}
              />
              <Button
                fullWidth
                variant="contained"
                color="primary"
                onClick={handleAddComment}
              >
                Submit
              </Button>
            </div>
          </Paper>
        </Grid>
      )}
    </Grid>
  );
};

export default CommentSidebar;
