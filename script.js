
// =====================================
// GET HTML ELEMENTS
// =====================================

const scene = document.getElementById("scene");
const envelope = document.getElementById("envelope");
const openButton = document.getElementById("openButton");
const invitationCard = document.getElementById("invitationCard");
const swipeHint = document.getElementById("swipeHint");

const backgroundMusic = document.getElementById("backgroundMusic");
const musicToggle = document.getElementById("musicToggle");

let startY = 0;
let startX = 0;
let isDragging = false;
let ignoreNextClick = false;
let musicTurnedOff = false;


// =====================================
// BACKGROUND MUSIC
// =====================================

backgroundMusic.volume = 0.35;
backgroundMusic.loop = true;

// Display music ON immediately
musicToggle.textContent = "🔊";
musicToggle.setAttribute("aria-label", "Turn music off");
musicToggle.title = "Turn music off";


// Update music button

function updateMusicButton() {

    if (backgroundMusic.paused) {

        musicToggle.textContent = "🔇";
        musicToggle.setAttribute("aria-label", "Turn music on");
        musicToggle.title = "Turn music on";

    } else {

        musicToggle.textContent = "🔊";
        musicToggle.setAttribute("aria-label", "Turn music off");
        musicToggle.title = "Turn music off";

    }

}


// =====================================
// AUTOMATIC MUSIC PLAYBACK
// =====================================

async function startMusic() {

    if (musicTurnedOff) return;

    if (!backgroundMusic.paused) return;

    try {

        await backgroundMusic.play();
        updateMusicButton();

    } catch (error) {

        // Browser may block autoplay with sound.
        // Keep the ON icon visible.

        musicToggle.textContent = "🔊";

        console.log("Automatic music playback was blocked:", error);

    }

}


// Try immediately when JavaScript loads
startMusic();


// Try again when page finishes loading
window.addEventListener("load", startMusic);


// Retry when browser allows playback after interaction
document.addEventListener("pointerdown", function(event) {

    if (event.target.closest("#musicToggle")) return;

    if (!musicTurnedOff && backgroundMusic.paused) {
        startMusic();
    }

}, { passive: true });

document.addEventListener("keydown", function() {

    if (!musicTurnedOff && backgroundMusic.paused) {
        startMusic();
    }

});


// =====================================
// MUSIC BUTTON - ON / OFF
// =====================================

musicToggle.addEventListener("click", async function(event) {

    event.stopPropagation();

    if (!backgroundMusic.paused) {

        // Turn music OFF
        musicTurnedOff = true;
        backgroundMusic.pause();

    } else {

        // Turn music ON
        musicTurnedOff = false;

        try {

            await backgroundMusic.play();

        } catch (error) {

            console.log("Unable to start music:", error);

        }

    }

    updateMusicButton();

});


// Keep icon updated

backgroundMusic.addEventListener("play", updateMusicButton);
backgroundMusic.addEventListener("pause", updateMusicButton);


// Check if music file is missing

backgroundMusic.addEventListener("error", function() {

    console.error(
        "Music file could not be loaded. Check that music.mp3 is in the website folder."
    );

});


// =====================================
// STAGE 1: OPEN ENVELOPE
// =====================================

function openInvitation() {

    if (scene.classList.contains("emerged")) {
        return;
    }

    scene.classList.add("emerged");

    swipeHint.textContent =
        "↑ Swipe up or tap the card to unfold your invitation";

    openButton.textContent = "Envelope opened";
    openButton.disabled = true;

}


// =====================================
// STAGE 2: UNFOLD INVITATION
// =====================================

function unfoldInvitation() {

    if (!scene.classList.contains("emerged")) {
        return;
    }

    if (scene.classList.contains("unfolded")) {
        return;
    }

    scene.classList.add("unfolded");

    swipeHint.textContent =
        "A celebration of 25 beautiful years ❤️";

}


// =====================================
// ENVELOPE CLICK
// =====================================

envelope.addEventListener("click", openInvitation);


// Keyboard support

envelope.addEventListener("keydown", function(event) {

    if (event.key === "Enter" || event.key === " ") {

        event.preventDefault();

        openInvitation();

    }

});


// Open button click

openButton.addEventListener("click", openInvitation);


// =====================================
// STAGE 3: SWIPE UP TO UNFOLD
// =====================================

invitationCard.addEventListener("pointerdown", function(event) {

    if (!scene.classList.contains("emerged")) {
        return;
    }

    if (scene.classList.contains("unfolded")) {
        return;
    }

    startY = event.clientY;
    startX = event.clientX;

    isDragging = true;
    ignoreNextClick = false;

    invitationCard.setPointerCapture(event.pointerId);

});


// Detect swipe

invitationCard.addEventListener("pointerup", function(event) {

    if (!isDragging) {
        return;
    }

    isDragging = false;

    const differenceY = startY - event.clientY;
    const differenceX = Math.abs(startX - event.clientX);

    if (
        differenceY > 35 &&
        differenceY > differenceX
    ) {

        ignoreNextClick = true;

        unfoldInvitation();

    }

});


// Cancel swipe

invitationCard.addEventListener("pointercancel", function() {

    isDragging = false;

});


// =====================================
// TAP CARD TO UNFOLD
// =====================================

invitationCard.addEventListener("click", function() {

    if (ignoreNextClick) {
        ignoreNextClick = false;
        return;
    }

    if (
        scene.classList.contains("emerged") &&
        !scene.classList.contains("unfolded")
    ) {

        unfoldInvitation();

    }

});
