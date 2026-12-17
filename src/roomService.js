import { doc, runTransaction, serverTimestamp } from 'firebase/firestore';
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
