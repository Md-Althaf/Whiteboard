
const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");

const socket = io();

let remoteDrawings = {};

socket.on("connect", function() {
    console.log("connected to server");
});


socket.on("draw", function(data) {

    if (data.type === "start") {
        remoteDrawings[data.userId] = {
            x: data.x,
            y: data.y,
            startX: data.x,
            startY: data.y,
            color: data.color,
            size: data.size,
            tool: data.tool,
            oldImage: ctx.getImageData(0, 0, canvas.width, canvas.height)
        };
    }

    if (data.type === "move") {
        let drawing = remoteDrawings[data.userId];

        if (!drawing) {
            return;
        }

        if (drawing.tool === "line") {
            ctx.putImageData(drawing.oldImage, 0, 0);

            ctx.beginPath();
            ctx.moveTo(drawing.startX, drawing.startY);
            ctx.lineTo(data.x, data.y);

        } else {
            ctx.beginPath();
            ctx.moveTo(drawing.x, drawing.y);
            ctx.lineTo(data.x, data.y);
        }

        if (drawing.tool === "eraser") {
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = drawing.size * 3;
        } else {
            ctx.strokeStyle = drawing.color;
            ctx.lineWidth = drawing.size;
        }

        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.stroke();

        drawing.x = data.x;
        drawing.y = data.y;
    }

    if (data.type === "end") {
        delete remoteDrawings[data.userId];
    }

});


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

const addImage = document.getElementById("add-image");
const imageInput = document.getElementById("image-input");

const boardArea = document.getElementById("board-area");

const referenceImage = document.getElementById("reference-image");
const addReferenceImage = document.getElementById("add-reference-image");
const referenceImageInput = document.getElementById("reference-image-input");

const referenceTools = document.getElementById("reference-tools");
const referenceOpacity = document.getElementById("reference-opacity");
const opacityValue = document.getElementById("opacity-value");

const referenceZoom = document.getElementById("reference-zoom");
const zoomValue = document.getElementById("zoom-value");

const resetReference = document.getElementById("reset-reference");
const removeReference = document.getElementById("remove-reference");


let currentTool = "pen";
let currentColor = "#000000";
let currentSize = 4;

let drawing = false;
let startX = 0;
let startY = 0;
let oldImage = null;

let history = [];
let historyIndex = -1;


// reference image variables

let referenceLoaded = false;

let referenceX = 0;
let referenceY = 0;

let referenceScale = 1;
let referenceOpacityValue = 0.5;

let movingReference = false;

let referenceStartX = 0;
let referenceStartY = 0;

let oldReferenceX = 0;
let oldReferenceY = 0;



function resizeCanvas() {
    let oldImage = canvas.toDataURL();

    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;

    let image = new Image();

    image.onload = function() {
        ctx.drawImage(image, 0, 0);
    };

    image.src = oldImage;
}


function getPosition(event) {
    let rect = canvas.getBoundingClientRect();

    return {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top
    };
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

    image.onload = function() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(image, 0, 0);
    };

    image.src = history[index];
}


function selectTool(tool) {
    currentTool = tool;

    pen.classList.remove("active");
    eraser.classList.remove("active");
    line.classList.remove("active");
    text.classList.remove("active");

    if (tool === "pen") {
        pen.classList.add("active");
    }

    if (tool === "eraser") {
        eraser.classList.add("active");
    }

    if (tool === "line") {
        line.classList.add("active");
    }

    if (tool === "text") {
        text.classList.add("active");
    }
}


pen.addEventListener("click", function() {
    selectTool("pen");
});


eraser.addEventListener("click", function() {
    selectTool("eraser");
});


line.addEventListener("click", function() {
    selectTool("line");
});


text.addEventListener("click", function() {
    selectTool("text");
});


color.addEventListener("input", function() {
    currentColor = color.value;
});


size.addEventListener("input", function() {
    currentSize = Number(size.value);
});



canvas.addEventListener("pointerdown", function(event) {

    if (currentTool === "text") {
        let position = getPosition(event);
        let message = prompt("Enter text:");

        if (message) {
            ctx.fillStyle = currentColor;
            ctx.font = currentSize + "px Arial";
            ctx.fillText(message, position.x, position.y);
            saveHistory();
        }

        return;
    }

    if (event.button !== 0 || event.target !== canvas) {
        return;
    }

    drawing = true;
    canvas.setPointerCapture(event.pointerId);

    let position = getPosition(event);

    startX = position.x;
    startY = position.y;

    if (currentTool === "line") {
        oldImage = ctx.getImageData(0, 0, canvas.width, canvas.height);
    }

    if (currentTool === "pen" || currentTool === "eraser" || currentTool === "line") {
        socket.emit("draw", {
            type: "start",
            x: startX,
            y: startY,
            color: currentColor,
            size: currentSize,
            tool: currentTool
        });
    }

    ctx.beginPath();
    ctx.moveTo(startX, startY);

});


canvas.addEventListener("pointermove", function(event) {

    if (!drawing) {
        return;
    }

    let position = getPosition(event);

    if (currentTool === "line") {
        ctx.putImageData(oldImage, 0, 0);

        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(position.x, position.y);

        ctx.strokeStyle = currentColor;
        ctx.lineWidth = currentSize;
        ctx.stroke();

        socket.emit("draw", {
            type: "move",
            x: position.x,
            y: position.y
        });

        return;
    }

    ctx.lineTo(position.x, position.y);

    if (currentTool === "eraser") {
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = currentSize * 3;
    } else {
        ctx.strokeStyle = currentColor;
        ctx.lineWidth = currentSize;
    }

    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();

    socket.emit("draw", {
        type: "move",
        x: position.x,
        y: position.y
    });

});


function stopDrawing() {
    if (!drawing) {
        return;
    }

    drawing = false;
    ctx.closePath();

    if (currentTool === "pen" || currentTool === "eraser" || currentTool === "line") {
        socket.emit("draw", {
            type: "end"
        });
    }

    saveHistory();
}


canvas.addEventListener("pointerup", stopDrawing);
canvas.addEventListener("pointercancel", stopDrawing);
canvas.addEventListener("lostpointercapture", stopDrawing);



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



// normal image upload

addImage.addEventListener("click", function() {
    imageInput.click();
});


imageInput.addEventListener("change", function() {
    let file = imageInput.files[0];

    if (!file) {
        return;
    }

    let image = new Image();
    let reader = new FileReader();

    reader.onload = function(event) {
        image.onload = function() {
            let width = image.width;
            let height = image.height;

            let scale = Math.min(
                canvas.width / width,
                canvas.height / height
            );

            width = width * scale;
            height = height * scale;

            let x = (canvas.width - width) / 2;
            let y = (canvas.height - height) / 2;

            ctx.drawImage(image, x, y, width, height);

            saveHistory();
            imageInput.value = "";
        };

        image.src = event.target.result;
    };

    reader.readAsDataURL(file);
});



// reference image functions


function updateReferenceImage() {

    referenceImage.style.left = "50%";
    referenceImage.style.top = "50%";

    referenceImage.style.marginLeft = referenceX + "px";
    referenceImage.style.marginTop = referenceY + "px";

    referenceImage.style.transform =
        "translate(-50%, -50%) scale(" + referenceScale + ")";

    referenceImage.style.opacity = referenceOpacityValue;

}


function showReferenceImage(image) {

    referenceImage.src = image;

    referenceImage.hidden = false;

    referenceTools.hidden = false;

    referenceX = 0;
    referenceY = 0;

    referenceScale = 1;
    referenceOpacityValue = 0.5;

    referenceOpacity.value = 50;
    opacityValue.textContent = "50%";

    referenceZoom.value = 100;
    zoomValue.textContent = "100%";

    updateReferenceImage();

    referenceLoaded = true;

}


addReferenceImage.addEventListener("click", function() {

    referenceImageInput.click();

});


referenceImageInput.addEventListener("change", function() {

    let file = referenceImageInput.files[0];

    if (!file) {
        return;
    }

    if (!file.type.startsWith("image/")) {
        alert("Please select an image");
        referenceImageInput.value = "";
        return;
    }

    let reader = new FileReader();

    reader.onload = function(event) {

        showReferenceImage(event.target.result);

    };

    reader.readAsDataURL(file);

});



referenceOpacity.addEventListener("input", function() {

    referenceOpacityValue = referenceOpacity.value / 100;

    opacityValue.textContent = referenceOpacity.value + "%";

    referenceImage.style.opacity = referenceOpacityValue;

});



referenceZoom.addEventListener("input", function() {

    referenceScale = referenceZoom.value / 100;

    zoomValue.textContent = referenceZoom.value + "%";

    updateReferenceImage();

});



boardArea.addEventListener("pointerdown", function(event) {

    if (!referenceLoaded) {
        return;
    }

    if (event.button === 1) {

        movingReference = true;

        referenceStartX = event.clientX;
        referenceStartY = event.clientY;

        oldReferenceX = referenceX;
        oldReferenceY = referenceY;

        boardArea.setPointerCapture(event.pointerId);

        event.preventDefault();

    }

});



boardArea.addEventListener("pointermove", function(event) {

    if (!movingReference) {
        return;
    }

    referenceX = oldReferenceX + (event.clientX - referenceStartX);

    referenceY = oldReferenceY + (event.clientY - referenceStartY);

    updateReferenceImage();

});



boardArea.addEventListener("pointerup", function(event) {

    if (event.button === 1) {
        movingReference = false;
    }

});


boardArea.addEventListener("pointercancel", function() {

    movingReference = false;

});



boardArea.addEventListener("wheel", function(event) {

    if (!referenceLoaded) {
        return;
    }

    event.preventDefault();

    if (event.deltaY < 0) {
        referenceScale = referenceScale + 0.05;
    } else {
        referenceScale = referenceScale - 0.05;
    }

    if (referenceScale < 0.1) {
        referenceScale = 0.1;
    }

    if (referenceScale > 3) {
        referenceScale = 3;
    }

    referenceZoom.value = referenceScale * 100;

    zoomValue.textContent = Math.round(referenceScale * 100) + "%";

    updateReferenceImage();

}, { passive: false });



resetReference.addEventListener("click", function() {

    referenceX = 0;
    referenceY = 0;

    referenceScale = 1;

    referenceZoom.value = 100;

    zoomValue.textContent = "100%";

    updateReferenceImage();

});



removeReference.addEventListener("click", function() {

    referenceImage.src = "";

    referenceImage.hidden = true;

    referenceTools.hidden = true;

    referenceLoaded = false;

    referenceX = 0;
    referenceY = 0;

    referenceScale = 1;

    referenceOpacityValue = 0.5;

    referenceImageInput.value = "";

});



boardArea.addEventListener("mousedown", function(event) {

    if (event.button === 1) {
        event.preventDefault();
    }

});



referenceImage.addEventListener("dragstart", function(event) {

    event.preventDefault();

});



// grid

grid.addEventListener("click", function() {
    boardArea.classList.toggle("grid-on");
});



// keyboard shortcuts

document.addEventListener("keydown", function(event) {

    if (event.target.tagName === "INPUT" || event.target.tagName === "TEXTAREA") {
        return;
    }

    if (event.key.toLowerCase() === "p") {
        selectTool("pen");
    }

    if (event.key.toLowerCase() === "e") {
        selectTool("eraser");
    }

    if (event.key.toLowerCase() === "l") {
        selectTool("line");
    }

    if (event.key.toLowerCase() === "t") {
        selectTool("text");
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



auth.onAuthStateChanged(function(user) {

    if (user) {

        canvas.width = canvas.clientWidth;
        canvas.height = canvas.clientHeight;

        selectTool("pen");
        saveHistory();

    }

});
