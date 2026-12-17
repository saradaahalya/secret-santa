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
import { auth, db } from './firebase.js';
import { createSattoloCycle } from './drawUtils.js';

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

export async function createDrawIfNeeded(code) {
  const memberSnapshots = await getDocs(collection(db, 'rooms', code, 'members'));
  const memberUids = memberSnapshots.docs.map((memberSnapshot) => memberSnapshot.id);

  if (memberUids.length < 2) {
    throw new Error('At least two folded papers are needed to create the draw.');
  }

  const createdBy = auth.currentUser?.uid;
  if (!createdBy) {
    throw new Error('Sign in before creating the draw.');
  }

  const drawRef = doc(db, 'rooms', code, 'meta', 'draw');
  const memberRefs = memberUids.map((uid) => doc(db, 'rooms', code, 'members', uid));
  const paperRefs = memberUids.map((uid) => doc(db, 'rooms', code, 'papers', uid));

  return runTransaction(db, async (transaction) => {
    const drawSnapshot = await transaction.get(drawRef);
    if (drawSnapshot.exists()) {
      return false;
    }

    const [transactionMembers, transactionPapers] = await Promise.all([
      Promise.all(memberRefs.map((memberRef) => transaction.get(memberRef))),
      Promise.all(paperRefs.map((paperRef) => transaction.get(paperRef))),
    ]);

    const memberData = new Map();
    const paperData = new Map();

    for (let index = 0; index < memberUids.length; index += 1) {
      const uid = memberUids[index];
      const memberSnapshot = transactionMembers[index];
      const paperSnapshot = transactionPapers[index];

      if (!memberSnapshot.exists() || !memberSnapshot.data().folded) {
        throw new Error('Every member must fold a paper before the draw can start.');
      }
      if (!paperSnapshot.exists()) {
        throw new Error('A folded paper is missing. Please try again.');
      }

      memberData.set(uid, memberSnapshot.data());
      paperData.set(uid, paperSnapshot.data());
    }

    const cycle = createSattoloCycle(memberUids);
    transaction.set(drawRef, {
      createdAt: serverTimestamp(),
      createdBy,
    });

    for (let index = 0; index < cycle.length; index += 1) {
      const pickerUid = cycle[index];
      const targetUid = cycle[(index + 1) % cycle.length];
      const target = memberData.get(targetUid);
      const paper = paperData.get(targetUid);

      if (typeof target.name !== 'string' || typeof paper.wishlist !== 'string') {
        throw new Error('A member name or wishlist is missing. Please check the folded papers.');
      }

      transaction.set(doc(db, 'rooms', code, 'picks', pickerUid), {
        targetUid,
        targetName: target.name,
        targetWishlist: paper.wishlist,
      });
    }

    return true;
  });
}

export async function getMyPick(code, uid) {
  const pickSnapshot = await getDoc(doc(db, 'rooms', code, 'picks', uid));
  return pickSnapshot.exists() ? pickSnapshot.data() : null;
}

export async function revealPick(code, uid) {
  const pick = await getMyPick(code, uid);
  if (!pick) {
    throw new Error('Your draw result is not available yet. Please try again.');
  }

  const batch = writeBatch(db);
  batch.update(doc(db, 'rooms', code, 'members', uid), {
    hasPicked: true,
  });
  batch.update(doc(db, 'rooms', code, 'members', pick.targetUid), {
    isChosen: true,
  });
  await batch.commit();

  return pick;
}

export async function completeRoomIfReady(code) {
  const memberSnapshots = await getDocs(collection(db, 'rooms', code, 'members'));
  const memberUids = memberSnapshots.docs.map((memberSnapshot) => memberSnapshot.id);
  const roomRef = doc(db, 'rooms', code);
  const memberRefs = memberUids.map((uid) => doc(db, 'rooms', code, 'members', uid));

  return runTransaction(db, async (transaction) => {
    const roomSnapshot = await transaction.get(roomRef);
    if (!roomSnapshot.exists() || roomSnapshot.data().status === 'done') {
      return false;
    }

    const room = roomSnapshot.data();
    if (memberUids.length === 0 || memberUids.length !== room.capacity) {
      return false;
    }

    const transactionMembers = await Promise.all(
      memberRefs.map((memberRef) => transaction.get(memberRef)),
    );
    const everyoneFinished = transactionMembers.every(
      (memberSnapshot) =>
        memberSnapshot.exists() &&
        memberSnapshot.data().hasPicked === true &&
        memberSnapshot.data().isChosen === true,
    );

    if (!everyoneFinished) {
      return false;
    }

    transaction.update(roomRef, { status: 'done' });
    return true;
  });
}
