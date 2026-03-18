import { Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { onAuthStateChanged } from 'firebase/auth'
import { auth, db } from './firebase/config'
import { doc, getDoc } from 'firebase/firestore'
import { setUser, clearUser, setLoading } from './store/authSlice'

import Login from './pages/Login'
import SupervisorDashboard from './pages/SupervisorDashboard'
import WorkerView from './pages/WorkerView'
import AuthGuard from './components/AuthGuard'

function App() {
    const dispatch = useDispatch()
    const { user, loading, role } = useSelector((state) => state.auth)

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
                try {
                    const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid))
                    const userData = userDoc.data()
                    dispatch(setUser({
                        user: {
                            uid: firebaseUser.uid,
                            email: firebaseUser.email,
                        },
                        role: userData?.role || 'Worker',
                    }))
                } catch (error) {
                    console.error("Error fetching user role:", error)
                    dispatch(setUser({
                        user: {
                            uid: firebaseUser.uid,
                            email: firebaseUser.email,
                        },
                        role: 'Worker',
                    }))
                }
            } else {
                dispatch(clearUser())
            }
            dispatch(setLoading(false))
        })

        return () => unsubscribe()
    }, [dispatch])

    if (loading) {
        return (
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '100vh',
                color: 'white',
                background: '#0f172a'
            }}>
                <h2>Loading...</h2>
            </div>
        )
    }

    return (
        <Routes>
            <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
            <Route path="/" element={
                <AuthGuard>
                    {role === 'Supervisor' ? <SupervisorDashboard /> : <WorkerView />}
                </AuthGuard>
            } />
            <Route path="*" element={<Navigate to="/" />} />
        </Routes>
    )
}

export default App
