import React, { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

function Task({
  id,
  content,
  index,
  containerId,
  timer,
  priority,
  tags,
  onEdit,
  onDelete,
  onStartTimer,
  onChangePriority,
  onAddTag,
  onRemoveTag
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id, data: { sortable: { index, containerId } } });

  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(content);
  const [newTag, setNewTag] = useState("");

  const startTimer = () => {
    const seconds = parseInt(prompt("Введите время в секундах:"), 10);
    if (!seconds || seconds <= 0) return;
    onStartTimer(id, seconds);
  };

  // циклическая смена приоритета
  const cyclePriority = () => {
    const priorities = ["низкий", "средний", "высокий"];
    const currentIndex = priorities.indexOf(priority);
    const nextPriority = priorities[(currentIndex + 1) % priorities.length];
    onChangePriority(id, nextPriority);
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
    flexDirection: "column",
    fontSize: "15px",
    color: "#f0f0f0",
    border: "2px solid #555"
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      {/* Заголовок задачи */}
      <div style={{ display: "flex", alignItems: "center" }}>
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
            onPointerDown={(e) => e.stopPropagation()}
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

        <button onPointerDown={(e) => e.stopPropagation()} onClick={() => setEditing(true)}>✏️</button>
        <button onPointerDown={(e) => e.stopPropagation()} onClick={onDelete}>🗑</button>
        <button onPointerDown={(e) => e.stopPropagation()} onClick={startTimer}>⏱</button>
      </div>

      {/* Таймер */}
      {timer?.running && <span style={{ marginTop: "6px", fontWeight: "bold", color: "#4dff88" }}>{timer.seconds}s</span>}
      {!timer?.running && typeof timer?.seconds === "number" && (
        <span style={{ marginTop: "6px", fontWeight: "bold", color: "#aaa" }}>{timer.seconds}s</span>
      )}

      {/* Приоритет */}
      <div style={{ marginTop: "8px" }}>
        <span>Приоритет: {priority}</span>
        <button
          onPointerDown={(e) => e.stopPropagation()}
          onClick={cyclePriority}
          style={{ marginLeft: "10px" }}
        >
          🔄 Сменить приоритет
        </button>
      </div>

      {/* Теги */}
      <div style={{ marginTop: "8px", display: "flex", flexDirection: "column", gap: "5px" }}>
        {tags.map((tag) => (
          <div key={`${id}-${tag}`} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span
              style={{
                background: "#4da3ff",
                color: "#fff",
                padding: "2px 6px",
                borderRadius: "4px",
                fontSize: "12px"
              }}
            >
              {tag}
            </span>
            <button
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => onRemoveTag(id, tag)}
              style={{ border: "none", background: "transparent", color: "#ff4d4d" }}
            >
              ❌
            </button>
          </div>
        ))}
      </div>

      {/* Добавление нового тега */}
      <div style={{ marginTop: "6px" }}>
        <input
          placeholder="Новый тег..."
          value={newTag}
          onChange={(e) => setNewTag(e.target.value)}
          onPointerDown={(e) => e.stopPropagation()}
        />
        <button
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => {
            if (newTag.trim()) {
              onAddTag(id, newTag.trim());
              setNewTag("");
            }
          }}
        >
          ➕ Добавить тег
        </button>
      </div>
    </div>
  );
}

export default Task;
