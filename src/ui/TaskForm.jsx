import { useState } from "react";

const TITLE_MAX = 60;
const DESC_MAX = 200;

export default function TaskForm({ onCreate }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState(2);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    if (!title.trim()) return setError("Title is required");
    if (title.trim().length < 3) return setError("Min 3 characters");

    await onCreate({ title, description, priority });
    setTitle("");
    setDescription("");
    setPriority(2);
  };

  return (
    <form onSubmit={submit} className="stack">
      <input 
		className="input" 
		value={title} 
		onChange={(e) => setTitle(e.target.value)} 
		placeholder="Title"
		maxLength={TITLE_MAX}/>
	  <div className="counter">{title.length}/{TITLE_MAX}</div>
      <textarea 
	    className="textarea" 
		value={description} 
		onChange={(e) => setDescription(e.target.value)} 
		placeholder="Description (optional)"
		maxLength={DESC_MAX}/>
	  <div className="counter">{description.length}/{DESC_MAX}</div>
      <div className="row gap">
        <label className="muted small">Priority</label>
        <select
		  className="select"
		  value={priority}
		  onChange={(e) => setPriority(Number(e.target.value))}
		>
		  <option value={3}>High</option>
		  <option value={2}>Normal</option>
		  <option value={1}>Low</option>
		</select>
        <button className="btn" disabled={!title.trim()} type="submit">
		  Add
		</button>
      </div>
      {error && <div className="error">{error}</div>}
    </form>
  );
}
