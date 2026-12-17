import { Route, Routes } from 'react-router-dom';
import Admin from './Admin.jsx';
import Home from './Home.jsx';
import Room from './Room.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/admin" element={<Admin />} />
      <Route path="/room/:code" element={<Room />} />
    </Routes>
  );
}
