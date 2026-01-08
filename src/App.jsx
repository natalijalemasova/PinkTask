import { useEffect, useMemo, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./services/firebase";
import { loginWithGoogle, logout } from "./services/auth";
import { addTask, removeTask, subscribeTasks, toggleTask, updateTask } from "./services/tasks";
import TaskForm from "./ui/TaskForm";
import TaskList from "./ui/TaskList";
import "./styles/main.scss";

export default function App() {
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("all"); // all|todo|done
  const [q, setQ] = useState("");
  const [sortMode, setSortMode] = useState("createdAt_desc");

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u || null));
    return unsub;
  }, []);

  useEffect(() => {
    if (!user) return;
    const unsub = subscribeTasks(user.uid, sortMode, setTasks);
    return unsub;
  }, [user, sortMode]);

const visible = useMemo(() => {
  const s = q.trim().toLowerCase();

  const filtered = tasks
    .filter((t) => (filter === "all" ? true : t.status === filter))
    .filter((t) => {
      if (!s) return true;
      return (
        (t.title || "").toLowerCase().includes(s) ||
        (t.description || "").toLowerCase().includes(s)
      );
    });

  const sorted = [...filtered];

  sorted.sort((a, b) => {
    // priority: 3 high, 2 normal, 1 low
    if (sortMode === "priority_desc") return (b.priority ?? 2) - (a.priority ?? 2);
    if (sortMode === "priority_asc") return (a.priority ?? 2) - (b.priority ?? 2);

    // createdAt: если есть timestamp — используем его, иначе fallback на id
    const aTime = a.createdAt?.seconds ? a.createdAt.seconds : 0;
    const bTime = b.createdAt?.seconds ? b.createdAt.seconds : 0;

    if (sortMode === "createdAt_asc") return aTime - bTime || String(a.id).localeCompare(String(b.id));
    return bTime - aTime || String(b.id).localeCompare(String(a.id));
  });

  return sorted;
}, [tasks, filter, q, sortMode]);


  const handleLogin = async () => {
    try { await loginWithGoogle(); }
    catch (e) { console.error(e); alert(e?.message || "Login failed"); }
  };

  if (!user) {
    return (
      <div className="page">
	  <div className="pageInner">
        <div className="card center">
          <h1 className="title">PinkTask</h1>
          <p className="muted">React + Firebase + Google Login</p>
          <button className="btn" onClick={handleLogin}>Continue with Google</button>
        </div>
      </div>
      </div>
    );
  }

return (
  <div className="page">
    <div className="pageInner">
      <div className="topbar card">

        <div>
          <div className="titleRow">
            <h2 className="h2">PinkTask</h2>
            <span className="pill">{user.displayName}</span>
          </div>
          <div className="muted small">{user.email}</div>
        </div>
        <button className="btn btnGhost" onClick={logout}>Logout</button>
      </div>

      <div className="grid">
        <div className="card">
          <h3 className="h3">New task</h3>
          <TaskForm onCreate={(data) => addTask(user.uid, data)} />
        </div>

        <div className="card">
          <div className="row gap">
            <input className="input" placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />

            <select className="select" value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="all">All</option>
              <option value="todo">Active</option>
              <option value="done">Done</option>
            </select>

            <select className="select" value={sortMode} onChange={(e) => setSortMode(e.target.value)}>
			  <option value="createdAt_desc">Newest</option>
			  <option value="createdAt_asc">Oldest</option>
			  <option value="priority_desc">Priority high</option>
			  <option value="priority_asc">Priority low</option>
			</select>
          </div>

          <div style={{ marginTop: 14 }}>
            <TaskList
              tasks={visible}
              onToggle={toggleTask}
              onDelete={removeTask}
              onEdit={updateTask}
            />
          </div>
        </div>
      </div>
    </div>
  </div>
  );
}
