import { useState, useEffect } from 'react'
import { db, auth, storage } from '../firebase/config'
import {
    collection,
    query,
    onSnapshot,
    doc,
    updateDoc,
    where
} from 'firebase/firestore'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'

const WorkerView = () => {
    const [tasks, setTasks] = useState([])
    const [uploading, setUploading] = useState(false)

    useEffect(() => {
        if (!auth.currentUser) return

        const q = query(collection(db, 'tasks'), where('assignedTo', '==', auth.currentUser.uid))
        const unsubscribe = onSnapshot(q, (snapshot) => {
            setTasks(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })))
        })

        return () => unsubscribe()
    }, [])

    const handleStatusUpdate = async (taskId, newStatus) => {
        try {
            await updateDoc(doc(db, 'tasks', taskId), { status: newStatus })
        } catch (error) {
            alert(error.message)
        }
    }

    const handleFileUpload = async (taskId, file) => {
        if (!file) return
        setUploading(taskId)
        try {
            const storageRef = ref(storage, `proofs/${taskId}_${Date.now()}`)
            await uploadBytes(storageRef, file)
            const url = await getDownloadURL(storageRef)
            await updateDoc(doc(db, 'tasks', taskId), {
                proofImageUrl: url,
                status: 'Completed'
            })
        } catch (error) {
            alert(error.message)
        } finally {
            setUploading(false)
        }
    }

    const getStatusStyle = (status) => {
        switch (status) {
            case 'Pending': return { background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b' }
            case 'In-Progress': return { background: 'rgba(59, 130, 246, 0.15)', color: '#3b82f6' }
            case 'Completed': return { background: 'rgba(16, 185, 129, 0.15)', color: '#10b981' }
            default: return { background: 'rgba(100, 116, 139, 0.15)', color: '#64748b' }
        }
    }

    return (
        <div className="container animate-fade">
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
                <div>
                    <h1>My Assignments</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Focus on your current tasks and progress</p>
                </div>
                <button onClick={() => auth.signOut()} style={{ background: 'transparent', border: '1px solid var(--glass-border)' }}>
                    Log Out
                </button>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
                {tasks.map(task => (
                    <div key={task.id} className="card" style={{ display: 'flex', flexDirection: 'column' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                            <span style={{
                                padding: '0.25rem 0.75rem',
                                borderRadius: '8px',
                                fontSize: '0.75rem',
                                fontWeight: '600',
                                textTransform: 'uppercase',
                                ...getStatusStyle(task.status)
                            }}>
                                {task.status}
                            </span>
                        </div>

                        <h4 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{task.title}</h4>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem', flex: 1 }}>
                            {task.description}
                        </p>

                        <div style={{ marginTop: 'auto', paddingTop: '1.5rem', borderTop: '1px solid var(--glass-border)' }}>
                            {task.status === 'Pending' && (
                                <button onClick={() => handleStatusUpdate(task.id, 'In-Progress')} style={{ width: '100%' }}>
                                    Accept & Start
                                </button>
                            )}

                            {task.status === 'In-Progress' && (
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.75rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                        Upload Proof of Work
                                    </label>
                                    <label className="button" style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        background: 'var(--primary)',
                                        padding: '0.75rem',
                                        borderRadius: '12px',
                                        cursor: 'pointer',
                                        fontWeight: '600',
                                        textAlign: 'center',
                                        color: 'white'
                                    }}>
                                        {uploading === task.id ? 'Uploading...' : '📁 Select File'}
                                        <input
                                            type="file"
                                            style={{ display: 'none' }}
                                            onChange={(e) => handleFileUpload(task.id, e.target.files[0])}
                                            disabled={uploading === task.id}
                                        />
                                    </label>
                                </div>
                            )}

                            {task.status === 'Completed' && (
                                <div style={{ textAlign: 'center', color: 'var(--accent)', fontWeight: '600', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                                    <span>✓ Mission Accomplished</span>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
                {tasks.length === 0 && (
                    <div className="card" style={{ gridColumn: '1/-1', textAlign: 'center', padding: '4rem' }}>
                        <p style={{ fontSize: '1.25rem', color: 'var(--text-muted)' }}>No tasks assigned yet. Enjoy the break!</p>
                    </div>
                )}
            </div>
        </div>
    )
}

export default WorkerView
