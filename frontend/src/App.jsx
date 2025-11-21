import { useState } from 'react'
import './styles/App.css'

import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />         
        <Route path="*" element={<NotFound />} />      {/* Catch-all 404 */}
      </Routes>
    </BrowserRouter>
    </>
  )
}

export default App
