import { useState } from "react";

const priorityLabel = (p) => (p === 3 ? "High" : p === 2 ? "Normal" : "Low");
const statusLabel = (s) => (s === "todo" ? "ToDo" : s === "done" ? "Done" : s);
const TITLE_MAX = 60;
const DESC_MAX = 200;

export default function TaskItem({ task, onToggle, onDelete, onEdit }) {
  const [edit, setEdit] = useState(false);
  const [title, setTitle] = useState(task.title || "");
  const [description, setDescription] = useState(task.description || "");
  const [priority, setPriority] = useState(task.priority || 2);

  const save = async () => {
    if (!title.trim()) return;
    await onEdit(task.id, { title: title.trim(), description: description.trim(), priority });
    setEdit(false);
  };

  return (
    <div className={`task ${task.status === "done" ? "taskDone" : ""}`}>
      <div className="row between gap">
        <div className="row gap">
          <button className="btn btnTiny" onClick={() => onToggle(task)}>
            {task.status === "done" ? "Undo" : "Done"}
          </button>
          <span className="pill">{priorityLabel(task.priority)}</span>
          <span className="pill">{statusLabel(task.status)}</span>
        </div>

        <div className="row gap">
          {!edit ? (
			  <button className="btn btnGhost btnTiny" onClick={() => setEdit(true)}>
				Edit
			  </button>
			) : (
			  <>
				<button className="btn btnGhost btnTiny" type="button" onClick={() => {
				  setTitle(task.title || "");
				  setDescription(task.description || "");
				  setPriority(task.priority || 2);
				  setEdit(false);
				}}>
				  ✕
				</button>

				<button className="btn btnTiny" type="button" onClick={save} disabled={!title.trim()}>
				  Save
				</button>
			  </>
			)}
			<button className="btn btnDanger btnTiny" onClick={() => onDelete(task.id)}>
			  Delete
			</button>

        </div>
      </div>

      {!edit ? (
        <>
          <div className="taskTitle">{task.title}</div>
          {task.description && <div className="taskDesc muted">{task.description}</div>}
        </>
      ) : (
        <div className="stack" style={{ marginTop: 10 }}>
          <input className="input" value={title} maxLength={TITLE_MAX} onChange={(e) => setTitle(e.target.value)} />
          <div className="counter">{title.length}/{TITLE_MAX}</div>
		  <textarea className="textarea" value={description} maxLength={DESC_MAX} onChange={(e) => setDescription(e.target.value)} />
          <div className="counter">{description.length}/{DESC_MAX}</div>
		  <div className="row gap">
            <label className="muted small">Priority</label>
            <select className="select" value={priority} onChange={(e) => setPriority(Number(e.target.value))}>
              <option value={3}>High</option>
			  <option value={2}>Normal</option>
			  <option value={1}>Low</option>
            </select>
          </div>
        </div>
      )}
    </div>
  );
}
