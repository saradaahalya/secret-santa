import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { db } from './firebase.js';

const roomCodeCharacters = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const maxCodeAttempts = 10;

export function generateRoomCode() {
  const randomValues = new Uint8Array(6);
  crypto.getRandomValues(randomValues);

  return Array.from(
    randomValues,
    (value) => roomCodeCharacters[value % roomCodeCharacters.length],
  ).join('');
}

export async function getRoom(code) {
  const roomSnapshot = await getDoc(doc(db, 'rooms', code));
  return roomSnapshot.exists() ? roomSnapshot.data() : null;
}

export function subscribeToRoom(code, callback) {
  return onSnapshot(
    doc(db, 'rooms', code),
    (roomSnapshot) => callback(roomSnapshot.exists() ? roomSnapshot.data() : null),
    (error) => callback(null, error),
  );
}

export function subscribeToMembers(code, callback) {
  return onSnapshot(
    collection(db, 'rooms', code, 'members'),
    (membersSnapshot) =>
      callback(
        membersSnapshot.docs.map((memberSnapshot) => ({
          ...memberSnapshot.data(),
          id: memberSnapshot.id,
        })),
      ),
    (error) => callback(null, error),
  );
}

export async function createRoom(capacity, adminUid) {
  for (let attempt = 0; attempt < maxCodeAttempts; attempt += 1) {
    const code = generateRoomCode();
    const roomRef = doc(db, 'rooms', code);

    const created = await runTransaction(db, async (transaction) => {
      const roomSnapshot = await transaction.get(roomRef);

      if (roomSnapshot.exists()) {
        return false;
      }

      transaction.set(roomRef, {
        code,
        adminUid,
        capacity,
        status: 'open',
        createdAt: serverTimestamp(),
      });

      return true;
    });

    if (created) {
      return { code };
    }
  }

  throw new Error('Could not find an unused room code. Please try again.');
}

export async function joinRoom(code, uid, name, wishlist) {
  const normalizedName = name.trim();
  const normalizedWishlist = wishlist.trim();

  if (!normalizedName || normalizedName.length > 30) {
    throw new Error('Enter a name between 1 and 30 characters.');
  }
  if (!normalizedWishlist || normalizedWishlist.length > 500) {
    throw new Error('Enter a wishlist between 1 and 500 characters.');
  }

  const roomRef = doc(db, 'rooms', code);
  const membersRef = collection(db, 'rooms', code, 'members');
  const [roomSnapshot, membersSnapshot] = await Promise.all([
    getDoc(roomRef),
    getDocs(membersRef),
  ]);

  if (!roomSnapshot.exists()) {
    throw new Error('Room not found.');
  }

  if (membersSnapshot.docs.some((memberSnapshot) => memberSnapshot.id === uid)) {
    throw new Error('You have already joined this room.');
  }

  const room = roomSnapshot.data();
  if (room.status !== 'open') {
    throw new Error('This room is closed.');
  }
  if (membersSnapshot.size >= room.capacity) {
    throw new Error('This room is full.');
  }

  const foldedName = normalizedName.toLowerCase();
  const nameIsTaken = membersSnapshot.docs.some((memberSnapshot) => {
    const memberName = memberSnapshot.data().name;
    return typeof memberName === 'string' && memberName.trim().toLowerCase() === foldedName;
  });
  if (nameIsTaken) {
    throw new Error('That name is already used in this room. Please choose another.');
  }

  const batch = writeBatch(db);
  batch.set(doc(db, 'rooms', code, 'members', uid), {
    name: normalizedName,
    folded: true,
    isChosen: false,
    hasPicked: false,
    joinedAt: serverTimestamp(),
  });
  batch.set(doc(db, 'rooms', code, 'papers', uid), {
    wishlist: normalizedWishlist,
    uid,
  });

  await batch.commit();
  return { name: normalizedName };
}
