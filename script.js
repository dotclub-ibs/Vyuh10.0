// ===================================================
// FIREBASE CONFIGURATION & INITIALIZATION
// NOTE: REPLACE THE PLACEHOLDERS BELOW WITH YOUR ACTUAL FIREBASE PROJECT CONFIG
// ===================================================
const firebaseConfig = {
    apiKey: "AIzaSyAWZVrwf2Xw6zITpSMbAg_Eq3t6lCMl-W0",
    authDomain: "vyuh-fb895.firebaseapp.com",
    projectId: "vyuh-fb895",
    storageBucket: "vyuh-fb895.firebasestorage.app",
    messagingSenderId: "506695583246",
    appId: "1:506695583246:web:3998ad1468f5c48eb21e5f"
};

let db;
try {
    firebase.initializeApp(firebaseConfig);
    db = firebase.firestore();
    console.log("Firebase initialized successfully.");
} catch (error) {
    console.error("Firebase Initialization Error:", error);
    document.getElementById('error-message').innerText = 'System Error: Cannot connect to Galactic Database (Firebase). Check console for details.';
}

// Global Variables
let startTime = null;
let timerInterval = null;

// ===================================================
// TIMER FUNCTIONALITY
// ===================================================

/**
 * @function startTimer
 * Initializes the global startTime and begins updating the clock display.
 */
function startTimer() {
    startTime = Date.now(); 

    if (timerInterval) clearInterval(timerInterval);

    timerInterval = setInterval(() => {
        const duration = Date.now() - startTime; // Time elapsed in ms

        // Calculate HH:MM:SS
        const seconds = Math.floor((duration / 1000) % 60);
        const minutes = Math.floor((duration / (1000 * 60)) % 60);
        const hours = Math.floor((duration / (1000 * 60 * 60)));

        // Format to HH:MM:SS
        const displayTime = 
            String(hours).padStart(2, '0') + ":" +
            String(minutes).padStart(2, '0') + ":" +
            String(seconds).padStart(2, '0');

        document.getElementById('timer').innerText = displayTime;
    }, 1000);
    console.log("Timer started.");
}


// ===================================================
// FIREBASE DATA RECORDING FUNCTION
// ===================================================

/**
 * @function saveParticipantData
 * Records initial team details and start time to the 'users' collection.
 * Uses the teamName/teamNumber/Timestamp combination to generate a unique UID for tracking.
 * @param {object} teamData - Object containing teamName, teamNumber, and email.
 * @returns {string|null} The unique identifier (UID) if successful, otherwise null.
 */
async function saveParticipantData(teamData) {
    if (!db) {
        console.error("Database connection failed. Aborting save.");
        return null;
    }

    // 1. Generate a unique ID based on the team's data and current timestamp
    const initialData = {
        team_name: teamData.teamName,
        team_no: parseInt(teamData.teamNumber), // Store as number
        email_id: teamData.email,
        enetr_time: firebase.firestore.FieldValue.serverTimestamp(), // Exact required field name
    };
    
    // Use the teamName and the current client time for a unique UID.
    // NOTE: For robustness, a real application might use Firebase Authentication UID or a callable function to generate a truly unique, collision-proof ID.
    const uniqueTeamUid = `${teamData.teamName.replace(/\s/g, '_')}_${Date.now()}`;

    try {
        // Save to the 'users' collection under the generated UID
        await db.collection("users").doc(uniqueTeamUid).set(initialData);

        // Display the UID for tracking/debugging
        document.getElementById('doc-id-display').innerText = uniqueTeamUid;
        console.log("User data successfully written with UID:", uniqueTeamUid);
        return uniqueTeamUid;

    } catch (e) {
        console.error("Error adding document: ", e);
        document.getElementById('error-message').innerText = 'ERROR: Failed to save initial data to the database.';
        return null;
    }
}


// ===================================================
// REGISTRATION FORM LOGIC
// ===================================================

/**
 * @function validateEmail
 * Checks if the provided string is a valid email format.
 * @param {string} email - The email string to validate.
 * @returns {boolean} True if the email is valid, false otherwise.
 */
function validateEmail(email) {
    const re = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    return re.test(String(email).toLowerCase());
}

/**
 * @function handleSubmit
 * Handles form submission: validates, saves data, starts timer, and switches UI.
 * @param {Event} e - The form submit event.
 */
async function handleSubmit(e) {
    e.preventDefault();

    const teamName = document.getElementById('teamName').value.trim();
    const teamNumber = document.getElementById('teamNumber').value.trim();
    const email = document.getElementById('email').value.trim();
    const errorMessage = document.getElementById('error-message');

    // --- Validation ---
    if (!validateEmail(email)) {
        errorMessage.innerText = 'INVALID: Please enter a proper email format (e.g., user@domain.com).';
        return;
    }
    
    if (teamNumber.length !== 3) {
        errorMessage.innerText = 'INVALID: Team Number must be exactly 3 digits.';
        return;
    }

    errorMessage.innerText = ''; // Clear previous errors

    const teamData = { teamName, teamNumber, email };

    // --- Data Saving ---
    const uid = await saveParticipantData(teamData);

    // Ensure data was successfully saved before starting the game
    if (uid) {
        // --- Game Start ---
        startTimer();

        // --- UI Transition ---
        document.getElementById('registration-panel').classList.add('hidden');
        document.getElementById('game-status').classList.remove('hidden');
        
        console.log("Registration successful. Game session started for UID:", uid);
    }
}


// ===================================================
// EVENT LISTENERS
// ===================================================

document.addEventListener('DOMContentLoaded', () => {
    // Attach the submission handler to the form
    const form = document.getElementById('registration-form');
    if (form) {
        form.addEventListener('submit', handleSubmit);
    }
});