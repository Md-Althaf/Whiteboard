const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");

const pen = document.getElementById("pen");
const eraser = document.getElementById("eraser");
const line = document.getElementById("line");
const text = document.getElementById("text");

const color = document.getElementById("color");
const size = document.getElementById("size");

const undo = document.getElementById("undo");
const redo = document.getElementById("redo");
const clear = document.getElementById("clear");
const save = document.getElementById("save");
const grid = document.getElementById("grid");

let currentTool = "pen";
let currentColor = "#ffffff";
let currentSize = 4;

let drawing = false;
let startX = 0;
let startY = 0;

let oldImage = null;

let history = [];
let historyIndex = -1;

let showGrid = false;


function resizeCanvas() {
    let oldCanvas = document.createElement("canvas");
    oldCanvas.width = canvas.width;
    oldCanvas.height = canvas.height;

    oldCanvas.getContext("2d").drawImage(canvas, 0, 0);

    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;

    ctx.drawImage(
        oldCanvas,
        0,
        0,
        oldCanvas.width,
        oldCanvas.height,
        0,
        0,
        canvas.width,
        canvas.height
    );
}


function saveHistory() {
    if (historyIndex < history.length - 1) {
        history = history.slice(0, historyIndex + 1);
    }

    history.push(canvas.toDataURL());
    historyIndex++;
}


function loadHistory(index) {
    if (index < 0 || index >= history.length) {
        return;
    }

    let image = new Image();

    image.src = history[index];

    image.onload = function() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(image, 0, 0);
    };
}


pen.addEventListener("click", function() {
    currentTool = "pen";
});


eraser.addEventListener("click", function() {
    currentTool = "eraser";
});


line.addEventListener("click", function() {
    currentTool = "line";
});


text.addEventListener("click", function() {
    currentTool = "text";
});


color.addEventListener("input", function() {
    currentColor = color.value;
});


size.addEventListener("input", function() {
    currentSize = size.value;
});


canvas.addEventListener("pointerdown", function(event) {

    startX = event.offsetX;
    startY = event.offsetY;

    if (currentTool === "text") {
        let message = prompt("Enter your text:");

        if (message) {
            ctx.fillStyle = currentColor;
            ctx.font = currentSize + "px Arial";
            ctx.fillText(message, startX, startY);
            saveHistory();
        }

        return;
    }

    drawing = true;

    canvas.setPointerCapture(event.pointerId);

    if (currentTool === "line") {
        oldImage = ctx.getImageData(0, 0, canvas.width, canvas.height);
    }

    ctx.beginPath();
    ctx.moveTo(startX, startY);

});


canvas.addEventListener("pointermove", function(event) {

    if (!drawing) {
        return;
    }

    if (currentTool === "line") {
        ctx.putImageData(oldImage, 0, 0);

        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(event.offsetX, event.offsetY);

        ctx.strokeStyle = currentColor;
        ctx.lineWidth = currentSize;
        ctx.lineCap = "round";
        ctx.stroke();

        return;
    }

    ctx.lineTo(event.offsetX, event.offsetY);

    if (currentTool === "eraser") {
        ctx.strokeStyle = "#111";
        ctx.lineWidth = currentSize * 3;
    } else {
        ctx.strokeStyle = currentColor;
        ctx.lineWidth = currentSize;
    }

    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();

});


canvas.addEventListener("pointerup", function() {

    if (!drawing) {
        return;
    }

    drawing = false;

    ctx.closePath();

    saveHistory();

});


canvas.addEventListener("pointercancel", function() {
    if (drawing) {
        drawing = false;
        saveHistory();
    }
});


undo.addEventListener("click", function() {

    if (historyIndex > 0) {
        historyIndex--;
        loadHistory(historyIndex);
    }

});


redo.addEventListener("click", function() {

    if (historyIndex < history.length - 1) {
        historyIndex++;
        loadHistory(historyIndex);
    }

});


clear.addEventListener("click", function() {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    saveHistory();

});


save.addEventListener("click", function() {

    let link = document.createElement("a");

    link.download = "whiteboard.png";
    link.href = canvas.toDataURL("image/png");

    link.click();

});


grid.addEventListener("click", function() {

    showGrid = !showGrid;

    document.querySelector("main").classList.toggle("grid-on", showGrid);

});


document.addEventListener("keydown", function(event) {

    if (event.target.tagName === "INPUT") {
        return;
    }

    if (event.key.toLowerCase() === "p") {
        currentTool = "pen";
    }

    if (event.key.toLowerCase() === "e") {
        currentTool = "eraser";
    }

    if (event.key.toLowerCase() === "l") {
        currentTool = "line";
    }

    if (event.key.toLowerCase() === "t") {
        currentTool = "text";
    }

    if (event.ctrlKey && event.key.toLowerCase() === "z") {
        event.preventDefault();
        undo.click();
    }

    if (event.ctrlKey && event.key.toLowerCase() === "y") {
        event.preventDefault();
        redo.click();
    }

    if (event.ctrlKey && event.key.toLowerCase() === "s") {
        event.preventDefault();
        save.click();
    }

    if (event.key === "Delete") {
        clear.click();
    }

});


window.addEventListener("resize", function() {
    resizeCanvas();
    saveHistory();
});


resizeCanvas();
saveHistory();