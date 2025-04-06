import React, { useState, useEffect } from "react";
import { Grid, Paper, Typography, TextField, Button, MenuItem, Select, InputLabel, FormControl } from "@mui/material";
import { withFirebase } from '../Firebase/context';
import { getAuth } from 'firebase/auth';

const buildingData = {
  PAC: { acronym: "PAC", name: "Physical Activities Complex" },
  MC: { acronym: "MC", name: "Mathematics and Computer" },
  SCH: { acronym: "SCH", name: "South Campus Hall" },
  HH: { acronym: "HH", name: "Hagey Hall"},
  // Add all other building data here...
};

const CommentSidebar = ({ onToggle, isHidden, firebase }) => {
  const [comments, setComments] = useState([]);
  const [newHeading, setNewHeading] = useState("");
  const [newComment, setNewComment] = useState("");
  const [selectedTag, setSelectedTag] = useState("");
  const [filterTag, setFilterTag] = useState("");
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const auth = getAuth();
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setCurrentUser(user);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (filterTag) {
      fetchComments(filterTag);
    }
  }, [filterTag]);

  const fetchComments = async (buildingAcronym) => {
    try {
      const response = await fetch(`/api/getBuildingComments/${buildingAcronym}`);
      const data = await response.json();
      if (response.ok) {
        setComments(data.comments);
      } else {
        console.error('Error fetching comments:', data.error);
      }
    } catch (error) {
      console.error('Error fetching comments:', error);
    }
  };

  const handleAddComment = async () => {
    if (!currentUser) {
      alert('Please sign in to post comments');
      return;
    }
    
    if (newHeading.trim() !== "" && newComment.trim() !== "" && selectedTag) {
      try {
        const token = await currentUser.getIdToken();
        const response = await fetch('/api/addBuildingComment', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            buildingAcronym: selectedTag,
            heading: newHeading,
            comment: newComment
          })
        });
        
        if (response.ok) {
          const data = await response.json();
          // Add the new comment to the local state
          setComments([{
            commentId: data.commentId,
            buildingAcronym: selectedTag,
            userId: currentUser.uid,
            username: currentUser.email,
            userDisplayName: currentUser.displayName || currentUser.email,
            heading: newHeading,
            comment: newComment,
            createdAt: new Date().toISOString()
          }, ...comments]);
          
          setNewHeading("");
          setNewComment("");
          setSelectedTag("");
        } else {
          const errorData = await response.json();
          console.error('Error adding comment:', errorData.error);
          alert('Failed to add comment');
        }
      } catch (error) {
        console.error('Error adding comment:', error);
        alert('Failed to add comment');
      }
    }
  };

  const handleFilterChange = (event) => {
    setFilterTag(event.target.value);
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <Grid container direction="column" spacing={2}>
      {!isHidden && (
        <Grid item xs={12}>
          <Paper
            elevation={3}
            style={{
              height: "189%",
              padding: "16px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <Typography variant="h6" gutterBottom>
              Comments
            </Typography>

            {/* Filter Section */}
            <FormControl fullWidth style={{ marginBottom: "16px" }}>
              <InputLabel>Filter by Building</InputLabel>
              <Select
                value={filterTag}
                onChange={handleFilterChange}
                label="Filter by Building"
              >
                <MenuItem value="">All Buildings</MenuItem>
                {Object.keys(buildingData).map((acronym) => (
                  <MenuItem key={acronym} value={acronym}>
                    {buildingData[acronym].name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Display Comments */}
            <div style={{ flexGrow: 1, overflowY: "auto" }}>
              {comments.length === 0 ? (
                <Typography color="textSecondary">No comments yet.</Typography>
              ) : (
                comments.map((comment) => (
                  <Paper key={comment.commentId} style={{ padding: "8px", marginBottom: "8px" }}>
                    <Typography variant="subtitle1" fontWeight="bold">
                      {comment.heading}
                    </Typography>
                    <Typography>{comment.comment}</Typography>
                    <Typography variant="body2" color="textSecondary">
                      Posted by: {comment.userDisplayName}
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      {new Date(comment.createdAt).toLocaleString()}
                    </Typography>
                    <Typography variant="caption" display="block" color="textSecondary">
                      Tagged with: {buildingData[comment.buildingAcronym]?.name || "Unknown"}
                    </Typography>
                  </Paper>
                ))
              )}
            </div>

            {/* Add Comment Section */}
            {currentUser ? (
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
                <FormControl fullWidth style={{ marginBottom: "8px" }}>
                  <InputLabel>Tag Building</InputLabel>
                  <Select
                    value={selectedTag}
                    onChange={(e) => setSelectedTag(e.target.value)}
                    label="Tag Building"
                  >
                    {Object.keys(buildingData).map((acronym) => (
                      <MenuItem key={acronym} value={acronym}>
                        {buildingData[acronym].name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <Button
                  fullWidth
                  variant="contained"
                  color="primary"
                  onClick={handleAddComment}
                  disabled={!newHeading || !newComment || !selectedTag}
                >
                  Submit
                </Button>
              </div>
            ) : (
              <Typography variant="body1" style={{ textAlign: 'center', marginTop: '16px' }}>
                Please sign in to post comments
              </Typography>
            )}
          </Paper>
        </Grid>
      )}
    </Grid>
  );
};

export default withFirebase(CommentSidebar);