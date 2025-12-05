import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Layout from './components/layout/Layout';

// Páginas
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Wallpapers from './pages/Wallpapers';
import Story from './pages/Story';
import Edits from './pages/Edits';
import Community from './pages/Community';
import Contact from './pages/Contact';
import Profile from './pages/Profile';

// CSS
import './styles/global.css';
import './styles/variables.css';
import './styles/auth.css';
import './styles/home.css';
import './styles/layout.css';

const ProtectedRoute = ({ children }) => {
  const user = JSON.parse(localStorage.getItem('user'));
  return user ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="App">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            <Route path="/" element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }>
              <Route index element={<Home />} />
              <Route path="wallpapers" element={<Wallpapers />} />
              <Route path="story" element={<Story />} />
              <Route path="edits" element={<Edits />} />
              <Route path="community" element={<Community />} />
              <Route path="contact" element={<Contact />} />
              <Route path="profile" element={<Profile />} />
            </Route>
          </Routes>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;