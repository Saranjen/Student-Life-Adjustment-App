import mysql from "mysql";
import config from "./config.js";
import fetch from "node-fetch";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import bodyParser from "body-parser";
import response from "express";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 5001;
app.use(bodyParser.json({ limit: "50mb" }));
app.use(bodyParser.urlencoded({ limit: "50mb", extended: true }));

app.use(express.static(path.join(__dirname, "client/build")));

app.post("/api/loadUserSettings", (req, res) => {
    let connection = mysql.createConnection(config);
    let userID = req.body.userID;

    let sql = `SELECT mode FROM user WHERE userID = ?`;
    console.log(sql);
    let data = [userID];
    console.log(data);

    connection.query(sql, data, (error, results, fields) => {
        if (error) {
            return console.error(error.message);
        }

        let string = JSON.stringify(results);
        //let obj = JSON.parse(string);
        res.send({ express: string });
    });
    connection.end();
});

app.post("/api/getBuildingInfo", (req, res) => {
    let connection = mysql.createConnection(config);
    let sql = `
      SELECT 
        b.acronym,
        b.name,
        b.faculty,
        b.pictureLink,
        b.features,
        JSON_ARRAYAGG(
          JSON_OBJECT(
            'id', f.id,
            'floor_number', f.floor_number,
            'floor_name', f.floor_name,
            'floor_path', f.floor_path
          )
        ) AS floors
      FROM buildings b
      LEFT JOIN building_floors f ON b.acronym = f.building_acronym
      GROUP BY b.acronym;
    `;

    connection.query(sql, (error, results, fields) => {
        if (error) {
            console.error(error.message);
            return res.status(500).send({ error: error.message });
        }

        // Convert MySQL row objects into usable arrays
        const parsedResults = results.map((row) => {
            // Safely parse features if it’s a JSON string
            if (typeof row.features === "string") {
                try {
                    row.features = JSON.parse(row.features);
                } catch (e) {
                    row.features = []; // fallback if parsing fails
                }
            }

            // floors should already be a JSON string from JSON_ARRAYAGG, parse it
            if (typeof row.floors === "string") {
                try {
                    row.floors = JSON.parse(row.floors);
                } catch (e) {
                    row.floors = []; // fallback if parsing fails
                }
            }

            return row;
        });

        res.send({ buildings: parsedResults });
    });

    connection.end();
});

app.listen(port, () => console.log(`Listening on port ${port}`)); //for the dev version
//app.listen(port, '172.31.31.77'); //for the deployed version, specify the IP address of the server
