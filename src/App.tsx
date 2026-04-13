import { useState, useEffect } from 'react';
import { auth, db } from './firebase';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { User } from './types';
import Login from './components/Login';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Orders from './components/Orders';
import Users from './components/Users';
import { Toaster } from 'sonner';

export default function App() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [userData, setUserData] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'orders' | 'users'>('dashboard');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
        if (userDoc.exists()) {
          setUserData(userDoc.data() as User);
        } else {
          // Create user doc if it doesn't exist
          const newData: User = {
            uid: firebaseUser.uid,
            email: firebaseUser.email || '',
            balance: 0,
            role: firebaseUser.email === 'projectkoringa@gmail.com' ? 'admin' : 'user',
            displayName: firebaseUser.displayName || '',
            createdAt: serverTimestamp(),
          };
          await setDoc(doc(db, 'users', firebaseUser.uid), newData);
          setUserData(newData);
        }
      } else {
        setUserData(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-zinc-950 text-white">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-zinc-800 border-t-white"></div>
      </div>
    );
  }

  if (!user || !userData || userData.role !== 'admin') {
    return (
      <>
        <Login isNotAdmin={!!user && !!userData && userData.role !== 'admin'} />
        <Toaster position="top-right" theme="dark" />
      </>
    );
  }

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab} user={userData!}>
      {activeTab === 'dashboard' && <Dashboard />}
      {activeTab === 'orders' && <Orders />}
      {activeTab === 'users' && <Users />}
      <Toaster position="top-right" theme="dark" />
    </Layout>
  );
}
