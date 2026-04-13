import { Injectable, inject } from '@angular/core';
import {
  Auth,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  authState, setPersistence,
  browserLocalPersistence, updateProfile, createUserWithEmailAndPassword
} from '@angular/fire/auth';
import { Firestore, collection, query, where, getDocs } from '@angular/fire/firestore';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private auth = inject(Auth);
  private firestore = inject(Firestore);
  public user$ = authState(this.auth);

  async loginWithEmail(email: string, password: string) {
    await setPersistence(this.auth, browserLocalPersistence);
    const res = await signInWithEmailAndPassword(this.auth, email, password);
    return res.user;
  }

  async loginWithUsername(username: string, password: string) {
    const usersRef = collection(this.firestore, 'Users');
    const q = query(usersRef, where('username', '==', username));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      throw new Error('Username not found');
    }

    const userDoc = querySnapshot.docs[0];
    const userData = userDoc.data();
    const email = userData['email'];

    if (!email) {
      throw new Error('Email not found for this username');
    }

    return this.loginWithEmail(email, password);
  }

  async loginWithGoogle() {
    await setPersistence(this.auth, browserLocalPersistence);
    const provider = new GoogleAuthProvider();
    const res = await signInWithPopup(this.auth, provider);
    return res.user;
  }

  async logout() {
    await signOut(this.auth);
  }

  async registerWithEmail(name: string, email: string, password: string) {
    try {
      const res = await createUserWithEmailAndPassword(this.auth, email, password);
      await updateProfile(res.user, { displayName: name });
      return res.user;
    } catch (error) {
      throw error;
    }
  }

}
