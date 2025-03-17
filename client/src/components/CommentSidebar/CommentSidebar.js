import React, { useState, useEffect } from "react";
import { Grid, Paper, Typography, TextField, Button, MenuItem, Select, InputLabel, FormControl } from "@mui/material";
import { doc, setDoc, getDocs, collection, query, where } from "firebase/firestore";
import { db } from "../Firebase/firebase";  // Make sure db is imported

const buildingData = {
  PAC: { acronym: "PAC", name: "Physical Activities Complex" },
  MC: { acronym: "MC", name: "Mathematics and Computer" },
  SCH: { acronym: "SCH", name: "South Campus Hall" },
  HH: { acronym: "HH", name: "Hagey Hall"},
  // Add all other building data here...
};

const CommentSidebar = ({ user, isHidden }) => {
  const [comments, setComments] = useState([]);
  const [newHeading, setNewHeading] = useState("");
  const [newComment, setNewComment] = useState("");
  const [selectedTag, setSelectedTag] = useState(""); // Tag selected for comment
  const [filterTag, setFilterTag] = useState(""); // Filter selected for viewing comments

  // Fetch comments from Firestore
  const fetchComments = async () => {
    const q = query(collection(db, "comments"));
    const querySnapshot = await getDocs(q);
    const fetchedComments = querySnapshot.docs.map(doc => doc.data());
    setComments(fetchedComments);
  };

  useEffect(() => {
    fetchComments();
  }, []);

  const handleAddComment = async () => {
    if (newHeading.trim() !== "" && newComment.trim() !== "") {
      if (!user) {
        alert("You need to log in to submit a comment.");
        return;
      }

      // Save the comment in Firestore
      const commentData = {
        heading: newHeading,
        comment: newComment,
        tag: selectedTag,
        userId: user.uid,
        username: user.displayName, // Assuming displayName is set
        timestamp: new Date(),
      };

      // Add comment to Firestore
      await setDoc(doc(db, "comments", new Date().toISOString()), commentData);

      // Update local state
      setComments([...comments, commentData]);
      setNewHeading("");
      setNewComment("");
      setSelectedTag(""); // Reset tag after adding comment
    }
  };

  const handleFilterChange = (event) => {
    setFilterTag(event.target.value);
  };

  return (
    <Grid container direction="column" spacing={2}>
      {!isHidden && (
        <Grid item xs={12}>
          <Paper
            elevation={3}
            style={{
              height: "300%",
              padding: "16px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <Typography variant="h6" gutterBottom>Comments</Typography>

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
              {comments.filter(
                (comment) => !filterTag || comment.tag === filterTag
              ).length === 0 ? (
                <Typography color="textSecondary">No comments yet.</Typography>
              ) : (
                comments
                  .filter((comment) => !filterTag || comment.tag === filterTag)
                  .map((comment, index) => (
                    <Paper key={index} style={{ padding: "8px", marginBottom: "8px" }}>
                      <Typography variant="subtitle1" fontWeight="bold">
                        {comment.heading}
                      </Typography>
                      <Typography>{comment.comment}</Typography>
                      <Typography variant="body2" color="textSecondary">
                        Tagged with: {buildingData[comment.tag]?.name || "Unknown"} <br />
                        By: {comment.username}
                      </Typography>
                    </Paper>
                  ))
              )}
            </div>

            {/* Add Comment Section */}
            {user ? (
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
                {/* Tag for the new comment */}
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
                >
                  Submit
                </Button>
              </div>
            ) : (
              <Typography color="textSecondary" style={{ marginTop: "16px" }}>
                Please log in to submit a comment.
              </Typography>
            )}
          </Paper>
        </Grid>
      )}
    </Grid>
  );
};

export default CommentSidebar;
