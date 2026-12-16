
const referenceImage = document.getElementById("reference-image");

const referenceTools = document.getElementById("reference-tools");

const referenceOpacity = document.getElementById("reference-opacity");

const opacityValue = document.getElementById("opacity-value");

const referenceZoom = document.getElementById("reference-zoom");

const zoomValue = document.getElementById("zoom-value");

const resetReference = document.getElementById("reset-reference");

const removeReference = document.getElementById("remove-reference");


let referenceX = 0;
let referenceY = 0;

let referenceScale = 1;

let referenceOpacityValue = 0.5;

let movingReference = false;

let referenceStartX = 0;
let referenceStartY = 0;

let oldReferenceX = 0;
let oldReferenceY = 0;

let referenceLoaded = false;



function showReferenceImage(image) {

    referenceImage.src = image;

    referenceImage.hidden = false;

    referenceTools.hidden = false;

    referenceX = 0;
    referenceY = 0;

    referenceScale = 1;

    referenceOpacityValue = 0.5;

    referenceImage.style.left = "50%";
    referenceImage.style.top = "50%";

    referenceImage.style.transform = "translate(-50%, -50%) scale(1)";

    referenceImage.style.opacity = referenceOpacityValue;

    referenceOpacity.value = 50;

    opacityValue.textContent = "50%";

    referenceZoom.value = 100;

    zoomValue.textContent = "100%";

    referenceLoaded = true;

}



function updateReferenceImage() {

    referenceImage.style.left = "50%";

    referenceImage.style.top = "50%";

    referenceImage.style.marginLeft = referenceX + "px";

    referenceImage.style.marginTop = referenceY + "px";

    referenceImage.style.transform =
        "translate(-50%, -50%) scale(" + referenceScale + ")";

    referenceImage.style.opacity = referenceOpacityValue;

}



imageInput.addEventListener("change", function(event) {

    const file = event.target.files[0];

    if (!file) {
        return;
    }

    if (!file.type.startsWith("image/")) {
        alert("Please select an image");
        return;
    }

    const reader = new FileReader();

    reader.onload = function(e) {

        showReferenceImage(e.target.result);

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

        event.preventDefault();

    }

});



window.addEventListener("pointermove", function(event) {

    if (!movingReference) {
        return;
    }

    referenceX = oldReferenceX + (event.clientX - referenceStartX);

    referenceY = oldReferenceY + (event.clientY - referenceStartY);

    updateReferenceImage();

});



window.addEventListener("pointerup", function(event) {

    if (event.button === 1) {

        movingReference = false;

    }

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

    imageInput.value = "";

});



boardArea.addEventListener("mousedown", function(event) {

    if (event.button === 1) {
        event.preventDefault();
    }

});



referenceImage.addEventListener("dragstart", function(event) {

    event.preventDefault();

});
