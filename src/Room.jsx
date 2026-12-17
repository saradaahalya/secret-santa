import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ensureSignedIn } from './firebase.js';
import {
  getRoom,
  joinRoom,
  subscribeToMembers,
  subscribeToRoom,
} from './roomService.js';
import './Pages.css';

function RoomLayout({ children }) {
  return (
    <main className="flow-page">
      <section className="flow-card room-card">{children}</section>
    </main>
  );
}

function RoomNotice({ title, message, onBack }) {
  return (
    <RoomLayout>
      <h1>{title}</h1>
      {message && <p>{message}</p>}
      <button type="button" onClick={onBack}>Back to Home</button>
    </RoomLayout>
  );
}

export default function Room() {
  const { code: routeCode = '' } = useParams();
  const code = routeCode.trim().toUpperCase();
  const navigate = useNavigate();
  const [uid, setUid] = useState('');
  const [room, setRoom] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [membersLoaded, setMembersLoaded] = useState(false);
  const [pageError, setPageError] = useState('');
  const [name, setName] = useState('');
  const [wishlist, setWishlist] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState('');

  useEffect(() => {
    let active = true;
    let unsubscribeRoom = () => {};
    let unsubscribeMembers = () => {};

    setLoading(true);
    setRoom(null);
    setMembers([]);
    setMembersLoaded(false);
    setUid('');
    setPageError('');

    async function loadRoom() {
      try {
        const user = await ensureSignedIn();
        if (!active) {
          return;
        }
        setUid(user.uid);

        const initialRoom = await getRoom(code);
        if (!active) {
          return;
        }
        setRoom(initialRoom);
        setLoading(false);

        if (!initialRoom) {
          return;
        }

        unsubscribeRoom = subscribeToRoom(code, (updatedRoom, error) => {
          if (!active) {
            return;
          }
          if (error) {
            setPageError(`Could not listen for room updates: ${error.message}`);
            return;
          }
          setRoom(updatedRoom);
        });

        unsubscribeMembers = subscribeToMembers(code, (updatedMembers, error) => {
          if (!active) {
            return;
          }
          if (error) {
            setPageError(`Could not load room members: ${error.message}`);
            setMembersLoaded(true);
            return;
          }
          setMembers(updatedMembers);
          setMembersLoaded(true);
        });
      } catch (error) {
        if (active) {
          setPageError(`Could not load the room: ${error.message}`);
          setLoading(false);
        }
      }
    }

    loadRoom();

    return () => {
      active = false;
      unsubscribeRoom();
      unsubscribeMembers();
    };
  }, [code]);

  async function handleJoin(event) {
    event.preventDefault();
    setFormError('');

    if (!name.trim()) {
      setFormError('Enter your name.');
      return;
    }
    if (!wishlist.trim()) {
      setFormError('Enter your wishlist.');
      return;
    }

    setSaving(true);
    try {
      const joinedMember = await joinRoom(code, uid, name, wishlist);
      setMembers((currentMembers) =>
        currentMembers.some((member) => member.id === uid)
          ? currentMembers
          : [...currentMembers, { id: uid, name: joinedMember.name, folded: true }],
      );
    } catch (error) {
      setFormError(error.message || 'Could not join the room. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  async function copyInviteLink() {
    const inviteLink = `${window.location.origin}${import.meta.env.BASE_URL}#/room/${code}`;
    setCopyError('');

    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopied(true);
    } catch (error) {
      setCopied(false);
      setCopyError(`Could not copy the invite link: ${error.message}`);
    }
  }

  if (loading) {
    return (
      <RoomLayout>
        <p>Loading room...</p>
      </RoomLayout>
    );
  }

  if (pageError) {
    return (
      <RoomNotice
        title="Could not load room"
        message={pageError}
        onBack={() => navigate('/')}
      />
    );
  }

  if (!room) {
    return (
      <RoomNotice
        title="Room not found"
        message="Check the code and try again."
        onBack={() => navigate('/')}
      />
    );
  }

  if (!membersLoaded) {
    return (
      <RoomLayout>
        <p>Loading room members...</p>
      </RoomLayout>
    );
  }

  const currentMember = members.find((member) => member.id === uid);
  if (currentMember) {
    const foldedCount = members.filter((member) => member.folded === true).length;

    return (
      <RoomLayout>
        <p className="page-eyebrow">Room {code}</p>
        <h1>Your paper is folded, {currentMember.name}</h1>
        <p className="folded-count">{foldedCount} of {room.capacity} papers folded</p>
        <p>
          {foldedCount === room.capacity
            ? 'Everyone has written their paper! The draw will be available soon.'
            : 'Waiting for everyone to write their paper...'}
        </p>
        <div className="invite-panel">
          <p>Invite others with room code <strong>{code}</strong></p>
          <button type="button" onClick={copyInviteLink}>
            {copied ? 'Copied!' : 'Copy invite link'}
          </button>
          {copyError && <p className="flow-error" role="alert">{copyError}</p>}
        </div>
      </RoomLayout>
    );
  }

  if (room.status === 'done') {
    return (
      <RoomNotice
        title="This room is closed, everyone has already chosen."
        message=""
        onBack={() => navigate('/')}
      />
    );
  }

  if (members.length >= room.capacity) {
    return (
      <RoomNotice
        title="This room is full."
        message=""
        onBack={() => navigate('/')}
      />
    );
  }

  if (room.status !== 'open') {
    return (
      <RoomNotice
        title="This room is closed."
        message=""
        onBack={() => navigate('/')}
      />
    );
  }

  return (
    <RoomLayout>
      <p className="page-eyebrow">Room {code}</p>
      <h1>Join this Secret Santa room</h1>
      <form className="flow-form" onSubmit={handleJoin}>
        <label htmlFor="member-name">Your name</label>
        <input
          id="member-name"
          name="name"
          type="text"
          value={name}
          maxLength={30}
          required
          onChange={(event) => setName(event.target.value)}
          autoComplete="name"
        />
        <label htmlFor="member-wishlist">Your wishlist</label>
        <textarea
          id="member-wishlist"
          name="wishlist"
          value={wishlist}
          maxLength={500}
          required
          onChange={(event) => setWishlist(event.target.value)}
          rows={5}
        />
        <p className="field-hint">
          Write what you&apos;d like to receive. Your Secret Santa will read this.
        </p>
        {formError && <p className="flow-error" role="alert">{formError}</p>}
        <button type="submit" disabled={saving}>
          {saving ? 'Folding your paper...' : 'Fold the paper'}
        </button>
      </form>
    </RoomLayout>
  );
}
