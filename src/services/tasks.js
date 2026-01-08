import { db } from "./firebase";
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";

export const subscribeTasks = (userId, sortMode, onData) => {
  const col = collection(db, "tasks");

	let field = "createdAt";
	let dir = "desc";

	if (sortMode === "createdAt_asc") { field = "createdAt"; dir = "asc"; }
	if (sortMode === "priority_desc") { field = "priority"; dir = "desc"; }
	if (sortMode === "priority_asc") { field = "priority"; dir = "asc"; }

  const q = query(
    col,
    where("userId", "==", userId)
  );

  return onSnapshot(q, (snap) => {
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    onData(items);
  });
};

export const addTask = async (userId, data) => {
  return addDoc(collection(db, "tasks"), {
    userId,
    title: data.title.trim(),
    description: (data.description || "").trim(),
    status: "todo",
    priority: Number(data.priority || 2),

    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),

    createdAtMs: Date.now(),   
  });
};

export const toggleTask = async (task) => {
  return updateDoc(doc(db, "tasks", task.id), {
    status: task.status === "done" ? "todo" : "done",
    updatedAt: serverTimestamp(),
  });
};

export const updateTask = async (taskId, patch) => {
  return updateDoc(doc(db, "tasks", taskId), {
    ...patch,
    updatedAt: serverTimestamp(),
  });
};

export const removeTask = async (taskId) => {
  return deleteDoc(doc(db, "tasks", taskId));
};
