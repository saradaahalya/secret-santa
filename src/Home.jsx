import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import SnowGlobe from './components/SnowGlobe.jsx';
import './Home.css';

export default function Home() {
  const navigate = useNavigate();
  const [roomCode, setRoomCode] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    const code = roomCode.trim().toUpperCase();

    if (!code) {
      setError('Enter a room code.');
      return;
    }

    navigate(`/room/${code}`);
  }

  return (
    <main className="home-page">
      <section className="home-stage" aria-label="Secret Santa welcome">
        <h1 className="home-title">
          <span className="home-title-word">SECRET</span>{' '}
          <span className="home-title-word">SANTA</span>
        </h1>
        <SnowGlobe />
        <p className="home-copy">
          Draw a name, keep it secret, and spread some Christmas joy.
        </p>
      </section>

      <section className="home-invitation" aria-labelledby="invitation-title">
        <div className="invite-envelope">
          <div className="envelope-flap" aria-hidden="true" />
          <div className="envelope-front" aria-hidden="true" />
          <span className="invite-star invite-star-left" aria-hidden="true">✦</span>
          <span className="invite-star invite-star-right" aria-hidden="true">✦</span>
          <article className="invite-card">
            <p className="invite-kicker">YOU ARE INVITED TO</p>
            <h2 id="invitation-title">Join the Secret Santa</h2>
            <form className="invite-form" onSubmit={handleSubmit}>
              <label className="visually-hidden" htmlFor="room-code">
                Enter room code
              </label>
              <input
                id="room-code"
                name="roomCode"
                type="text"
                value={roomCode}
                onChange={(event) => {
                  setRoomCode(event.target.value.trim().toUpperCase());
                  setError('');
                }}
                autoComplete="off"
                placeholder="ENTER ROOM CODE"
              />
              {error && <p className="invite-error" role="alert">{error}</p>}
              <button type="submit">Open the envelope</button>
            </form>
          </article>
          <div className="wax-seal" aria-hidden="true">
            <svg viewBox="0 0 48 36" xmlns="http://www.w3.org/2000/svg">
              <path d="M22 17 11 8c-5-4-10 2-5 7l12 8-7 8c-3 4 2 7 5 4l8-8 8 8c3 3 8 0 5-4l-7-8 12-8c5-5 0-11-5-7l-11 9-2-2 8-7c4-4-1-8-5-5l-7 6-7-6c-4-3-9 1-5 5l8 7Z" fill="none" stroke="#fff0df" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.4" />
            </svg>
          </div>
        </div>
        <Link className="home-admin-link" to="/admin">
          I&apos;m the admin, create a room
        </Link>
      </section>
    </main>
  );
}
