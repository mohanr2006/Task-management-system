import { useState } from 'react'
import { auth, db } from '../firebase/config'
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth'
import { setDoc, doc } from 'firebase/firestore'

const Login = () => {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [isRegistering, setIsRegistering] = useState(false)
    const [role, setRole] = useState('Worker')
    const [name, setName] = useState('')

    const handleAuth = async (e) => {
        e.preventDefault()
        try {
            if (isRegistering) {
                const { user } = await createUserWithEmailAndPassword(auth, email, password)
                await setDoc(doc(db, 'users', user.uid), {
                    uid: user.uid,
                    email,
                    name,
                    role,
                    createdAt: new Date()
                })
            } else {
                await signInWithEmailAndPassword(auth, email, password)
            }
        } catch (error) {
            alert(error.message)
        }
    }

    return (
        <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '100vh',
            padding: '1rem'
        }}>
            <div className="card animate-fade" style={{ width: '100%', maxWidth: '450px' }}>
                <h2 style={{ fontSize: '2rem', textAlign: 'center', marginBottom: '0.5rem' }}>
                    {isRegistering ? 'Create Account' : 'Welcome Back'}
                </h2>
                <p style={{ color: 'var(--text-muted)', textAlign: 'center', marginBottom: '2rem' }}>
                    {isRegistering ? 'Join our task management platform' : 'Login to manage your assignments'}
                </p>

                <form onSubmit={handleAuth}>
                    {isRegistering && (
                        <>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Name</label>
                            <input
                                type="text"
                                placeholder="Ex: Mohan"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />

                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Role</label>
                            <select value={role} onChange={(e) => setRole(e.target.value)}>
                                <option value="Worker">Worker</option>
                                <option value="Supervisor">Supervisor</option>
                            </select>
                        </>
                    )}

                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Email Address</label>
                    <input
                        type="email"
                        placeholder="name@company.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Password</label>
                    <input
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    <button type="submit" style={{ width: '100%', marginTop: '1rem' }}>
                        {isRegistering ? 'Register Now' : 'Sign In'}
                    </button>
                </form>

                <p style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.95rem' }}>
                    <span style={{ color: 'var(--text-muted)' }}>
                        {isRegistering ? 'Already have an account? ' : "Don't have an account? "}
                    </span>
                    <span
                        onClick={() => setIsRegistering(!isRegistering)}
                        style={{
                            cursor: 'pointer',
                            color: 'var(--primary)',
                            fontWeight: '600',
                            textDecoration: 'underline'
                        }}
                    >
                        {isRegistering ? 'Sign In' : 'Create one'}
                    </span>
                </p>
            </div>
        </div>
    )
}

export default Login
