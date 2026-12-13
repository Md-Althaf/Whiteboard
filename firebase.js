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

document.getElementById("google-login").addEventListener("click", function() {

    auth.signInWithPopup(provider)
        .then(function(result) {
            console.log("Signed in:", result.user.displayName);
            alert("Welcome " + result.user.displayName);
        })
        .catch(function(error) {
            console.log(error);
            alert(error.message);
        });

});

console.log("Firebase connected");
