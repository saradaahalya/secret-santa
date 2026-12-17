import { Route, Routes } from 'react-router-dom';
import Admin from './Admin.jsx';

function Home() {
  return <h1>Home</h1>;
}

function Room() {
  return <h1>Room</h1>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/admin" element={<Admin />} />
      <Route path="/room/:code" element={<Room />} />
    </Routes>
  );
}
