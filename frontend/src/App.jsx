import { useState } from 'react'
import './styles/App.css'

import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import StaffLogin from "./pages/StaffLogin";
import Register from "./pages/Register";

import Portal from "./pages/Portal";

import NotFound from "./pages/NotFound";

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />         
        <Route path="/register" element={<Register />} />         
        <Route path="/staff/login" element={<StaffLogin />} />         
        <Route path="/portal" element={<Portal />} />         
        <Route path="*" element={<NotFound />} />      {/* Catch-all 404 */}
      </Routes>
    </BrowserRouter>
    </>
  )
}

export default App
