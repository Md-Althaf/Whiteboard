const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");

const socket = io();

const createRoom = document.getElementById("create-room");
const joinRoom = document.getElementById("join-room");
const roomCode = document.getElementById("room-code");
const groupStatus = document.getElementById("group-status");

let remoteDrawings = {};

socket.on("connect", function() {
    console.log("connected to server");
});


createRoom.addEventListener("click", function() {

    socket.emit("create-room", function(result) {

        if (result.success) {

            roomCode.value = result.code;
            groupStatus.textContent = "Group: " + result.code;

        } else {

            groupStatus.textContent = "Could not create group";

        }

    });

});


joinRoom.addEventListener("click", function() {

    let code = roomCode.value.trim();

    if (!code) {
        groupStatus.textContent = "Enter a group code first";
        return;
    }

    socket.emit("join-room", code, function(result) {

        if (result.success) {

            roomCode.value = result.code;
            groupStatus.textContent = "Group: " + result.code;

        } else {

            groupStatus.textContent = result.message;

        }

    });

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

const referenceOpacity = document.getElementById("reference-opacity");
const opacityValue = document.getElementById("opacity-value");

const referenceZoom = document.getElementById("reference-zoom");
const zoomValue = document.getElementById("zoom-value");

const resetReference = document.getElementById("reset-reference");
const removeReference = document.getElementById("remove-reference");


let currentTool = "pen";
let currentColor = "#000000";
let currentSize = 2;
let pixelRatio = window.devicePixelRatio || 1;

let drawing = false;
let startX = 0;
let startY = 0;
let oldImage = null;

let history = [];
let historyIndex = -1;


let world = document.getElementById("world");

let worldWidth = 3000;
let worldHeight = 2000;

let movingBoard = false;

let boardMouseX = 0;
let boardMouseY = 0;

let boardScrollX = 0;
let boardScrollY = 0;


let referenceLoaded = false;

let referenceX = 0;
let referenceY = 0;

let referenceScale = 1;
let referenceOpacityValue = 0.5;

let referenceDragging = false;

let referenceStartX = 0;
let referenceStartY = 0;

let referenceMouseX = 0;
let referenceMouseY = 0;


function setupWorld() {

    if (!world) {

        world = document.createElement("div");
        world.id = "world";
        boardArea.insertBefore(world, boardArea.firstChild);

    }

    world.appendChild(referenceImage);
    world.appendChild(canvas);

    boardArea.style.overflow = "auto";
    boardArea.style.position = "relative";

    world.style.position = "relative";
    world.style.width = worldWidth + "px";
    world.style.height = worldHeight + "px";

    referenceImage.style.position = "absolute";
    referenceImage.style.maxWidth = "none";
    referenceImage.style.maxHeight = "none";
    referenceImage.style.pointerEvents = "none";
    referenceImage.style.zIndex = "1";

    canvas.style.position = "absolute";
    canvas.style.left = "0px";
    canvas.style.top = "0px";
    canvas.style.width = worldWidth + "px";
    canvas.style.height = worldHeight + "px";
    canvas.style.zIndex = "2";

}


function resizeCanvas() {
    let oldImage = canvas.toDataURL();

    canvas.width = worldWidth * pixelRatio;
    canvas.height = worldHeight * pixelRatio;

    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    let image = new Image();

    image.onload = function() {
        ctx.drawImage(image, 0, 0, worldWidth, worldHeight);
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
        ctx.clearRect(0, 0, worldWidth, worldHeight);
        ctx.drawImage(image, 0, 0, worldWidth, worldHeight);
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


function updateReferenceImage() {

    referenceImage.style.left = referenceX + "px";
    referenceImage.style.top = referenceY + "px";

    referenceImage.style.transform = "scale(" + referenceScale + ")";

    referenceImage.style.opacity = referenceOpacityValue;
}


function resetReferenceImage() {

    if (!referenceLoaded) {
        return;
    }

    let width = referenceImage.naturalWidth;
    let height = referenceImage.naturalHeight;

    let scale = Math.min(
        world.clientWidth / width,
        world.clientHeight / height,
        1
    );
    width = width * scale;
    height = height * scale;

    referenceImage.style.width = width + "px";
    referenceImage.style.height = height + "px";

    referenceX = (world.clientWidth - width) / 2;
    referenceY = (world.clientHeight - height) / 2;

    referenceScale = 1;

    referenceZoom.value = 100;
    zoomValue.textContent = "100%";

    updateReferenceImage();
}


function showReferenceImage(file) {

    if (!file) {
        return;
    }
    let reader = new FileReader();

    reader.onload = function(event) {

        referenceImage.onload = function() {

            referenceLoaded = true;

            referenceImage.hidden = false;

            referenceOpacityValue = 0.5;

            referenceOpacity.value = 50;
            opacityValue.textContent = "50%";

            resetReferenceImage();

            updateReferenceImage();

        };

        referenceImage.src = event.target.result;
    };
    reader.readAsDataURL(file);
}


addReferenceImage.addEventListener("click", function() {
    referenceImageInput.click();
});


referenceImageInput.addEventListener("change", function() {

    let file = referenceImageInput.files[0];

    if (!file) {
        return;
    }

    showReferenceImage(file);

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


resetReference.addEventListener("click", function() {
    resetReferenceImage();
});


removeReference.addEventListener("click", function() {
    referenceImage.src = "";

    referenceImage.hidden = true;

    referenceLoaded = false;

    referenceX = 0;
    referenceY = 0;

    referenceScale = 1;

    referenceOpacityValue = 0.5;

    referenceOpacity.value = 50;
    opacityValue.textContent = "50%";

    referenceZoom.value = 100;
    zoomValue.textContent = "100%";

    referenceImageInput.value = "";

});


boardArea.addEventListener("contextmenu", function(event) {
    event.preventDefault();
});


boardArea.addEventListener("mousedown", function(event) {

    if (event.button === 2) {

        event.preventDefault();

        movingBoard = true;

        boardMouseX = event.clientX;
        boardMouseY = event.clientY;

        boardScrollX = boardArea.scrollLeft;
        boardScrollY = boardArea.scrollTop;

        return;
    }


    if (event.button !== 1 || !referenceLoaded) {
        return;
    }

    event.preventDefault();

    referenceDragging = true;

    referenceMouseX = event.clientX;
    referenceMouseY = event.clientY;

    referenceStartX = referenceX;
    referenceStartY = referenceY;

});


document.addEventListener("mousemove", function(event) {

    if (movingBoard) {

        let moveX = event.clientX - boardMouseX;
        let moveY = event.clientY - boardMouseY;
        boardArea.scrollLeft = boardScrollX - moveX;
        boardArea.scrollTop = boardScrollY - moveY;

        return;
    }

    if (!referenceDragging) {
        return;
    }

    let moveX = event.clientX - referenceMouseX;
    let moveY = event.clientY - referenceMouseY;

    referenceX = referenceStartX + moveX;
    referenceY = referenceStartY + moveY;

    updateReferenceImage();

});


document.addEventListener("mouseup", function(event) {

    if (event.button === 2) {
        movingBoard = false;
    }

    if (event.button === 1) {
        referenceDragging = false;
    }

});


window.addEventListener("blur", function() {
    movingBoard = false;
    referenceDragging = false;
});


boardArea.addEventListener("wheel", function(event) {

    if (!referenceLoaded) {
        return;
    }

    event.preventDefault();

    let change = event.deltaY < 0 ? 5 : -5;
    let newZoom = Number(referenceZoom.value) + change;

    if (newZoom < 20) {
        newZoom = 20;
    }

    if (newZoom > 300) {
        newZoom = 300;
    }

    referenceZoom.value = newZoom;

    referenceScale = newZoom / 100;

    zoomValue.textContent = newZoom + "%";

    updateReferenceImage();

}, { passive: false });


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

    if (event.button !== 0) {
        return;
    }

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


grid.addEventListener("click", function() {
    document.getElementById("board-area").classList.toggle("grid-on");
});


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

        boardArea.hidden = false;

        setupWorld();

        canvas.width = worldWidth * pixelRatio;
        canvas.height = worldHeight * pixelRatio;

        ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
        canvas.style.imageRendering = "auto";

        selectTool("pen");
        saveHistory();

    } else {

        boardArea.hidden = true;

    }

});