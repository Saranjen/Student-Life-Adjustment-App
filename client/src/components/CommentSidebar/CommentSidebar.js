import React, { useState } from "react";
import { Grid, Paper, Typography, TextField, Button, MenuItem, Select, InputLabel, FormControl } from "@mui/material";

const buildingData = {
  PAC: { acronym: "PAC", name: "Physical Activities Complex" },
  MC: { acronym: "MC", name: "Mathematics and Computer" },
  SCH: { acronym: "SCH", name: "South Campus Hall" },
  HH: { acronym: "HH", name: "Hagey Hall"},
  // Add all other building data here...
};

const CommentSidebar = ({ onToggle, isHidden }) => {
  const [comments, setComments] = useState([]);
  const [newHeading, setNewHeading] = useState("");
  const [newComment, setNewComment] = useState("");
  const [selectedTag, setSelectedTag] = useState(""); // Tag selected for comment
  const [filterTag, setFilterTag] = useState(""); // Filter selected for viewing comments

  const handleAddComment = () => {
    if (newHeading.trim() !== "" && newComment.trim() !== "") {
      setComments([
        ...comments,
        { heading: newHeading, comment: newComment, tag: selectedTag }
      ]);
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

            {/* Display Comments based on filter */}
            <div style={{ flexGrow: 1, overflowY: "auto" }}>
              {comments.filter(
                (comment) =>
                  !filterTag || comment.tag === filterTag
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
                        Tagged with: {buildingData[comment.tag]?.name || "Unknown"}
                      </Typography>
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
          </Paper>
        </Grid>
      )}
    </Grid>
  );
};

export default CommentSidebar;
