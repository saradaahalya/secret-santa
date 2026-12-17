import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Pages.css';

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
    <main className="flow-page">
      <section className="flow-card">
        <h1>Secret Santa</h1>
        <form className="flow-form" onSubmit={handleSubmit}>
          <label htmlFor="room-code">Enter room code</label>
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
          />
          {error && <p className="flow-error" role="alert">{error}</p>}
          <button type="submit">Join room</button>
        </form>
        <Link className="small-link" to="/admin">
          I&apos;m the admin, create a room
        </Link>
      </section>
    </main>
  );
}
