import "dotenv/config";
import mysql from "mysql";
import config from "./config.js";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import bodyParser from "body-parser";
import cors from "cors";
import admin from "firebase-admin";
import { getFirestore } from "firebase-admin/firestore";
import serviceAccount from './serviceAccountKey.json' with { type: 'json' };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 5001;

// Middleware setup
app.use(bodyParser.json({ limit: "50mb" }));
app.use(bodyParser.urlencoded({ extended: true, limit: "50mb" }));
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE']
}));

app.use(express.static(path.join(__dirname, "client/build")));

// Initialize Firebase Admin
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: process.env.FIREBASE_DATABASE_URL
  });
}

const db = getFirestore();

// Create MySQL connection pool
const pool = mysql.createPool({
  ...config,
  connectionLimit: 10,
  waitForConnections: true,
  queueLimit: 0
});

// Middleware to verify Firebase token
const verifyToken = async (req, res, next) => {
  const token = req.headers.authorization?.split('Bearer ')[1];
  
  if (!token) {
    return res.status(401).json({ 
      success: false,
      error: 'Authorization token required' 
    });
  }

  try {
    const decodedToken = await admin.auth().verifyIdToken(token);
    req.user = {
      uid: decodedToken.uid,
      email: decodedToken.email || null,
      name: decodedToken.name || null
    };
    next();
  } catch (error) {
    console.error('Token verification error:', error);
    return res.status(401).json({ 
      success: false,
      error: 'Invalid or expired token' 
    });
  }
};

// User settings endpoints
app.post("/api/loadUserSettings", (req, res) => {
  const { userID } = req.body;
  const sql = `SELECT mode FROM user WHERE userID = ?`;
  
  pool.query(sql, [userID], (error, results) => {
    if (error) {
      console.error(error.message);
      return res.status(500).send({ error: error.message });
    }
    res.send({ express: JSON.stringify(results) });
  });
});

// Building info endpoints
app.post("/api/getBuildingInfo", (req, res) => {
  const sql = `
    SELECT 
      b.acronym,
      b.name,
      b.faculty,
      b.pictureLink,
      (
        SELECT JSON_ARRAYAGG(bf.feature)
        FROM building_features bf
        WHERE bf.building_acronym = b.acronym
      ) AS features,
      (
        SELECT JSON_ARRAYAGG(
          JSON_OBJECT(
            'id', f.id,
            'floor_number', f.floor_number,
            'floor_name', f.floor_name,
            'floor_path', f.floor_path,
            'floorplan_link', f.floorplan_link
          )
        )
        FROM building_floors f
        WHERE f.building_acronym = b.acronym
      ) AS floors
    FROM buildings b;
  `;

  pool.query(sql, (error, results) => {
    if (error) {
      console.error("Error fetching building info:", error.message);
      return res.status(500).send({ error: error.message });
    }

    const parsedResults = results.map((row) => {
      if (typeof row.features === "string") {
        try {
          row.features = JSON.parse(row.features);
        } catch (e) {
          row.features = [];
        }
      }
      if (typeof row.floors === "string") {
        try {
          row.floors = JSON.parse(row.floors);
        } catch (e) {
          row.floors = [];
        }
      }
      return row;
    });

    res.send({ buildings: parsedResults });
  });
});

// Comment endpoints
app.get('/api/getBuildingComments/:buildingAcronym', async (req, res) => {
    const { buildingAcronym } = req.params;

  const connection = mysql.createConnection(config);

  const sql = `
    SELECT commentId, buildingAcronym, userId, username, userDisplayName,
           heading, comment, createdAt, updatedAt
    FROM BuildingComments
    WHERE buildingAcronym = ?
    ORDER BY createdAt DESC
  `;

  connection.query(sql, [buildingAcronym], (err, results) => {
    if (err) {
      console.error("Error fetching comments:", err.message);
      return res.status(500).json({
        error: "Failed to fetch comments",
        details: err.message
      });
    }

    res.status(200).json({ comments: results });
  });

  connection.end();
  });

  app.get('/api/getAllBuildingComments', (req, res) => {
    const connection = mysql.createConnection(config);
  
    const sql = `
      SELECT commentId, buildingAcronym, userId, username, userDisplayName,
             heading, comment, createdAt, updatedAt
      FROM BuildingComments
      ORDER BY createdAt DESC
    `;
  
    connection.query(sql, (err, results) => {
      if (err) {
        console.error("Error fetching all comments:", err.message);
        return res.status(500).json({ error: "Failed to fetch comments" });
      }
  
      res.status(200).json({ comments: results });
    });
  
    connection.end();
  });

  app.post('/api/addBuildingComment', verifyToken, async (req, res) => {
    const { buildingAcronym, heading, comment } = req.body;
    const { uid, email, name } = req.user;
  
    if (!buildingAcronym || !heading || !comment) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields'
      });
    }
  
    try {
      const userDoc = await db.collection('users').doc(uid).get();
      const userData = userDoc.exists ? userDoc.data() : {};
      
      const username = userData.email || email;
      const userDisplayName = userData.username || name || email;
  
      const sql = `
        INSERT INTO BuildingComments (
          buildingAcronym,
          userId,
          username,
          userDisplayName,
          heading,
          comment
        ) VALUES (?, ?, ?, ?, ?, ?)
      `;
  
      pool.query(sql, [buildingAcronym, uid, username, userDisplayName, heading, comment], (error, results) => {
        if (error) {
          console.error('❌ Database error:', error);
          return res.status(500).json({
            success: false,
            error: 'Failed to add comment'
          });
        }
  
        res.status(200).json({
          success: true,
          message: 'Comment added successfully',
          username,
          userDisplayName,
          commentId: results.insertId
        });
      });
  
    } catch (err) {
      console.error('❌ Unexpected server error:', err);
      res.status(500).json({
        success: false,
        error: 'Unexpected server error'
      });
    }
  });
  
  // Add a new comment (protected route)
  app.post('/api/addBuildingComment', verifyToken, async (req, res) => {
    const { buildingAcronym, heading, comment } = req.body;
    const { uid: userId, name, email } = req.user;
    

    try {
        const db = getFirestore();
        const userSnapshot = await db.collection('users').doc(userId).get();
        const userData = userSnapshot.exists ? userSnapshot.data() : null;
        
        const username = userData?.username || email;
        const userDisplayName = name || username;
    

    if (!buildingAcronym || !heading || !comment) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
  
    const connection = mysql.createConnection(config);
    const sql = `
      INSERT INTO BuildingComments 
        (buildingAcronym, userId, username, userDisplayName, heading, comment)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const data = [buildingAcronym, userId, username, userDisplayName, heading, comment];
  
    connection.query(sql, data, (error, results) => {
      if (error) {
        console.error('Error adding comment:', error.message);
        return res.status(500).json({ error: error.message });
      }
      res.status(201).json({ 
        message: 'Comment added successfully',
        commentId: results.insertId,
        username,
        userDisplayName
      });
      connection.end();
    });
    } catch {
        console.error("Failed to retrieve user from Firestore:", err.message);
        res.status(500).json({ error: "Failed to fetch user profile" });
    }
  });

  app.put('/api/updateBuildingComment/:commentId', verifyToken, (req, res) => {
    const { commentId } = req.params;
    const { heading, comment } = req.body;
  
    if (!heading || !comment) {
      return res.status(400).json({
        success: false,
        error: 'Missing heading or comment'
      });
    }
  
    const sql = `
      UPDATE BuildingComments
      SET heading = ?, comment = ?, updatedAt = NOW()
      WHERE commentId = ?
    `;
  
    pool.query(sql, [heading, comment, commentId], (error, result) => {
      if (error) {
        console.error('❌ Update error:', error.message);
        return res.status(500).json({
          success: false,
          error: 'Failed to update comment'
        });
      }
  
      if (result.affectedRows === 0) {
        return res.status(404).json({
          success: false,
          error: 'Comment not found'
        });
      }
  
      res.status(200).json({
        success: true,
        message: 'Comment updated successfully'
      });
    });
  });

  app.delete('/api/deleteBuildingComment/:commentId', verifyToken, (req, res) => {
    const { commentId } = req.params;
  
    if (!commentId) {
      return res.status(400).json({ error: 'Missing comment ID' });
    }
  
    const sql = `DELETE FROM BuildingComments WHERE commentId = ?`;
  
    pool.query(sql, [commentId], (error, result) => {
      if (error) {
        console.error('❌ Delete error:', error.message);
        return res.status(500).json({ error: 'Failed to delete comment' });
      }
  
      if (result.affectedRows === 0) {
        return res.status(404).json({ error: 'Comment not found' });
      }
  
      res.status(200).json({ message: 'Comment deleted successfully' });
    });
  });
  
app.post("/api/getBuildingGeocodes", (req, res) => {
    let connection = mysql.createConnection(config);

    // Join buildings with building_geocodes using matching acronyms
    const sql = `
      SELECT 
        b.name AS buildingName,
        b.acronym AS buildingAcronym,
        b.faculty AS faculty,
        g.latitude,
        g.longitude,
        g.path
      FROM buildings b
      JOIN building_geocodes g 
        ON b.acronym = g.building_acronym
    `;

  pool.query(sql, (error, results) => {
    if (error) {
      console.error(error.message);
      return res.status(500).send({ error: error.message });
    }

    const markers = results.map((row) => ({
      buildingName: row.buildingName,
      buildingAcronym: row.buildingAcronym,
      faculty: row.faculty,
      geocode: [parseFloat(row.latitude), parseFloat(row.longitude)],
      popUp: row.buildingAcronym,
      path: row.path,
    }));

    res.send({ markers });
  });
});

// User management endpoints
app.post("/api/createUser", (req, res) => {
  const { firstName, username, email } = req.body;

  if (!firstName || !username || !email) {
    return res.status(400).send({ error: "Missing required fields" });
  }

  const sql = `
    INSERT INTO Users (Name, UserName, Email, AccountCreated)
    VALUES (?, ?, ?, NOW())
  `;

  pool.query(sql, [firstName, username, email], (error, results) => {
    if (error) {
      console.error("Database insertion error:", error.message);
      return res.status(500).send({ error: error.message });
    }
    res.send({ message: "User inserted successfully", id: results.insertId });
  });
});

app.post("/api/deleteUser", (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ error: "Email is required" });
  }

  const sql = "DELETE FROM Users WHERE email = ?";
  pool.query(sql, [email], (error, result) => {
    if (error) {
      console.error("Error deleting user:", error);
      return res.status(500).json({ error: "Failed to delete user" });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ message: "User deleted successfully" });
  });
});

app.post("/api/createAddedItem", (req, res) => {
    const connection = mysql.createConnection(config);

    // Expecting username, type, name, building, date, startTime, endTime, recurring
    const { username, type, name, building, date, startTime, endTime, recurring } = req.body;

    // Validate required fields
    if (!username || !type || !name || !building || !date || !startTime || !endTime) {
        res.status(400).json({ error: "Missing required fields" });
        connection.end();
        return;
    }

    // Insert columns in the correct order (skipping old Day column):
    // (Type, Name, Building, StartTime, EndTime, Recurring, CreatedAt, username, Date)
    const sql = `
      INSERT INTO AddedItems
        (Type, Name, Building, StartTime, EndTime, Recurring, CreatedAt, username, Date)
      VALUES
        (?, ?, ?, ?, ?, ?, NOW(), ?, ?)
    `;

    // Recurring is a tinyint => 1 or 0
    const data = [type, name, building, startTime, endTime, recurring ? 1 : 0, username, date];

    connection.query(sql, data, (error, results) => {
        if (error) {
            console.error("Error inserting added item:", error.message);
            res.status(500).json({ error: error.message });
        } else {
            res.status(200).json({
                message: "Added item inserted successfully",
                itemId: results.insertId,
            });
        }
        connection.end();
    });
});

app.get("/api/getUserAddedItems", (req, res) => {
    const { username } = req.query;
    if (!username) {
        return res.status(400).json({ error: "Missing username" });
    }

    const connection = mysql.createConnection(config);
    const sql = `
    SELECT
    itemId,
    Type,
    Name,
    Building,
    Date,
    StartTime,
    EndTime,
    Recurring
  FROM AddedItems
  WHERE username = ?
    `;
    connection.query(sql, [username], (error, results) => {
        if (error) {
            console.error("Error fetching items:", error.message);
            return res.status(500).json({ error: error.message });
        }
        res.json(results);
        connection.end();
    });
});

app.delete("/api/deleteAddedItem/:itemId", (req, res) => {
    const { itemId } = req.params; // Must be EXACT
    const connection = mysql.createConnection(config);
    const sql = "DELETE FROM AddedItems WHERE itemId = ?";

    connection.query(sql, [itemId], (error, results) => {
        if (error) {
            console.error("Error deleting item:", error.message);
            res.status(500).json({ error: error.message });
        } else {
            // Optionally check if any rows were affected:
            if (results.affectedRows === 0) {
                res.status(404).json({ message: "No item found with that id" });
            } else {
                res.status(200).json({ message: "Item deleted successfully", affectedRows: results.affectedRows });
            }
        }
        connection.end();
    });
});

app.post("/api/submitInquiry", (req, res) => {
    const connection = mysql.createConnection(config);
    const { username, useremail, inquiryType, message } = req.body;

    // Validate required fields
    if (!username || !useremail || !inquiryType || !message) {
        return res.status(400).json({ error: "Missing required fields" });
    }

    const sql = `
      INSERT INTO UserContactInquiries
        (username, useremail, inquiry_type, message, submitted_at)
      VALUES
        (?, ?, ?, ?, NOW())
    `;

    const data = [username, useremail, inquiryType, message];

    connection.query(sql, data, (error, results) => {
        if (error) {
            console.error("Error storing inquiry:", error.message);
            res.status(500).json({ error: error.message });
        } else {
            res.status(200).json({
                message: "Inquiry stored successfully",
                inquiryId: results.insertId,
            });
        }
        connection.end();
    });
});

app.post("/api/createStudyGroup", (req, res) => {
    const connection = mysql.createConnection(config);
    const { title, subject, members, type, recurring, buildingCode, roomNumber, date, startTime, endTime, createdBy } =
        req.body;

    const sql = `
      INSERT INTO StudyGroups
      (title, subject, members, type, recurring, buildingCode, roomNumber, date, startTime, endTime, createdBy)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const data = [
        title,
        subject,
        members,
        type,
        recurring ? 1 : 0,
        buildingCode,
        roomNumber,
        date,
        startTime,
        endTime,
        createdBy,
    ];

    connection.query(sql, data, (error, results) => {
        if (error) {
            console.error("Error inserting study group:", error.message);
            res.status(500).json({ error: error.message });
        } else {
            res.status(200).json({ message: "Study Group created", groupId: results.insertId });
        }
        connection.end();
    });
});

app.get("/api/getStudyGroups", (req, res) => {
    let connection = mysql.createConnection(config);
    const sql = `
      SELECT * FROM StudyGroups
      WHERE Date >= CURDATE()
      ORDER BY Date ASC
    `;
    connection.query(sql, (error, results) => {
        if (error) {
            console.error("Error fetching study groups:", error.message);
            return res.status(500).json({ error: error.message });
        }
        res.json(results);
        connection.end();
    });
});

app.get("/api/getStudyGroupsWithMemberCounts", (req, res) => {
    const { username } = req.query;
    const connection = mysql.createConnection(config);

    const sql = `
    SELECT 
      sg.*, 
      (SELECT COUNT(*) FROM StudyGroupMembers sgm WHERE sgm.groupId = sg.groupId) AS joinedMembers,
      EXISTS (
        SELECT 1 FROM StudyGroupMembers sgm WHERE sgm.groupId = sg.groupId AND sgm.username = ?
      ) AS alreadyJoined,
      (
        SELECT AVG(ratingValue)
        FROM StudyGroupRatings
        WHERE ownerUsername = sg.createdBy
      ) AS creatorAverageRating
    FROM StudyGroups sg
    WHERE sg.date >= CURDATE()
    ORDER BY sg.date ASC, sg.startTime ASC;
  
    `;

    connection.query(sql, [username], (err, results) => {
        if (err) {
            console.error("Error fetching study groups:", err.message);
            return res.status(500).json({ error: err.message });
        }
        res.json(results);
        connection.end();
    });
});

app.get("/api/getUserCreatedGroupsWithMemberCounts", (req, res) => {
    const { username, filter } = req.query;
    const connection = mysql.createConnection(config);

    let sql = `
      SELECT sg.*,
             (SELECT COUNT(*) FROM StudyGroupMembers sgm WHERE sgm.groupId = sg.groupId) AS joinedMembers
      FROM StudyGroups sg
      WHERE sg.createdBy = ?
    `;

    if (filter === "upcoming") {
        sql += " AND sg.date >= CURDATE()";
    } else if (filter === "past") {
        sql += " AND sg.date < CURDATE()";
    }

    sql += " ORDER BY sg.date ASC";

    connection.query(sql, [username], (err, results) => {
        if (err) {
            console.error("Error fetching user created groups:", err);
            return res.status(500).json({ error: err.message });
        }
        res.json(results);
        connection.end();
    });
});

app.post("/api/addGroupMember", (req, res) => {
    const { groupId, username } = req.body;
    if (!groupId || !username) {
        return res.status(400).json({ error: "Missing groupId or username" });
    }

    const connection = mysql.createConnection(config);

    // Check if user already joined
    const checkQuery = `SELECT * FROM StudyGroupMembers WHERE groupId = ? AND username = ?`;
    connection.query(checkQuery, [groupId, username], (checkErr, checkResult) => {
        if (checkErr) {
            console.error("Check error:", checkErr);
            return res.status(500).json({ error: "Database check failed" });
        }

        if (checkResult.length > 0) {
            // User already joined
            return res.status(409).json({ message: "User already joined this group" });
        }

        // If not joined, insert
        const insertQuery = `INSERT INTO StudyGroupMembers (groupId, username, joinedAt) VALUES (?, ?, NOW())`;
        connection.query(insertQuery, [groupId, username], (insertErr) => {
            if (insertErr) {
                console.error("Insert error:", insertErr);
                return res.status(500).json({ error: "Failed to join group" });
            }
            res.status(200).json({ message: "Joined group successfully" });
        });
    });
});

app.post("/api/updateStudyGroup", (req, res) => {
    const connection = mysql.createConnection(config);
    const { groupId, title, subject, buildingCode, roomNumber, date, startTime, endTime } = req.body;

    const sql = `
      UPDATE StudyGroups
      SET title = ?, subject = ?, buildingCode = ?, roomNumber = ?, date = ?, startTime = ?, endTime = ?
      WHERE groupId = ?
    `;
    connection.query(sql, [title, subject, buildingCode, roomNumber, date, startTime, endTime, groupId], (error) => {
        if (error) return res.status(500).json({ error: error.message });
        res.json({ message: "Study group updated successfully" });
    });
    connection.end();
});

app.delete("/api/deleteStudyGroup/:groupId", (req, res) => {
    const { groupId } = req.params;
    const connection = mysql.createConnection(config);

    connection.beginTransaction((err) => {
        if (err) {
            console.error("Transaction start error:", err);
            return res.status(500).json({ error: "Failed to start transaction" });
        }

        // Step 1: Delete poll votes
        const deleteVotes = `
        DELETE v FROM PollVotes v
        JOIN Polls p ON v.pollId = p.pollId
        WHERE p.groupId = ?
      `;

        connection.query(deleteVotes, [groupId], (err) => {
            if (err) {
                return connection.rollback(() => {
                    console.error("Failed to delete poll votes:", err);
                    res.status(500).json({ error: "Failed to delete poll votes" });
                });
            }

            // Step 2: Delete poll options
            const deleteOptions = `
          DELETE o FROM PollOptions o
          JOIN Polls p ON o.pollId = p.pollId
          WHERE p.groupId = ?
        `;

            connection.query(deleteOptions, [groupId], (err) => {
                if (err) {
                    return connection.rollback(() => {
                        console.error("Failed to delete poll options:", err);
                        res.status(500).json({ error: "Failed to delete poll options" });
                    });
                }

                // Step 3: Delete polls
                const deletePolls = `DELETE FROM Polls WHERE groupId = ?`;
                connection.query(deletePolls, [groupId], (err) => {
                    if (err) {
                        return connection.rollback(() => {
                            console.error("Failed to delete polls:", err);
                            res.status(500).json({ error: "Failed to delete polls" });
                        });
                    }

                    // Step 4: Delete group members
                    const deleteMembers = `DELETE FROM StudyGroupMembers WHERE groupId = ?`;
                    connection.query(deleteMembers, [groupId], (err) => {
                        if (err) {
                            return connection.rollback(() => {
                                console.error("Failed to delete group members:", err);
                                res.status(500).json({ error: "Failed to delete group members" });
                            });
                        }

                        // Step 5: Delete the study group
                        const deleteGroup = `DELETE FROM StudyGroups WHERE groupId = ?`;
                        connection.query(deleteGroup, [groupId], (err, result) => {
                            if (err) {
                                return connection.rollback(() => {
                                    console.error("Failed to delete group:", err);
                                    res.status(500).json({ error: "Failed to delete study group" });
                                });
                            }

                            connection.commit((err) => {
                                if (err) {
                                    return connection.rollback(() => {
                                        console.error("Commit failed:", err);
                                        res.status(500).json({ error: "Transaction commit failed" });
                                    });
                                }

                                res.status(200).json({ message: "Study group and related data deleted successfully" });
                            });
                        });
                    });
                });
            });
        });
    });
});

app.post("/api/hideStudyGroup", (req, res) => {
    const { username, groupId } = req.body;

    if (!username || !groupId) {
        return res.status(400).json({ error: "Missing username or groupId" });
    }

    const connection = mysql.createConnection(config);

    const sql = `
        INSERT IGNORE INTO HiddenStudyGroups (username, groupId)
        VALUES (?, ?)
    `;

    connection.query(sql, [username, groupId], (err) => {
        connection.end();
        if (err) {
            console.error("Error hiding group:", err.message);
            return res.status(500).json({ error: "Failed to hide group" });
        }
        res.status(200).json({ message: "Group hidden successfully" });
    });
});

app.get("/api/getJoinedStudyGroups", (req, res) => {
    const { username, filter } = req.query;
    const connection = mysql.createConnection(config);

    let sql = `
      SELECT 
        sg.*, 
        (SELECT COUNT(*) FROM StudyGroupMembers sgm WHERE sgm.groupId = sg.groupId) AS joinedMembers,
        EXISTS (
          SELECT 1 FROM StudyGroupRatings r
          WHERE r.groupId = sg.groupId AND r.ratedBy = ?
        ) AS hasRated,
        (
          SELECT AVG(ratingValue)
          FROM StudyGroupRatings
          WHERE ownerUsername = sg.createdBy
        ) AS creatorAverageRating
      FROM StudyGroups sg
      INNER JOIN StudyGroupMembers sgm ON sg.groupId = sgm.groupId
      WHERE sgm.username = ?
        AND sg.groupId NOT IN (
          SELECT groupId FROM HiddenStudyGroups WHERE username = ?
        )
    `;

    if (filter === "upcoming") {
        sql += " AND sg.date >= CURDATE()";
    } else if (filter === "past") {
        sql += " AND sg.date < CURDATE()";
    }

    sql += " ORDER BY sg.date ASC, sg.startTime ASC";

    connection.query(sql, [username, username, username], (err, results) => {
        if (err) {
            console.error("Error fetching joined groups:", err.message);
            return res.status(500).json({ error: err.message });
        }
        res.json(results);
        connection.end();
    });
});

app.post("/api/submitRating", (req, res) => {
    const connection = mysql.createConnection(config);
    const { groupId, ratedBy, ownerUsername, ratingValue, feedback } = req.body;

    if (!groupId || !ratedBy || !ownerUsername || !ratingValue) {
        return res.status(400).json({ error: "Missing required fields" });
    }

    const sql = `
        INSERT INTO StudyGroupRatings 
        (groupId, ratedBy, ownerUsername, ratingValue, feedback)
        VALUES (?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE 
            ratingValue = VALUES(ratingValue),
            feedback = VALUES(feedback),
            ratedAt = NOW()
    `;

    const data = [groupId, ratedBy, ownerUsername, ratingValue, feedback];

    connection.query(sql, data, (err, result) => {
        connection.end();
        if (err) {
            console.error("Failed to submit rating:", err.message);
            return res.status(500).json({ error: err.message });
        }
        res.json({ success: true, message: "Rating submitted successfully" });
    });
});

app.get("/api/getRatingsForGroup/:groupId", (req, res) => {
    const { groupId } = req.params;
    const connection = mysql.createConnection(config);

    const sql = `
    SELECT ratedBy, ratingValue, feedback, ratedAt
    FROM StudyGroupRatings
    WHERE groupId = ?
    ORDER BY ratedAt DESC;
    `;

    connection.query(sql, [groupId], (err, results) => {
        if (err) {
            console.error("Error fetching ratings:", err.message);
            return res.status(500).json({ error: err.message });
        }
        res.json(results);
        connection.end();
    });
});

app.post("/api/leaveStudyGroup", (req, res) => {
    const { groupId, username } = req.body;
    const connection = mysql.createConnection(config);

    const sql = `DELETE FROM StudyGroupMembers WHERE groupId = ? AND username = ?`;

    connection.query(sql, [groupId, username], (err, result) => {
        if (err) {
            console.error("Error leaving group:", err.message);
            return res.status(500).json({ error: err.message });
        }
        res.json({ message: "Successfully left the group" });
        connection.end();
    });
});

app.get("/api/getStudyGroupDetails", (req, res) => {
    const { groupId, username } = req.query;

    if (!groupId) {
        return res.status(400).json({ error: "Missing groupId" });
    }

    const connection = mysql.createConnection(config);

    const groupQuery = `SELECT * FROM StudyGroups WHERE groupId = ?`;

    connection.query(groupQuery, [groupId], (groupErr, groupResults) => {
        if (groupErr) {
            console.error("Error fetching study group:", groupErr.message);
            connection.end();
            return res.status(500).json({ error: groupErr.message });
        }

        if (groupResults.length === 0) {
            connection.end();
            return res.status(404).json({ error: "Study group not found" });
        }

        const group = groupResults[0];

        const membersQuery = `
            SELECT u.userId, u.Name, u.UserName, u.Email, m.joinedAt
            FROM StudyGroupMembers m
            JOIN Users u ON m.username = u.UserName
            WHERE m.groupId = ?
        `;

        connection.query(membersQuery, [groupId], (memberErr, memberResults) => {
            if (memberErr) {
                console.error("Error fetching group members:", memberErr.message);
                connection.end();
                return res.status(500).json({ error: memberErr.message });
            }

            const pollQuery = `
                SELECT p.pollId, p.question, p.status, p.createdAt, o.optionId, o.optionText, o.votes
                FROM Polls p
                LEFT JOIN PollOptions o ON p.pollId = o.pollId
                WHERE p.groupId = ?
                ORDER BY p.createdAt DESC, o.optionId
            `;

            connection.query(pollQuery, [groupId], (pollErr, pollResults) => {
                if (pollErr) {
                    console.error("Error fetching polls:", pollErr.message);
                    connection.end();
                    return res.status(500).json({ error: pollErr.message });
                }

                const pollsMap = {};
                for (const row of pollResults) {
                    if (!pollsMap[row.pollId]) {
                        pollsMap[row.pollId] = {
                            pollId: row.pollId,
                            question: row.question,
                            status: row.status,
                            createdAt: row.createdAt,
                            options: [],
                        };
                    }

                    if (row.optionId) {
                        pollsMap[row.pollId].options.push({
                            optionId: row.optionId,
                            text: row.optionText,
                            votes: row.votes,
                        });
                    }
                }

                const allPolls = Object.values(pollsMap);
                const activePoll = allPolls.find((p) => p.status === "active") || null;
                const previousPolls = allPolls.filter((p) => p.status === "closed");

                // If no active poll or no user, return as is
                if (!activePoll || !username) {
                    connection.end();
                    return res.status(200).json({
                        group,
                        members: memberResults,
                        poll: activePoll,
                        previousPolls,
                        hasVoted: false,
                    });
                }

                const voteCheck = `SELECT * FROM PollVotes WHERE pollId = ? AND username = ?`;
                connection.query(voteCheck, [activePoll.pollId, username], (voteErr, voteResults) => {
                    connection.end();

                    if (voteErr) {
                        console.error("Error checking vote:", voteErr.message);
                        return res.status(500).json({ error: voteErr.message });
                    }

                    const votedOptionId = voteResults[0]?.optionId;

                    const enhancedPoll = {
                        ...activePoll,
                        options: activePoll.options.map((option) => ({
                            ...option,
                            votedByUser: option.optionId === votedOptionId,
                        })),
                    };

                    res.status(200).json({
                        group,
                        members: memberResults,
                        poll: enhancedPoll,
                        previousPolls,
                        hasVoted: voteResults.length > 0,
                    });
                });
            });
        });
    });
});

app.post("/api/createPoll", (req, res) => {
    const connection = mysql.createConnection(config);
    const { groupId, question, options, createdBy } = req.body;

    const insertPoll = `INSERT INTO Polls (groupId, question, createdBy, createdAt) VALUES (?, ?, ?, NOW())`;

    connection.query(insertPoll, [groupId, question, createdBy], (err, result) => {
        if (err) {
            console.error("Error creating poll:", err.message);
            return res.status(500).json({ error: "Poll creation failed" });
        }

        const pollId = result.insertId;
        const optionData = options.map((opt) => [pollId, opt, 0]);
        const insertOptions = `INSERT INTO PollOptions (pollId, optionText, votes) VALUES ?`;

        connection.query(insertOptions, [optionData], (optErr) => {
            if (optErr) {
                console.error("Error inserting options:", optErr.message);
                return res.status(500).json({ error: "Poll options failed" });
            }
            res.json({ success: true, pollId });
        });
    });
});

app.post("/api/vote", (req, res) => {
    const connection = mysql.createConnection(config);
    const { optionId, username } = req.body;

    if (!optionId || !username) {
        return res.status(400).json({ error: "Missing required fields" });
    }

    // Get pollId from the optionId
    const pollIdQuery = `SELECT pollId FROM PollOptions WHERE optionId = ?`;
    connection.query(pollIdQuery, [optionId], (pollIdErr, pollIdResults) => {
        if (pollIdErr || pollIdResults.length === 0) {
            console.error("Poll lookup failed:", pollIdErr);
            return res.status(500).json({ error: "Poll lookup failed" });
        }

        const pollId = pollIdResults[0].pollId;

        // Check if user has already voted for this poll
        const checkVoteQuery = `SELECT * FROM PollVotes WHERE pollId = ? AND username = ?`;
        connection.query(checkVoteQuery, [pollId, username], (checkErr, checkRes) => {
            if (checkErr) return res.status(500).json({ error: "Vote check failed" });
            if (checkRes.length > 0) return res.status(403).json({ error: "You have already voted." });

            // Update vote count for the selected option
            const updateVoteQuery = `UPDATE PollOptions SET votes = votes + 1 WHERE optionId = ?`;
            connection.query(updateVoteQuery, [optionId], (updateErr) => {
                if (updateErr) return res.status(500).json({ error: "Vote update failed" });

                // Insert record of the vote
                const insertVoteQuery = `INSERT INTO PollVotes (pollId, username, optionId, votedAt) VALUES (?, ?, ?, NOW())`;
                connection.query(insertVoteQuery, [pollId, username, optionId], (insertErr) => {
                    if (insertErr) return res.status(500).json({ error: "Failed to track vote" });
                    res.json({ success: true });
                });
            });
        });
    });
});

app.post("/api/updatePoll", (req, res) => {
    const connection = mysql.createConnection(config);
    const { pollId, question, options } = req.body;

    if (!pollId || !question || !Array.isArray(options)) {
        return res.status(400).json({ error: "Missing fields for update" });
    }

    // Step 1: Update poll question
    const updateQuestion = `UPDATE Polls SET question = ? WHERE pollId = ?`;
    connection.query(updateQuestion, [question, pollId], (err) => {
        if (err) {
            console.error("Error updating poll question:", err.message);
            return res.status(500).json({ error: err.message });
        }

        // Step 2: Get all current optionIds from DB
        const existingOptionIdsQuery = `SELECT optionId FROM PollOptions WHERE pollId = ?`;
        connection.query(existingOptionIdsQuery, [pollId], (optErr, optRows) => {
            if (optErr) {
                return res.status(500).json({ error: "Failed to get existing options" });
            }

            const existingOptionIds = optRows.map((o) => o.optionId);
            const incomingOptionIds = options.filter((o) => o.optionId).map((o) => o.optionId);

            // Step 3: Determine which options were deleted
            const optionsToDelete = existingOptionIds.filter((id) => !incomingOptionIds.includes(id));

            // Step 4: Delete removed options
            const deleteOptions =
                optionsToDelete.length > 0
                    ? new Promise((resolve, reject) => {
                          const deleteSql = `DELETE FROM PollOptions WHERE optionId IN (?) AND pollId = ?`;
                          connection.query(deleteSql, [optionsToDelete, pollId], (delErr) => {
                              if (delErr) reject(delErr);
                              else resolve();
                          });
                      })
                    : Promise.resolve();

            // Step 5: Update existing & insert new options
            const updateOrInsertOptions = options.map((opt) => {
                if (opt.optionId) {
                    return new Promise((resolve, reject) => {
                        const updateSql = `UPDATE PollOptions SET optionText = ? WHERE optionId = ? AND pollId = ?`;
                        connection.query(updateSql, [opt.text, opt.optionId, pollId], (err) => {
                            if (err) reject(err);
                            else resolve();
                        });
                    });
                } else {
                    return new Promise((resolve, reject) => {
                        const insertSql = `INSERT INTO PollOptions (pollId, optionText, votes) VALUES (?, ?, 0)`;
                        connection.query(insertSql, [pollId, opt.text], (err) => {
                            if (err) reject(err);
                            else resolve();
                        });
                    });
                }
            });

            Promise.all([deleteOptions, ...updateOrInsertOptions])
                .then(() => {
                    connection.end();
                    res.json({ success: true });
                })
                .catch((e) => {
                    console.error("Error updating/inserting/deleting options:", e.message);
                    connection.end();
                    res.status(500).json({ error: "Failed to update poll" });
                });
        });
    });
});

app.post("/api/closePoll", (req, res) => {
    const connection = mysql.createConnection(config);
    const { pollId } = req.body;

    if (!pollId) {
        return res.status(400).json({ error: "Missing pollId" });
    }

    const sql = `UPDATE Polls SET status = 'closed' WHERE pollId = ?`;

    connection.query(sql, [pollId], (err) => {
        connection.end();
        if (err) {
            console.error("Error closing poll:", err.message);
            return res.status(500).json({ error: err.message });
        }
        res.json({ success: true });
    });
});

app.post("/api/revote", (req, res) => {
    const connection = mysql.createConnection(config);
    const { optionId, username } = req.body;

    if (!optionId || !username) {
        return res.status(400).json({ error: "Missing required fields" });
    }

    // Step 1: Get pollId and current option's poll status
    const getPollDetails = `
    SELECT po.pollId, p.status
    FROM PollOptions po
    JOIN Polls p ON po.pollId = p.pollId
    WHERE po.optionId = ?
  `;

    connection.query(getPollDetails, [optionId], (err, pollResults) => {
        if (err || pollResults.length === 0) {
            console.error("Error fetching poll info:", err?.message);
            connection.end();
            return res.status(500).json({ error: "Poll lookup failed" });
        }

        const { pollId, status } = pollResults[0];

        if (status !== "active") {
            connection.end();
            return res.status(403).json({ error: "Poll is closed. Cannot revote." });
        }

        // Step 2: Check if the user has already voted
        const getUserVote = `SELECT optionId FROM PollVotes WHERE pollId = ? AND username = ?`;
        connection.query(getUserVote, [pollId, username], (voteErr, voteRes) => {
            if (voteErr) {
                console.error("Error checking existing vote:", voteErr.message);
                connection.end();
                return res.status(500).json({ error: "Vote check failed" });
            }

            const hasVoted = voteRes.length > 0;
            const prevOptionId = voteRes[0]?.optionId;

            // Step 3: Handle vote changes
            const updateVote = () => {
                // Decrease vote count of previous option
                const decrementPrev = `UPDATE PollOptions SET votes = votes - 1 WHERE optionId = ?`;
                // Increase vote count of new option
                const incrementNew = `UPDATE PollOptions SET votes = votes + 1 WHERE optionId = ?`;
                // Update PollVotes
                const updateVoteRecord = `UPDATE PollVotes SET optionId = ?, votedAt = NOW() WHERE pollId = ? AND username = ?`;

                connection.query(decrementPrev, [prevOptionId], (decErr) => {
                    if (decErr) {
                        console.error("Failed to decrement previous vote:", decErr.message);
                        connection.end();
                        return res.status(500).json({ error: "Failed to update previous vote" });
                    }

                    connection.query(incrementNew, [optionId], (incErr) => {
                        if (incErr) {
                            console.error("Failed to increment new vote:", incErr.message);
                            connection.end();
                            return res.status(500).json({ error: "Failed to update new vote" });
                        }

                        connection.query(updateVoteRecord, [optionId, pollId, username], (upErr) => {
                            connection.end();
                            if (upErr) {
                                console.error("Failed to update vote record:", upErr.message);
                                return res.status(500).json({ error: "Failed to update vote" });
                            }

                            res.json({ success: true });
                        });
                    });
                });
            };

            // Step 4: If not voted, treat it like a regular vote
            if (!hasVoted) {
                const incrementVote = `UPDATE PollOptions SET votes = votes + 1 WHERE optionId = ?`;
                const insertVote = `INSERT INTO PollVotes (pollId, username, optionId, votedAt) VALUES (?, ?, ?, NOW())`;

                connection.query(incrementVote, [optionId], (incErr) => {
                    if (incErr) {
                        console.error("Failed to increment vote:", incErr.message);
                        connection.end();
                        return res.status(500).json({ error: "Failed to vote" });
                    }

                    connection.query(insertVote, [pollId, username, optionId], (insErr) => {
                        connection.end();
                        if (insErr) {
                            console.error("Failed to insert vote:", insErr.message);
                            return res.status(500).json({ error: "Failed to track vote" });
                        }

                        res.json({ success: true });
                    });
                });
            } else if (prevOptionId === optionId) {
                connection.end();
                return res.status(200).json({ success: true, message: "Already voted for this option" });
            } else {
                updateVote();
            }
        });
    });
});

app.delete("/api/deletePoll/:pollId", (req, res) => {
    const { pollId } = req.params;
    const connection = mysql.createConnection(config);

    // First delete votes
    const deleteVotes = "DELETE FROM PollVotes WHERE pollId = ?";
    connection.query(deleteVotes, [pollId], (err) => {
        if (err) {
            console.error("Failed to delete votes:", err);
            return res.status(500).json({ error: "Failed to delete poll votes" });
        }

        // Then delete poll options
        const deleteOptions = "DELETE FROM PollOptions WHERE pollId = ?";
        connection.query(deleteOptions, [pollId], (err) => {
            if (err) {
                console.error("Failed to delete options:", err);
                return res.status(500).json({ error: "Failed to delete poll options" });
            }

            // Then delete the poll
            const deletePoll = "DELETE FROM Polls WHERE pollId = ?";
            connection.query(deletePoll, [pollId], (err, result) => {
                connection.end();
                if (err) {
                    console.error("Failed to delete poll:", err);
                    return res.status(500).json({ error: "Failed to delete poll" });
                }
                res.status(200).json({ success: true });
            });
        });
    });
});

app.listen(port, () => console.log(`Listening on port ${port}`));

app.get("/api/getFloorPlan/:building/:floor", (req, res) => {
    let connection = mysql.createConnection(config);
    const { building, floor } = req.params;

    const sql = `
      SELECT floorplan_link 
      FROM building_floors 
      WHERE building_acronym = ? AND floor_name = ?
    `;

    connection.query(sql, [building, floor], (error, results) => {
        if (error) {
            console.error("Error fetching floor plan link:", error.message);
            return res.status(500).send({ error: error.message });
        }

        if (results.length > 0) {
            res.json({ floorplan_link: results[0].floorplan_link });
        } else {
            res.status(404).json({ error: "Floor plan not found" });
        }

        connection.end();
    });
});
