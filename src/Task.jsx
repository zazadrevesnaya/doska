import React, { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

function Task({ id, content, index, containerId, timer, onEdit, onDelete, onStartTimer }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id, data: { sortable: { index, containerId } } });

  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(content);

  const startTimer = () => {
    const seconds = parseInt(prompt("Введите время в секундах:"), 10);
    if (!seconds || seconds <= 0) return;
    onStartTimer(id, seconds);
  };

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    padding: "12px",
    marginBottom: "10px",
    background: isDragging ? "#444" : "#33334d",
    borderRadius: "8px",
    boxShadow: isDragging ? "0 6px 16px rgba(0,0,0,0.4)" : "0 2px 6px rgba(0,0,0,0.3)",
    cursor: "grab",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    fontSize: "15px",
    color: "#f0f0f0"
  };

  const buttonStyle = {
    border: "none",
    background: "transparent",
    cursor: "pointer",
    fontSize: "16px",
    marginLeft: "6px"
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      {editing ? (
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onBlur={() => {
            setEditing(false);
            if (text.trim()) {
              onEdit(text.trim());
            } else {
              setText(content);
            }
          }}
          autoFocus
          style={{
            flex: 1,
            marginRight: "8px",
            padding: "6px",
            borderRadius: "4px",
            border: "1px solid #555",
            background: "#222",
            color: "#f0f0f0"
          }}
        />
      ) : (
        <span style={{ flex: 1, marginRight: "8px" }} onDoubleClick={() => setEditing(true)}>
          {content}
        </span>
      )}

      <button
        onPointerDown={(e) => e.stopPropagation()}
        onClick={() => setEditing(true)}
        style={{ ...buttonStyle, color: "#4da3ff" }}
        title="Редактировать"
      >
        ✏️
      </button>

      <button
        onPointerDown={(e) => e.stopPropagation()}
        onClick={onDelete}
        style={{ ...buttonStyle, color: "#ff4d4d" }}
        title="Удалить"
      >
        🗑
      </button>

      <button
        onPointerDown={(e) => e.stopPropagation()}
        onClick={startTimer}
        style={{ ...buttonStyle, color: "#4dff88" }}
        title="Запустить таймер"
      >
        ⏱
      </button>

      {timer?.running && (
        <span style={{ marginLeft: "8px", fontWeight: "bold", color: "#4dff88" }}>
          {timer.seconds}s
        </span>
      )}
      {!timer?.running && typeof timer?.seconds === "number" && (
        <span style={{ marginLeft: "8px", fontWeight: "bold", color: "#aaa" }}>
          {timer.seconds}s
        </span>
      )}
    </div>
  );
}

export default Task;
