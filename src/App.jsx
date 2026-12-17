import { Route, Routes } from 'react-router-dom';
import Admin from './Admin.jsx';
import Home from './Home.jsx';
import Room from './Room.jsx';
import Layout from './components/Layout.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/room/:code" element={<Room />} />
      </Route>
    </Routes>
  );
}
