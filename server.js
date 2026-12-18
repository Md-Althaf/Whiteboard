
require("dotenv").config();

const express = require("express");

const http = require("http");
const { Server } = require("socket.io");
const crypto = require("crypto");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

let rooms = {};


app.get("/", function (req, res) {
    res.sendFile(__dirname + "/index.html");
});

app.get("/style.css", function (req, res) {
    res.sendFile(__dirname + "/style.css");
});

app.get("/script.js", function (req, res) {
    res.sendFile(__dirname + "/script.js");
});

app.get("/firebase.js", function (req, res) {
    res.sendFile(__dirname + "/firebase.js");
});

app.get("/firebase-config.js", function (req, res) {

    const config = {
        apiKey: process.env.FIREBASE_API_KEY,
        authDomain: process.env.FIREBASE_AUTH_DOMAIN,
        projectId: process.env.FIREBASE_PROJECT_ID,
        storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
        messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
        appId: process.env.FIREBASE_APP_ID
    };

    if (Object.values(config).some(function(value) {
        return !value;
    })) {
        return res.status(500).send("Firebase configuration is missing");
    }

    res.type("application/javascript");

    res.send("window.firebaseConfig = " + JSON.stringify(config) + ";");

});


function makeRoomCode() {

    let code = "";

    do {
        code = "BOARD" + crypto.randomInt(1000, 10000);
    } while (rooms[code]);

    return code;

}


function leaveRoom(socket) {

    if (socket.data.roomCode) {

        socket.leave(socket.data.roomCode);
        socket.data.roomCode = null;

    }

}


io.on("connection", function (socket) {

    console.log("A user connected");


    socket.on("create-room", function (callback) {

        leaveRoom(socket);

        let code = makeRoomCode();

        rooms[code] = true;

        socket.join(code);
        socket.data.roomCode = code;

        if (typeof callback === "function") {
            callback({
                success: true,
                code: code
            });
        }

    });


    socket.on("join-room", function (code, callback) {

        code = String(code).trim().toUpperCase();

        if (!rooms[code]) {

            if (typeof callback === "function") {
                callback({
                    success: false,
                    message: "Group not found"
                });
            }

            return;
        }

        leaveRoom(socket);

        socket.join(code);
        socket.data.roomCode = code;

        if (typeof callback === "function") {
            callback({
                success: true,
                code: code
            });
        }

    });


    socket.on("leave-room", function (callback) {

        leaveRoom(socket);

        if (typeof callback === "function") {
            callback({
                success: true
            });
        }

    });


    socket.on("draw", function (data) {

        if (socket.data.roomCode) {

            socket.to(socket.data.roomCode).emit("draw", {
                ...data,
                userId: socket.id
            });

        }

    });


    socket.on("disconnect", function () {
        console.log("A user disconnected");
    });

});


const PORT = process.env.PORT || 3000;

server.listen(PORT, "0.0.0.0", function () {
    console.log("Server is running on port " + PORT);
});
