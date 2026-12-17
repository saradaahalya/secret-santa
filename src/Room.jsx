import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ensureSignedIn } from './firebase.js';
import {
  completeRoomIfReady,
  createDrawIfNeeded,
  getMyPick,
  getRoom,
  joinRoom,
  revealPick,
  subscribeToMembers,
  subscribeToRoom,
} from './roomService.js';
import Paper from './components/Paper.jsx';
import WaxSeal from './components/WaxSeal.jsx';
import './Pages.css';

function RoomLayout({ children, className = '' }) {
  return (
    <main className="flow-page">
      <Paper className={`flow-card room-card ${className}`}>
        {children}
        <WaxSeal className="room-wax-seal" />
      </Paper>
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
  const [loadedCode, setLoadedCode] = useState('');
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
  const [drawReady, setDrawReady] = useState(false);
  const [drawError, setDrawError] = useState('');
  const [drawAttempt, setDrawAttempt] = useState(0);
  const [pick, setPick] = useState(null);
  const [pickLoading, setPickLoading] = useState(false);
  const [pickError, setPickError] = useState('');
  const [pickLoadAttempt, setPickLoadAttempt] = useState(0);
  const [unfoldingCard, setUnfoldingCard] = useState(null);
  const [revealBusy, setRevealBusy] = useState(false);
  const [revealComplete, setRevealComplete] = useState(false);
  const [completionError, setCompletionError] = useState('');
  const [completionAttempt, setCompletionAttempt] = useState(0);
  const revealTimer = useRef(null);
  const revealStarted = useRef(false);
  const currentCode = useRef(code);
  currentCode.current = code;

  const currentMember = members.find((member) => member.id === uid);
  const foldedCount = members.filter((member) => member.folded === true).length;
  const roomIsLoaded = loadedCode === code && !loading && room !== null;
  const allPapersFolded =
    roomIsLoaded &&
    membersLoaded &&
    members.length === room.capacity &&
    foldedCount === room.capacity;
  const memberHasPicked = currentMember?.hasPicked === true || revealComplete;
  const pickedCount = members.filter((member) => member.hasPicked === true).length;
  const everyoneFinished =
    roomIsLoaded &&
    membersLoaded &&
    members.length === room.capacity &&
    members.every(
      (member) => member.hasPicked === true && member.isChosen === true,
    );

  useEffect(() => {
    let active = true;
    let unsubscribeRoom = () => {};
    let unsubscribeMembers = () => {};

    setLoading(true);
    setLoadedCode('');
    setRoom(null);
    setMembers([]);
    setMembersLoaded(false);
    setUid('');
    setPageError('');
    setDrawReady(false);
    setDrawError('');
    setDrawAttempt(0);
    setPick(null);
    setPickError('');
    setPickLoadAttempt(0);
    setUnfoldingCard(null);
    setRevealBusy(false);
    setRevealComplete(false);
    revealStarted.current = false;
    setCompletionError('');
    setCompletionAttempt(0);
    setCopied(false);
    setCopyError('');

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
        setLoadedCode(code);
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

  useEffect(() => () => {
    if (revealTimer.current !== null) {
      window.clearTimeout(revealTimer.current);
      revealTimer.current = null;
    }
  }, [code]);

  useEffect(() => {
    if (!roomIsLoaded || !membersLoaded || !currentMember?.hasPicked || pick) {
      return undefined;
    }

    let active = true;
    setPickLoading(true);
    setPickError('');

    getMyPick(code, uid)
      .then((memberPick) => {
        if (!memberPick) {
          throw new Error('Your draw result is not available yet.');
        }
        if (active) {
          setPick(memberPick);
        }
      })
      .catch((error) => {
        if (active) {
          setPickError(`Could not load your draw: ${error.message}`);
        }
      })
      .finally(() => {
        if (active) {
          setPickLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [
    code,
    uid,
    roomIsLoaded,
    membersLoaded,
    currentMember?.hasPicked,
    pick,
    pickLoadAttempt,
  ]);

  useEffect(() => {
    if (!roomIsLoaded || !currentMember || !allPapersFolded) {
      return undefined;
    }

    let active = true;
    setDrawReady(false);
    setDrawError('');

    createDrawIfNeeded(code)
      .then(() => {
        if (active) {
          setDrawReady(true);
        }
      })
      .catch((error) => {
        if (active) {
          setDrawError(`Could not prepare the draw: ${error.message}`);
        }
      });

    return () => {
      active = false;
    };
  }, [
    code,
    uid,
    roomIsLoaded,
    currentMember?.id,
    allPapersFolded,
    drawAttempt,
  ]);

  useEffect(() => {
    if (
      !roomIsLoaded ||
      room.status === 'done' ||
      !everyoneFinished
    ) {
      return undefined;
    }

    let active = true;
    setCompletionError('');

    completeRoomIfReady(code).catch((error) => {
      if (active) {
        setCompletionError(`Could not close the room: ${error.message}`);
      }
    });

    return () => {
      active = false;
    };
  }, [code, roomIsLoaded, room?.status, everyoneFinished, members, completionAttempt]);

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

  function handlePaperTap(index) {
    if (!drawReady || revealBusy || memberHasPicked || revealStarted.current) {
      return;
    }

    revealStarted.current = true;
    setUnfoldingCard(index);
    setRevealBusy(true);
    revealTimer.current = window.setTimeout(async () => {
      try {
        const memberPick = await revealPick(code, uid);
        if (currentCode.current === code) {
          setPick(memberPick);
          setRevealComplete(true);
          setPickError('');
        }
      } catch (error) {
        if (currentCode.current === code) {
          setPickError(`Could not reveal your draw: ${error.message}`);
          setUnfoldingCard(null);
          revealStarted.current = false;
        }
      } finally {
        if (currentCode.current === code) {
          setRevealBusy(false);
          revealTimer.current = null;
        }
      }
    }, 600);
  }

  function renderInvitePanel() {
    return (
      <div className="invite-panel">
        <p>Room code: <strong>{code}</strong></p>
        <button type="button" onClick={copyInviteLink}>
          {copied ? 'Copied!' : 'Copy invite link'}
        </button>
        {copyError && <p className="flow-error" role="alert">{copyError}</p>}
      </div>
    );
  }

  if (loading || loadedCode !== code) {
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

  if (currentMember) {
    if (memberHasPicked) {
      if (pickLoading && !pick) {
        return (
          <RoomLayout>
            <p>Loading your draw...</p>
          </RoomLayout>
        );
      }

      if (pickError && !pick) {
        return (
          <RoomLayout>
            <h1>Your draw</h1>
            <p className="flow-error" role="alert">{pickError}</p>
            <button type="button" onClick={() => setPickLoadAttempt((attempt) => attempt + 1)}>
              Try again
            </button>
          </RoomLayout>
        );
      }

      if (!pick) {
        return (
          <RoomLayout>
            <p>Loading your draw...</p>
          </RoomLayout>
        );
      }

      return (
        <RoomLayout>
          <p className="page-eyebrow">Room {code}</p>
          <div className="draw-result">
            <h1>
              You are the Secret Santa of{' '}
              <span className="recipient-name">{pick.targetName}</span>
            </h1>
            <p className="wishlist-label">Their wishlist:</p>
            <p className="wishlist-text">{pick.targetWishlist}</p>
          </div>
          <p className="draw-status">{pickedCount} of {room.capacity} people have drawn</p>
          {room.status === 'done' && (
            <p className="room-complete">
              All done! Everyone has drawn their person. Happy gifting!
            </p>
          )}
          {completionError && (
            <p className="flow-error" role="alert">
              {completionError}{' '}
              <button
                type="button"
                className="text-button"
                onClick={() => setCompletionAttempt((attempt) => attempt + 1)}
              >
                Try again
              </button>
            </p>
          )}
          {renderInvitePanel()}
        </RoomLayout>
      );
    }

    if (!allPapersFolded) {
      return (
        <RoomLayout>
          <p className="page-eyebrow">Room {code}</p>
          <h1>Your paper is folded, {currentMember.name}</h1>
          <p className="folded-count">{foldedCount} of {room.capacity} papers folded</p>
          <div
            className="folded-progress"
            role="progressbar"
            aria-label="Papers folded"
            aria-valuemin={0}
            aria-valuemax={room.capacity}
            aria-valuenow={foldedCount}
          >
            <span style={{ width: `${(foldedCount / room.capacity) * 100}%` }} />
          </div>
          <p>Waiting for everyone to write their paper...</p>
          {renderInvitePanel()}
        </RoomLayout>
      );
    }

    if (!drawReady) {
      return (
        <RoomLayout>
          <p className="page-eyebrow">Room {code}</p>
          <h1>Your paper is folded, {currentMember.name}</h1>
          <p className="folded-count">{foldedCount} of {room.capacity} papers folded</p>
          {drawError ? (
            <>
              <p className="flow-error" role="alert">{drawError}</p>
              <button type="button" onClick={() => setDrawAttempt((attempt) => attempt + 1)}>
                Try again
              </button>
            </>
          ) : (
            <p>Preparing the draw...</p>
          )}
          {renderInvitePanel()}
        </RoomLayout>
      );
    }

    return (
      <RoomLayout>
        <p className="page-eyebrow">Room {code}</p>
        <h1>Your paper is folded, {currentMember.name}</h1>
        <p className="draw-prompt">Everyone has folded their paper. Pick one!</p>
        <div
          className="paper-pile"
          role="group"
          aria-label="Pile of folded papers"
        >
          {Array.from({ length: room.capacity }, (_, index) => (
            <button
              key={index}
              type="button"
              className={`paper-card${unfoldingCard === index ? ' is-unfolding' : ''}`}
              disabled={revealBusy || memberHasPicked}
              onClick={() => handlePaperTap(index)}
              aria-label="Tap a folded paper to reveal your draw"
            >
              <span>Folded paper</span>
              <WaxSeal className="draw-paper-seal" />
            </button>
          ))}
        </div>
        {revealBusy && <p>Unfolding your paper...</p>}
        {pickError && <p className="flow-error" role="alert">{pickError}</p>}
        {renderInvitePanel()}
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
    <RoomLayout className={`letter-paper${saving ? ' is-folding' : ''}`}>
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
          placeholder="Your name"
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
          placeholder="Write what you'd like to receive"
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
