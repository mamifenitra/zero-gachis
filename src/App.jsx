import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/home.jsx";
import Login from "./pages/login";
import Dashboard from "./pages/dashboard";
import Annonce from "./pages/annonce.jsx";
import Publier from "./pages/publier.jsx";
import Messages from "./pages/messages.jsx";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/annonce/:id" element={<Annonce />} />
        <Route path="/publier" element={<Publier />} />
        <Route path="/messages/:annonce_id/:destinataire_id" element={<Messages />} />
        {/* Ajoutez d'autres routes ici si nécessaire */}
      </Routes>
    </Router>
  )
}

export default App