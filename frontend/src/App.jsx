import { BrowserRouter, Routes, Route } from "react-router-dom";
import ProtectedRoute from './components/ProtectedRoute';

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
        <Route path="*" element={<NotFound />} />      {/* Catch-all 404 */}

        <Route path="/" element={<Home />} />         
        <Route path="/register" element={<Register />} />         
        <Route path="/staff/login" element={<StaffLogin />} />
        
        {/* user portal*/}
        <Route element={<ProtectedRoute />}>
          <Route path="/portal" element={<Portal />} />      
        </Route>

        {/* staff and admin routes  */}
        <Route element={<ProtectedRoute staffOnly={true}/>}>
            <Route path="/staff/dashboard" element={<Dashboard />} />         
        </Route>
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
