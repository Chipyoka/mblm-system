import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";

import './styles/App.css'
import 'react-toastify/dist/ReactToastify.css';

import Home from "./pages/Home";
import StaffLogin from "./pages/StaffLogin";
import Register from "./pages/Register";

import Portal from "./pages/Portal";
import Dashboard from "./pages/Dashboard";

import NotFound from "./pages/NotFound";

function App() {

  return (
    <>
      <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />         
        <Route path="/register" element={<Register />} />         
        <Route path="/staff/login" element={<StaffLogin />} />         
        <Route path="/portal" element={<Portal />} />         
        <Route path="/staff/dashboard" element={<Dashboard />} />         
        <Route path="*" element={<NotFound />} />      {/* Catch-all 404 */}
      </Routes>
    </BrowserRouter>

    <ToastContainer
        position="top-center"
        autoClose={3000}      // 3 seconds
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        theme="dark"
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
    </>
  )
}

export default App
