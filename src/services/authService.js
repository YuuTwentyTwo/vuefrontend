import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup
} from 'firebase/auth'
import { 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc,
  serverTimestamp
} from 'firebase/firestore'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { auth, db, storage } from '../config/firebase.js'

export const authService = {
  // Sign in with email and password
  async signIn(email, password) {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password)
      const user = userCredential.user
      
      // Get user data from Firestore
      const userDoc = await getDoc(doc(db, 'users', user.uid))
      const userData = userDoc.exists() ? userDoc.data() : null
      
      return { user, userData }
    } catch (error) {
      throw error
    }
  },

  // Sign up with email and password
  async signUp(email, password, displayName) {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password)
      const user = userCredential.user
      
      // Update display name
      if (displayName) {
        await updateProfile(user, { displayName })
      }
      
      // Create user document in Firestore
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        email: user.email,
        displayName: displayName || '',
        photoURL: '',
        birthdate: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      })
      
      // Get user data
      const userDoc = await getDoc(doc(db, 'users', user.uid))
      const userData = userDoc.data()
      
      return { user, userData }
    } catch (error) {
      throw error
    }
  },

  // Sign in with Google
  async signInWithGoogle() {
    try {
      const provider = new GoogleAuthProvider()
      const userCredential = await signInWithPopup(auth, provider)
      const user = userCredential.user
      
      // Check if user document exists
      const userDoc = await getDoc(doc(db, 'users', user.uid))
      
      if (!userDoc.exists()) {
        // Create user document if doesn't exist
        await setDoc(doc(db, 'users', user.uid), {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName || '',
          photoURL: user.photoURL || '',
          birthdate: '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        })
      }
      
      const userData = userDoc.exists() ? userDoc.data() : {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName || '',
        photoURL: user.photoURL || '',
        birthdate: ''
      }
      
      return { user, userData }
    } catch (error) {
      throw error
    }
  },

  // Sign out
  async signOut() {
    try {
      await signOut(auth)
      localStorage.removeItem('user_profile')
    } catch (error) {
      throw error
    }
  },

  // Listen to auth state changes
  onAuthStateChanged(callback) {
    return onAuthStateChanged(auth, callback)
  },

  // Get current user
  getCurrentUser() {
    return auth.currentUser
  },

  // Update user profile
  async updateUserProfile(userId, data) {
    try {
      const userRef = doc(db, 'users', userId)
      await updateDoc(userRef, {
        ...data,
        updatedAt: serverTimestamp()
      })
      
      // Update Firebase Auth profile if needed
      if (data.displayName && auth.currentUser) {
        await updateProfile(auth.currentUser, { displayName: data.displayName })
      }
      
      // Get updated user data
      const userDoc = await getDoc(userRef)
      return userDoc.data()
    } catch (error) {
      throw error
    }
  },

  // Upload profile photo
  async uploadProfilePhoto(userId, file) {
    try {
      const storageRef = ref(storage, `users/${userId}/profile/${Date.now()}_${file.name}`)
      await uploadBytes(storageRef, file)
      const downloadURL = await getDownloadURL(storageRef)
      
      // Update user document with photo URL
      await this.updateUserProfile(userId, { photoURL: downloadURL })
      
      // Update Firebase Auth profile
      if (auth.currentUser) {
        await updateProfile(auth.currentUser, { photoURL: downloadURL })
      }
      
      return downloadURL
    } catch (error) {
      throw error
    }
  },

  // Get user data from Firestore
  async getUserData(userId) {
    try {
      const userDoc = await getDoc(doc(db, 'users', userId))
      if (userDoc.exists()) {
        return userDoc.data()
      }
      return null
    } catch (error) {
      throw error
    }
  }
}

