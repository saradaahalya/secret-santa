import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createRoom } from './roomService.js';
import { ensureSignedIn } from './firebase.js';
import Paper from './components/Paper.jsx';
import WaxSeal from './components/WaxSeal.jsx';
import './Admin.css';

const capacityMessage = 'Enter a whole number between 3 and 30.';

export default function Admin() {
  const navigate = useNavigate();
  const [adminUid, setAdminUid] = useState('');
  const [authLoading, setAuthLoading] = useState(true);
  const [capacity, setCapacity] = useState('5');
  const [roomCode, setRoomCode] = useState('');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState('');

  const capacityNumber = Number(capacity);
  const capacityIsValid =
    Number.isInteger(capacityNumber) && capacityNumber >= 3 && capacityNumber <= 30;

  useEffect(() => {
    let active = true;

    ensureSignedIn()
      .then((user) => {
        if (active) {
          setAdminUid(user.uid);
          setAuthLoading(false);
        }
      })
      .catch((signInError) => {
        if (active) {
          setError(`Could not sign in: ${signInError.message}`);
          setAuthLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleCreateRoom(event) {
    event.preventDefault();
    setError('');

    if (!capacityIsValid) {
      return;
    }

    if (!adminUid) {
      setError('Your admin session is not ready. Please reload and try again.');
      return;
    }

    setCreating(true);

    try {
      const room = await createRoom(capacityNumber, adminUid);
      setRoomCode(room.code);
    } catch (createError) {
      setError(`Could not create the room: ${createError.message}`);
    } finally {
      setCreating(false);
    }
  }

  async function copyText(value, action) {
    setError('');

    try {
      await navigator.clipboard.writeText(value);
      setCopied(action);
    } catch (copyError) {
      setCopied('');
      setError(`Could not copy to clipboard: ${copyError.message}`);
    }
  }

  const inviteLink = roomCode
    ? `${window.location.origin}${import.meta.env.BASE_URL}#/room/${roomCode}`
    : '';

  return (
    <main className="admin-page">
      <Paper className="admin-card">
        <p className="admin-eyebrow">Secret Santa</p>
        <h1>Set up your Secret Santa room</h1>

        {roomCode ? (
          <div className="room-created" aria-live="polite">
            <p>Your room code</p>
            <strong className="room-code">{roomCode}</strong>
            <div className="admin-actions">
              <button type="button" className="secondary-button" onClick={() => copyText(roomCode, 'code')}>
                {copied === 'code' ? 'Copied!' : 'Copy code'}
              </button>
              <button
                type="button"
                className="secondary-button"
                onClick={() => copyText(inviteLink, 'invite')}
              >
                {copied === 'invite' ? 'Copied!' : 'Copy invite link'}
              </button>
              <button type="button" onClick={() => navigate(`/room/${roomCode}`)}>
                Go to my room
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleCreateRoom}>
            <label htmlFor="capacity">How many people will take part?</label>
            <input
              id="capacity"
              name="capacity"
              type="number"
              min="3"
              max="30"
              step="1"
              value={capacity}
              onChange={(event) => setCapacity(event.target.value)}
              aria-invalid={!capacityIsValid}
              aria-describedby={!capacityIsValid ? 'capacity-error' : undefined}
            />
            {!capacityIsValid && (
              <p id="capacity-error" className="field-error" role="alert">
                {capacityMessage}
              </p>
            )}
            <button type="submit" disabled={authLoading || creating}>
              {authLoading
                ? 'Preparing your admin session...'
                : creating
                  ? 'Creating room...'
                  : 'Generate room code'}
            </button>
          </form>
        )}

        {error && <p className="form-error" role="alert">{error}</p>}
        <WaxSeal className="admin-wax-seal" />
      </Paper>
    </main>
  );
}
