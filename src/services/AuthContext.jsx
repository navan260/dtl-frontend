import { createContext, useContext, useState, useEffect } from 'react';
import { auth, db } from '../firebase';
import {
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut,
    onAuthStateChanged
} from 'firebase/auth';
import { ref, get, set, child } from 'firebase/database';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
                try {
                    // Fetch user role and details from Realtime Database
                    // Path: users/{uid}
                    const dbRef = ref(db);
                    const snapshot = await get(child(dbRef, `users/${firebaseUser.uid}`));

                    if (snapshot.exists()) {
                        setUser({ ...firebaseUser, ...snapshot.val() });
                    } else {
                        console.warn("No user profile found in Realtime Database");
                        setUser({ ...firebaseUser, role: 'patient' });
                    }
                } catch (error) {
                    console.error("Error fetching user profile:", error);
                    setUser(firebaseUser);
                }
            } else {
                setUser(null);
            }
            setLoading(false);
        });

        return unsubscribe;
    }, []);

    const login = async (email, password) => {
        return signInWithEmailAndPassword(auth, email, password);
    };

    const register = async (name, email, password) => {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const firebaseUser = userCredential.user;

        // Assign role based on email domain
        const isDoctor = email.toLowerCase().includes('doctor') || email.toLowerCase().includes('mediscan');
        const role = isDoctor ? 'doctor' : 'patient';

        const userData = {
            uid: firebaseUser.uid,
            name,
            email,
            role,
            createdAt: new Date().toISOString()
        };

        // Create user profile in Realtime Database
        await set(ref(db, 'users/' + firebaseUser.uid), userData);

        setUser({ ...firebaseUser, ...userData });
        return firebaseUser;
    };

    const logout = async () => {
        await signOut(auth);
        setUser(null);
        localStorage.removeItem('ocr_user');
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
