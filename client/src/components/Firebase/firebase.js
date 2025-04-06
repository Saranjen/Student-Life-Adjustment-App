import { StayCurrentLandscapeOutlined } from '@mui/icons-material';
import { initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut, sendPasswordResetEmail, updatePassword, createUserWithEmailAndPassword } from "firebase/auth";
import { getFirestore, doc, setDoc, getDoc } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCbaX6dge7ScwwV8tIBby2bViZYvL8WSRk",
  authDomain: "mse-342-group-6-1cde5.firebaseapp.com",
  projectId: "mse-342-group-6-1cde5",
  storageBucket: "mse-342-group-6-1cde5.firebasestorage.app",
  messagingSenderId: "956668591745",
  appId: "1:956668591745:web:892a526b4e03caf2581780"
};

  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app);



class Firebase {
  constructor() {
    this.auth = auth;
    this.db = db;
  }
  
  // *** Auth API ***

  doCreateUserWithEmailAndPassword = async (email, password, firstName, username) => {
    const userCredential = await createUserWithEmailAndPassword(this.auth, email, password);
    const user = userCredential.user;

    await setDoc(doc(this.db, "users", user.uid), {
      uid: user.uid,
      email: email,
      firstName: firstName,
      username: username,
      createdAt: new Date()
    });

    console.log("User created with first name: ", firstName)
    console.log("User created with username: ", username)


    return user;
  };

  doSignInWithEmailAndPassword = (email, password) =>
  signInWithEmailAndPassword(this.auth, email, password);

  doSignOut = () => signOut(this.auth);

  doPasswordReset = (email) => sendPasswordResetEmail(this.auth, email);

  doPasswordUpdate = (password) => updatePassword(this.auth.currentUser, password);

  getUserProfile = async (uid) => {
    const userDoc = await getDoc(doc(this.db, "users", uid));
    return userDoc.exists() ? userDoc.data() : null;
  };

  doGetIdToken = (bool) => {
    return this.auth.currentUser.getIdToken(/* forceRefresh */ bool);
  }

  doGetUserByEmail = email => this.auth.getUserByEmail(email);

}

export { auth,
  db,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  doc,
  setDoc,
  getDoc };
