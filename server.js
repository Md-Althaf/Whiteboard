require("dotenv").config();

const express = require("express");

const http = require("http");
const { Server } = require("socket.io");

const admin = require("./admin");

const app = express();
const server = http.createServer(app);
const io = new Server(server);


app.get("/", function(req, res) {
    res.sendFile(__dirname + "/index.html");
});

app.get("/style.css", function(req, res) {
    res.sendFile(__dirname + "/style.css");
});

app.get("/script.js", function(req, res) {
    res.sendFile(__dirname + "/script.js");
});

app.get("/firebase.js", function(req, res) {
    res.sendFile(__dirname + "/firebase.js");
});


io.use(async function(socket, next) {

    try {

        const token = socket.handshake.auth.token;

        const user = await admin.auth().verifyIdToken(token);

        socket.user = user;

        next();

    } catch (error) {

        console.log("Authentication failed");

        next(new Error("Authentication required"));

    }

});


io.on("connection", function(socket) {

    console.log("A user connected:", socket.user.uid);

    socket.on("draw", function(data) {

        console.log("Drawing received:", data);

        socket.broadcast.emit("draw", {
            ...data,
            userId: socket.id
        });

    });

    socket.on("disconnect", function() {

        console.log("A user disconnected");

    });

});


const PORT = process.env.PORT || 3000;

server.listen(PORT, "0.0.0.0", function() {

    console.log("Server is running on port " + PORT);

});
