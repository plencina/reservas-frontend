import { Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Selector from './pages/Selector';
import MyAppointment from './pages/MyAppointment';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Navbar from './components/ui/Navbar';
import Footer from './components/ui/Footer';
import ToastContainer from './components/ui/ToastContainer';
import Confirmation from './components/ui/Confirmation';
import Observer from './pages/Observer'
import "./App.css"

function App() {
  return (
    <>
      <Navbar />
      <ToastContainer />
      <Confirmation />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/selector" element={<Selector />} />
        <Route path="/my-appointment" element={<MyAppointment />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/observer" element={<Observer />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Footer />
    </>
  );
}

export default App;
