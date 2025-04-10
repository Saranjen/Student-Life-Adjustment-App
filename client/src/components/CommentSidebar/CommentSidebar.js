import React, { useState, useEffect } from "react";
import {
  Grid,
  Paper,
  Typography,
  TextField,
  Button,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  IconButton,
  CircularProgress,
  Snackbar,
  Alert,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle
} from "@mui/material";
import { Edit, Delete } from "@mui/icons-material";
import { withFirebase } from '../Firebase/context';
import { getAuth } from 'firebase/auth';

const buildingData = {
  AL: { acronym: "AL", name: "Arts Lecture Hall" },
  BMH: { acronym: "BMH", name: "B.C. Matthews Hall" },
  C2: { acronym: "C2", name: "Chemistry 2" },
  DC: { acronym: "DC", name: "Davis Centre" },
  Dp: { acronym: "DP", name: "Dana Porter Library" },
  E5: { acronym: "E5", name: "Engineering 5" },
  E6: { acronym: "E6", name: "Engineering 6" },
  E7: { acronym: "E7", name: "Engineering 7" },
  EIT: { acronym: "EIT", name: "Centre for Environmental & Information Technology" },
  HH: { acronym: "HH", name: "Hagey Hall" },
  MC: { acronym: "MC", name: "Mathematics and Computer" },
  PAC: { acronym: "PAC", name: "Physical Activities Complex"},
  SCH: { acronym: "SCH", name: "South Campus Hall" },
  STC: { acronym: "STC", name: "Science Teaching Complex" },
  TC: { acronym: "TC", name: "William M. Tatham Centre" },
};

const CommentSidebar = ({ onToggle, isHidden, firebase }) => {
  const [comments, setComments] = useState([]);
  const [newHeading, setNewHeading] = useState("");
  const [newComment, setNewComment] = useState("");
  const [selectedTag, setSelectedTag] = useState("");
  const [filterTag, setFilterTag] = useState("ALL");
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editHeading, setEditHeading] = useState("");
  const [editComment, setEditComment] = useState("");
  const [isFetching, setIsFetching] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success"
  });
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [commentToDelete, setCommentToDelete] = useState(null);

  // Initialize auth and load comments
  useEffect(() => {
    const auth = getAuth();
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      setCurrentUser(user);
      setLoading(false);
      
      // Load comments after auth state is determined
      if (filterTag) {
        await fetchComments(filterTag);
      }
    });

    return () => unsubscribe();
  }, []);

  // Load comments when filter changes
  const fetchComments = async () => {
    console.log("Fetching comments for", filterTag);
  
    try {
      // Choose the correct endpoint based on filterTag
      const endpoint = filterTag && filterTag !== "ALL"
      ? `/api/getBuildingComments/${filterTag}`
      : `/api/getAllBuildingComments`;
  
      const response = await fetch(endpoint);
  
      console.log('Raw response:', response);
      const data = await response.json();
      console.log('Parsed data:', data);
  
      if (!response.ok) throw new Error(data.error || 'Failed to fetch');
  
      const receivedComments = Array.isArray(data.comments) ? data.comments : [];
      console.log('Comments to set:', receivedComments);
  
      setComments(receivedComments);
    } catch (error) {
      console.error('Fetch error:', error);
      setComments([]); // Clear on error
    }
  };
  
  // Add this useEffect
  useEffect(() => {
    if (!comments.length && filterTag) {
      fetchComments();
    }
  }, []);
  
  useEffect(() => {
    if (filterTag) {
      fetchComments();
    }
  }, [filterTag, currentUser?.uid]); // Add currentUser to dependencies

  const handleAddComment = async () => {
    if (!currentUser) {
      showSnackbar('Please sign in to post comments', 'warning');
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
          const newCommentObj = {
            commentId: data.commentId,
            buildingAcronym: selectedTag,
            userId: currentUser.uid,
            username: data.username,
            userDisplayName: data.userDisplayName,
            heading: newHeading,
            comment: newComment,
            createdAt: new Date().toISOString(),
            updatedAt: null
          };
          
          setComments([newCommentObj, ...comments]);
          setNewHeading("");
          setNewComment("");
          setSelectedTag("");
          showSnackbar('Comment added successfully', 'success');
        } else {
          const errorData = await response.json();
          console.error('Error adding comment:', errorData.error);
          showSnackbar('Failed to add comment', 'error');
        }
      } catch (error) {
        console.error('Error adding comment:', error);
        showSnackbar('Failed to add comment', 'error');
      }
    }
  };

  const confirmDelete = (commentId) => {
    setCommentToDelete(commentId);
    setDeleteDialogOpen(true);
  };

  const handleDeleteComment = async () => {
    if (!currentUser || !commentToDelete) {
      setDeleteDialogOpen(false);
      return;
    }
    
    try {
      const token = await currentUser.getIdToken();
      const response = await fetch(`/api/deleteBuildingComment/${commentToDelete}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        setComments(comments.filter(comment => comment.commentId !== commentToDelete));
        showSnackbar('Comment deleted successfully', 'success');
      } else {
        const errorData = await response.json();
        console.error('Error deleting comment:', errorData.error);
        showSnackbar('Failed to delete comment', 'error');
      }
    } catch (error) {
      console.error('Error deleting comment:', error);
      showSnackbar('Failed to delete comment', 'error');
    } finally {
      setDeleteDialogOpen(false);
      setCommentToDelete(null);
    }
  };

  const startEditing = (comment) => {
    setEditingCommentId(comment.commentId);
    setEditHeading(comment.heading);
    setEditComment(comment.comment);
  };

  const cancelEditing = () => {
    setEditingCommentId(null);
    setEditHeading("");
    setEditComment("");
  };

  const handleUpdateComment = async () => {
    console.log("update")
    if (!currentUser || !editingCommentId) return;
    
    console.log("made it past")
    try {
      const token = await currentUser.getIdToken();
      const response = await fetch(`/api/updateBuildingComment/${editingCommentId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          heading: editHeading,
          comment: editComment
        })
      });
      
      if (response.ok) {
        setComments(comments.map(comment => 
          comment.commentId === editingCommentId 
            ? { 
                ...comment, 
                heading: editHeading, 
                comment: editComment,
                updatedAt: new Date().toISOString()
              }
            : comment
        ));
        cancelEditing();
        showSnackbar('Comment updated successfully', 'success');
      } else {
        const errorData = await response.json();
        console.error('Error updating comment:', errorData.error);
        showSnackbar('Failed to update comment', 'error');
      }
    } catch (error) {
      console.error('Error updating comment:', error);
      showSnackbar('Failed to update comment', 'error');
    }
  };

  const showSnackbar = (message, severity) => {
    setSnackbar({
      open: true,
      message,
      severity
    });
  };

  const handleCloseSnackbar = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  if (loading) {
    return (
      <Grid container justifyContent="center" alignItems="center" style={{ height: '100vh' }}>
        <CircularProgress />
      </Grid>
    );
  }

  return (
    <Grid container direction="column" spacing={2}>
      {!isHidden && (
        <Grid item xs={12}>
          <Paper
            elevation={3}
            style={{
              height: "90vh",
              padding: "16px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <Typography variant="h6" gutterBottom>
              Comments
            </Typography>

            <FormControl fullWidth style={{ marginBottom: "16px" }}>
              <InputLabel>Filter by Building</InputLabel>
              <Select
                value={filterTag}
                onChange={(e) => setFilterTag(e.target.value)}
                label="Filter by Building"
                MenuProps={{
                  PaperProps: {style: {maxHeight: 300}}
                }}
              >
                <MenuItem value="ALL">All Buildings</MenuItem>
                {Object.keys(buildingData).map((acronym) => (
                  <MenuItem key={acronym} value={acronym}>
                    {buildingData[acronym].name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <div style={{ flexGrow: 1, overflowY: "auto", marginBottom: "16px" }}>
              {isFetching && comments.length === 0 ? (
                <Grid container justifyContent="center" style={{ padding: '20px' }}>
                  <CircularProgress />
                </Grid>
              ) : comments.length === 0 ? (
                <Typography color="textSecondary">
                  {comments.length === 0
                  ? (filterTag === "" 
                      ? "No comments to show across all buildings."
                      : "No comments for this building yet.")
                  : null}
                </Typography>
              ) : (
                comments.map((comment) => (
                  <Paper key={comment.commentId} style={{ padding: "8px", marginBottom: "8px" }}>
                    {editingCommentId === comment.commentId ? (
                      <div>
                        <TextField
                          fullWidth
                          variant="outlined"
                          value={editHeading}
                          onChange={(e) => setEditHeading(e.target.value)}
                          style={{ marginBottom: "8px" }}
                        />
                        <TextField
                          fullWidth
                          variant="outlined"
                          value={editComment}
                          onChange={(e) => setEditComment(e.target.value)}
                          multiline
                          rows={4}
                          style={{ marginBottom: "8px" }}
                        />
                        <Button
                          variant="contained"
                          color="primary"
                          onClick={handleUpdateComment}
                          style={{ marginRight: "8px" }}
                          disabled={!editHeading || !editComment}
                        >
                          Save
                        </Button>
                        <Button
                          variant="outlined"
                          onClick={cancelEditing}
                        >
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <div>
                        <Typography variant="subtitle1" fontWeight="bold">
                          {comment.heading}
                        </Typography>
                        <Typography>{comment.comment}</Typography>
                        <Typography variant="body2" color="textSecondary">
                          Posted by: {comment.userDisplayName}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          {new Date(comment.createdAt).toLocaleString()}
                          {comment.updatedAt && (
                            <span> (edited {new Date(comment.updatedAt).toLocaleString()})</span>
                          )}
                        </Typography>
                        <Typography variant="caption" display="block" color="textSecondary">
                          Tagged with: {buildingData[comment.buildingAcronym]?.name || "Unknown"}
                        </Typography>
                        
                        {currentUser && currentUser.uid === comment.userId && (
                          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
                            <IconButton
                              size="small"
                              onClick={() => startEditing(comment)}
                            >
                              <Edit fontSize="small" />
                            </IconButton>
                            <IconButton
                              size="small"
                              onClick={() => confirmDelete(comment.commentId)}
                            >
                              <Delete fontSize="small" />
                            </IconButton>
                          </div>
                        )}
                      </div>
                    )}
                  </Paper>
                ))
              )}
            </div>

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

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity}>
          {snackbar.message}
        </Alert>
      </Snackbar>

      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
      >
        <DialogTitle>Delete Comment</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this comment? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleDeleteComment} color="error">Delete</Button>
        </DialogActions>
      </Dialog>
    </Grid>
  );
};

export default withFirebase(CommentSidebar);