
const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");

const pen = document.getElementById("pen");
const eraser = document.getElementById("eraser");
const color = document.getElementById("color");
const size = document.getElementById("size");

let drawing = false;
let currentTool = "pen";
let currentColor = "#ffffff";
let currentSize = 4;

let history = [];
let historyIndex = -1;

function resizeCanvas() {
    const oldImage = canvas.toDataURL();

    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;

    const img = new Image();

    img.onload = () => {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    };

    img.src = oldImage;
}

function saveHistory() {
    history = history.slice(0, historyIndex + 1);

    history.push(canvas.toDataURL());

    if (history.length > 25) {
        history.shift();
    }

    historyIndex = history.length - 1;
}

function getPosition(e) {
    const rect = canvas.getBoundingClientRect();

    return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
    };
}

function startDrawing(e) {
    drawing = true;

    canvas.setPointerCapture(e.pointerId);

    const pos = getPosition(e);

    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);

    ctx.lineWidth = currentSize;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (currentTool === "eraser") {
        ctx.globalCompositeOperation = "destination-out";
    } else {
        ctx.globalCompositeOperation = "source-over";
        ctx.strokeStyle = currentColor;
    }

    ctx.lineTo(pos.x + 0.1, pos.y + 0.1);
    ctx.stroke();
}

function draw(e) {
    if (!drawing) return;

    const pos = getPosition(e);

    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
}

function stopDrawing() {
    if (!drawing) return;

    drawing = false;

    ctx.closePath();
    ctx.globalCompositeOperation = "source-over";

    saveHistory();
}

canvas.addEventListener("pointerdown", startDrawing);
canvas.addEventListener("pointermove", draw);
canvas.addEventListener("pointerup", stopDrawing);
canvas.addEventListener("pointercancel", stopDrawing);

pen.addEventListener("click", () => {
    currentTool = "pen";

    pen.classList.add("active");
    eraser.classList.remove("active");
});

eraser.addEventListener("click", () => {
    currentTool = "eraser";

    eraser.classList.add("active");
    pen.classList.remove("active");
});

color.addEventListener("input", () => {
    currentColor = color.value;

    currentTool = "pen";

    pen.classList.add("active");
    eraser.classList.remove("active");
});

size.addEventListener("input", () => {
    currentSize = Number(size.value);
});

document.getElementById("undo").addEventListener("click", () => {
    if (historyIndex <= 0) return;

    historyIndex--;

    restoreHistory();
});

document.getElementById("redo").addEventListener("click", () => {
    if (historyIndex >= history.length - 1) return;

    historyIndex++;

    restoreHistory();
});

function restoreHistory() {
    const img = new Image();

    img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    };

    img.src = history[historyIndex];
}

document.getElementById("clear").addEventListener("click", () => {
    if (!confirm("Clear the entire board?")) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    saveHistory();
});

document.getElementById("save").addEventListener("click", () => {
    const link = document.createElement("a");

    link.download = "whiteboard.png";
    link.href = canvas.toDataURL("image/png");

    link.click();
});

window.addEventListener("resize", resizeCanvas);

resizeCanvas();
saveHistory();
