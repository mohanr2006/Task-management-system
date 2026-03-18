import { useState, useEffect } from 'react'
import { db, auth } from '../firebase/config'
import {
    collection,
    query,
    onSnapshot,
    addDoc,
    getDocs,
    where,
    serverTimestamp
} from 'firebase/firestore'

const SupervisorDashboard = () => {
    const [tasks, setTasks] = useState([])
    const [workers, setWorkers] = useState([])
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [newTask, setNewTask] = useState({ title: '', assignedTo: '', description: '' })

    useEffect(() => {
        const q = query(collection(db, 'tasks'))
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const tasksData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
            setTasks(tasksData)
        })

        const fetchWorkers = async () => {
            const qw = query(collection(db, 'users'), where('role', '==', 'Worker'))
            const snapshot = await getDocs(qw)
            setWorkers(snapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() })))
        }

        fetchWorkers()
        return () => unsubscribe()
    }, [])

    const handleCreateTask = async (e) => {
        e.preventDefault()
        try {
            const worker = workers.find(w => w.uid === newTask.assignedTo)
            await addDoc(collection(db, 'tasks'), {
                ...newTask,
                assignedToName: worker?.name || 'Unknown',
                createdBy: auth.currentUser.uid,
                status: 'Pending',
                timestamp: serverTimestamp(),
                proofImageUrl: ''
            })
            setIsModalOpen(false)
            setNewTask({ title: '', assignedTo: '', description: '' })
        } catch (error) {
            alert(error.message)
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
                    <h1>Supervisor Dashboard</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Manage and track your team's performance</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button onClick={() => setIsModalOpen(true)} style={{ background: 'var(--secondary)' }}>
                        + Create Task
                    </button>
                    <button onClick={() => auth.signOut()} style={{ background: 'transparent', border: '1px solid var(--glass-border)' }}>
                        Log Out
                    </button>
                </div>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
                {tasks.map(task => (
                    <div key={task.id} className="card">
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
                            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                {task.timestamp?.toDate().toLocaleDateString() || 'Just now'}
                            </p>
                        </div>

                        <h4 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{task.title}</h4>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem', minHeight: '3rem' }}>
                            {task.description}
                        </p>

                        <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.6rem' }}>
                                    {task.assignedToName?.charAt(0)}
                                </div>
                                <span style={{ fontSize: '0.85rem' }}>{task.assignedToName}</span>
                            </div>
                            {task.proofImageUrl && (
                                <a
                                    href={task.proofImageUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    style={{ color: 'var(--primary)', fontSize: '0.85rem', fontWeight: '500' }}
                                >
                                    View Proof →
                                </a>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {isModalOpen && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.8)', backdropFilter: 'blur(8px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, padding: '1rem' }}>
                    <div className="card" style={{ width: '100%', maxWidth: '500px' }}>
                        <h2>New Assignment</h2>
                        <form onSubmit={handleCreateTask}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Task Title</label>
                            <input
                                type="text"
                                placeholder="Ex: Weekly Report"
                                value={newTask.title}
                                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                                required
                            />

                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Description</label>
                            <textarea
                                placeholder="What needs to be done?"
                                value={newTask.description}
                                style={{ minHeight: '100px', resize: 'vertical' }}
                                onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                                required
                            />

                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Assign To</label>
                            <select
                                value={newTask.assignedTo}
                                onChange={(e) => setNewTask({ ...newTask, assignedTo: e.target.value })}
                                required
                            >
                                <option value="">Select Worker</option>
                                {workers.map(w => <option key={w.uid} value={w.uid}>{w.name}</option>)}
                            </select>

                            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                                <button type="submit" style={{ flex: 2 }}>Launch Task</button>
                                <button type="button" onClick={() => setIsModalOpen(false)} style={{ flex: 1, background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)' }}>
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}

export default SupervisorDashboard
