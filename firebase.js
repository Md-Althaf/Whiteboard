const firebaseConfig = {
    apiKey: "AIzaSyDDWIhOrTzKr8MCNIU_RMaL42DkqaUG_8A",
    authDomain: "whiteboard-36854.firebaseapp.com",
    projectId: "whiteboard-36854",
    storageBucket: "whiteboard-36854.firebasestorage.app",
    messagingSenderId: "1043929284718",
    appId: "1:1043929284718:web:7a306311764695599f667f"
};


firebase.initializeApp(firebaseConfig);

const auth = firebase.auth();

window.auth = auth;

const provider = new firebase.auth.GoogleAuthProvider();

const login = document.getElementById("login");
const googleLogin = document.getElementById("google-login");

const account = document.getElementById("account");
const userName = document.getElementById("user-name");
const logout = document.getElementById("logout");

const toolbar = document.querySelector(".toolbar");
const board = document.getElementById("board-area");


googleLogin.addEventListener("click", function() {

    auth.signInWithPopup(provider)
        .then(function(result) {
            console.log("Signed in:", result.user.displayName);
        })
        .catch(function(error) {
            console.log(error);
            alert(error.message);
        });

});


auth.onAuthStateChanged(function(user) {

    if (user) {

        login.hidden = true;
        account.hidden = false;
        toolbar.hidden = false;
        board.hidden = false;

        userName.textContent = "Hello, " + user.displayName;

    } else {

        login.hidden = false;
        account.hidden = true;
        toolbar.hidden = true;
        board.hidden = true;

    }

});


logout.addEventListener("click", function() {

    auth.signOut();

});


console.log("Firebase connected");
