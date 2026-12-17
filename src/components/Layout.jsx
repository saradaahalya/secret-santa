import { Link, Outlet } from 'react-router-dom';
import Snow from './Snow.jsx';
import MusicPlayer from './MusicPlayer.jsx';
import './Layout.css';

export default function Layout() {
  return (
    <div className="site-shell">
      <div className="site-frame">
        <Snow />
        <div className="site-frame-content">
          <MusicPlayer />
          <header className="site-header">
            <Link className="site-logo" to="/" aria-label="Secret Santa home">
              SecretSanta
            </Link>
            <nav className="site-nav" aria-label="Main navigation">
              <Link to="/">HOME</Link>
              <Link to="/admin">CREATE A ROOM</Link>
            </nav>
          </header>
          <div className="site-route-content">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}
