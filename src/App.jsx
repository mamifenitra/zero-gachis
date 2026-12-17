import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import ProtectedRoute from './components/ProtectedRoute'
import ErrorBoundary from './components/ErrorBoundary'
import Home from './pages/home.jsx'
import Login from './pages/login'
import Signup from './pages/signup'
import ResetPassword from './pages/reset-password'
import Dashboard from './pages/dashboard'
import Profile from './pages/profile'
import Annonce from './pages/annonce.jsx'
import Publier from './pages/publier.jsx'
import Messages from './pages/messages.jsx'
import Conversations from './pages/conversations.jsx'
import MentionsLegales from './pages/mentions-legales'
import Cgu from './pages/cgu'
import PolitiqueConfidentialite from './pages/politique-confidentialite'
import Favoris from './pages/favoris'

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <Router>
          <ErrorBoundary>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/annonce/:id" element={<Annonce />} />
              <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
              <Route path="/publier" element={<ProtectedRoute><Publier /></ProtectedRoute>} />
              <Route path="/messages" element={<ProtectedRoute><Conversations /></ProtectedRoute>} />
              <Route path="/messages/:annonce_id/:destinataire_id" element={<ProtectedRoute><Messages /></ProtectedRoute>} />
              <Route path="/mentions-legales" element={<MentionsLegales />} />
              <Route path="/cgu" element={<Cgu />} />
              <Route path="/politique-confidentialite" element={<PolitiqueConfidentialite />} />
              <Route path="/favoris" element={<ProtectedRoute><Favoris /></ProtectedRoute>} />
            </Routes>
          </ErrorBoundary>
        </Router>
      </ThemeProvider>
    </AuthProvider>
  )
}

export default App
