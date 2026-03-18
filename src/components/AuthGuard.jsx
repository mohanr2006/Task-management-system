import { useSelector } from 'react-redux'
import { Navigate } from 'react-router-dom'

const AuthGuard = ({ children }) => {
    const { user, loading } = useSelector((state) => state.auth)

    if (loading) return <div>Loading...</div>

    if (!user) {
        return <Navigate to="/login" />
    }

    return children
}

export default AuthGuard
