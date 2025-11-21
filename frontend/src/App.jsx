import { useState } from 'react'
import './styles/App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <div>
        <h1 className="text-4xl font-bold text-red-500">Welcome to the MBLM System</h1>
      </div>
    </>
  )
}

export default App
