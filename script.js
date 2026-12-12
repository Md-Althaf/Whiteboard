
const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");

const pen = document.getElementById("pen");
const eraser = document.getElementById("eraser");
const line = document.getElementById("line");

const color = document.getElementById("color");
const size = document.getElementById("size");

let drawing = false;

let currentTool = "pen";

let currentColor = "#ffffff";

let currentSize = 4;

let history = [];
let historyIndex = -1;

let startX = 0;
let startY = 0;

let oldCanvas;

let showGrid = false;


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

    startX = pos.x;
    startY = pos.y;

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

    if (currentTool === "line") {

        oldCanvas = ctx.getImageData(0, 0, canvas.width, canvas.height);

    } else {

        ctx.lineTo(pos.x + 0.1, pos.y + 0.1);

        ctx.stroke();

    }

}


function draw(e) {

    if (!drawing) return;

    const pos = getPosition(e);

    if (currentTool === "line") {

        ctx.putImageData(oldCanvas, 0, 0);

        ctx.beginPath();

        ctx.moveTo(startX, startY);

        ctx.lineTo(pos.x, pos.y);

        ctx.lineWidth = currentSize;

        ctx.strokeStyle = currentColor;

        ctx.lineCap = "round";

        ctx.stroke();

    } else {

        ctx.lineTo(pos.x, pos.y);

        ctx.stroke();

    }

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


function selectTool(tool) {

    currentTool = tool;

    pen.classList.remove("active");
    eraser.classList.remove("active");
    line.classList.remove("active");

    if (tool === "pen") {

        pen.classList.add("active");

    }

    if (tool === "eraser") {

        eraser.classList.add("active");

    }

    if (tool === "line") {

        line.classList.add("active");

    }

}


pen.addEventListener("click", () => {

    selectTool("pen");

});


eraser.addEventListener("click", () => {

    selectTool("eraser");

});


line.addEventListener("click", () => {

    selectTool("line");

});


color.addEventListener("input", () => {

    currentColor = color.value;

    selectTool("pen");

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


document.getElementById("grid").addEventListener("click", () => {

    showGrid = !showGrid;

    document.querySelector("main").classList.toggle("grid-on", showGrid);

});


document.addEventListener("keydown", function(e) {

    if (e.target.tagName === "INPUT") {
        return;
    }

    if (e.ctrlKey && e.key.toLowerCase() === "z") {

        e.preventDefault();

        document.getElementById("undo").click();

    }

    if (e.ctrlKey && e.key.toLowerCase() === "y") {

        e.preventDefault();

        document.getElementById("redo").click();

    }

    if (e.ctrlKey && e.key.toLowerCase() === "s") {

        e.preventDefault();

        document.getElementById("save").click();

    }

    if (e.key.toLowerCase() === "p") {

        document.getElementById("pen").click();

    }

    if (e.key.toLowerCase() === "e") {

        document.getElementById("eraser").click();

    }

    if (e.key.toLowerCase() === "l") {

        document.getElementById("line").click();

    }

    if (e.key === "Delete") {

        document.getElementById("clear").click();

    }

});


window.addEventListener("resize", resizeCanvas);

resizeCanvas();

saveHistory();
