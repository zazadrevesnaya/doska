import React, { useState, useEffect } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay
} from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import Column from "./Column";

const initialBoard = {
  todo: [],
  inProgress: [],
  done: []
};

function App() {
  const [boards, setBoards] = useState({ "Моя доска": initialBoard });
  const [activeBoard, setActiveBoard] = useState("Моя доска");
  const [activeTask, setActiveTask] = useState(null);

  const sensors = useSensors(useSensor(PointerSensor));

  const handleDragStart = ({ active }) => {
    const all = Object.values(boards[activeBoard]).flat();
    const task = all.find((t) => t.id === active.id);
    setActiveTask(task ?? null);
  };

  const handleDragEnd = ({ active, over }) => {
    setActiveTask(null);
    if (!over) return;
    const sourceMeta = active.data.current?.sortable;
    if (!sourceMeta) return;
    const sourceCol = sourceMeta.containerId;
    const sourceIndex = sourceMeta.index;

    setBoards((prevBoards) => {
      const updatedBoards = { ...prevBoards };
      const board = { ...updatedBoards[activeBoard] };

      if (over.data?.current?.type === "container") {
        const destCol = over.id;
        const sourceTasks = [...board[sourceCol]];
        const [moved] = sourceTasks.splice(sourceIndex, 1);
        board[sourceCol] = sourceTasks;
        board[destCol] = [...board[destCol], moved];
      } else {
        const destMeta = over.data.current?.sortable;
        if (!destMeta) return prevBoards;
        const destCol = destMeta.containerId;
        const destIndex = destMeta.index;

        if (sourceCol === destCol) {
          board[sourceCol] = arrayMove(board[sourceCol], sourceIndex, destIndex);
        } else {
          const sourceTasks = [...board[sourceCol]];
          const [moved] = sourceTasks.splice(sourceIndex, 1);
          const destTasks = [...board[destCol]];
          destTasks.splice(destIndex, 0, moved);
          board[sourceCol] = sourceTasks;
          board[destCol] = destTasks;
        }
      }

      updatedBoards[activeBoard] = board;
      return updatedBoards;
    });
  };

  const addTask = (col) => {
    const text = prompt("Введите название задачи:");
    if (!text) return;
    const newTask = {
      id: Date.now().toString(),
      content: text,
      timer: null,
      priority: "средний",
      tags: []
    };
    setBoards((prev) => ({
      ...prev,
      [activeBoard]: {
        ...prev[activeBoard],
        [col]: [...prev[activeBoard][col], newTask]
      }
    }));
  };

  const editTask = (col, id, newText) => {
    setBoards((prev) => ({
      ...prev,
      [activeBoard]: {
        ...prev[activeBoard],
        [col]: prev[activeBoard][col].map((t) =>
          t.id === id ? { ...t, content: newText } : t
        )
      }
    }));
  };

  const deleteTask = (col, id) => {
    setBoards((prev) => ({
      ...prev,
      [activeBoard]: {
        ...prev[activeBoard],
        [col]: prev[activeBoard][col].filter((t) => t.id !== id)
      }
    }));
  };

  const changePriority = (col, id, newPriority) => {
    setBoards((prev) => ({
      ...prev,
      [activeBoard]: {
        ...prev[activeBoard],
        [col]: prev[activeBoard][col].map((t) =>
          t.id === id ? { ...t, priority: newPriority } : t
        )
      }
    }));
  };

  const addTag = (col, id, tag) => {
    setBoards((prev) => ({
      ...prev,
      [activeBoard]: {
        ...prev[activeBoard],
        [col]: prev[activeBoard][col].map((t) =>
          t.id === id ? { ...t, tags: [...t.tags, tag] } : t
        )
      }
    }));
  };

  const removeTag = (col, id, tag) => {
    setBoards((prev) => ({
      ...prev,
      [activeBoard]: {
        ...prev[activeBoard],
        [col]: prev[activeBoard][col].map((t) =>
          t.id === id ? { ...t, tags: t.tags.filter((tg) => tg !== tag) } : t
        )
      }
    }));
  };

  const startTimer = (id, fromCol, seconds) => {
    setBoards((prev) => {
      const updated = { ...prev };
      const board = { ...updated[activeBoard] };
      const sourceTasks = [...board[fromCol]];
      const idx = sourceTasks.findIndex((t) => t.id === id);
      if (idx === -1) return prev;

      const [moved] = sourceTasks.splice(idx, 1);
      moved.timer = { seconds, running: true };

      board[fromCol] = sourceTasks;
      board.inProgress = [...board.inProgress, moved];
      updated[activeBoard] = board;
      return updated;
    });
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setBoards((prevBoards) => {
        const updatedBoards = { ...prevBoards };
        for (const boardName of Object.keys(updatedBoards)) {
          const board = { ...updatedBoards[boardName] };
          for (const col of Object.keys(board)) {
            board[col] = board[col].map((task) => {
              if (task.timer?.running) {
                const next = task.timer.seconds - 1;
                if (next <= 0) {
                  return { ...task, timer: { seconds: 0, running: false } };
                }
                return { ...task, timer: { seconds: next, running: true } };
              }
              return task;
            });
          }
          updatedBoards[boardName] = board;
        }
        return updatedBoards;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const createBoard = () => {
    const name = prompt("Введите название новой доски:");
    if (!name) return;
    setBoards((prev) => ({
      ...prev,
      [name]: { todo: [], inProgress: [], done: [] }
    }));
    setActiveBoard(name);
  };

  const deleteBoard = (name) => {
    if (Object.keys(boards).length === 1) {
      alert("Нельзя удалить последнюю доску!");
      return;
    }
    const updated = { ...boards };
    delete updated[name];
    setBoards(updated);
    setActiveBoard(Object.keys(updated)[0]);
  };

  return (
    <div style={{ fontFamily: "Segoe UI, sans-serif", background: "#1e1e2f", minHeight: "100vh", color: "#f0f0f0" }}>
      {/* Панель досок */}
      <div style={{ marginBottom: "20px", display: "flex", gap: "10px", padding: "10px" }}>
        {Object.keys(boards).map((name) => (
          <button
            key={name}
            onClick={() => setActiveBoard(name)}
            style={{
              padding: "8px 12px",
              borderRadius: "6px",
              border: activeBoard === name ? "2px solid #4da3ff" : "1px solid #555",
              background: activeBoard === name ? "#2a2a3d" : "#333",
              color: "#f0f0f0",
              cursor: "pointer",
              fontWeight: activeBoard === name ? "bold" : "normal"
            }}
          >
            {name}
          </button>
        ))}
        <button onClick={createBoard} style={{ padding: "8px 12px", borderRadius: "6px", border: "1px solid #28a745", background: "#2a3d2a", color: "#28a745", cursor: "pointer" }}>
          + Создать доску
        </button>
        <button onClick={() => deleteBoard(activeBoard)} style={{ padding: "8px 12px", borderRadius: "6px", border: "1px solid #dc3545", background: "#3d2a2a", color: "#dc3545", cursor: "pointer" }}>
          🗑 Удалить доску
        </button>
      </div>

            {/* Активная доска */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div style={{ display: "flex", gap: "20px", padding: "20px" }}>
          {Object.keys(boards[activeBoard]).map((col) => (
            <Column
              key={col}
              name={col}
              tasks={boards[activeBoard][col]}
              onAddTask={() => addTask(col)}
              onEditTask={(id, text) => editTask(col, id, text)}
              onDeleteTask={(id) => deleteTask(col, id)}
              onStartTimer={(id, seconds) => startTimer(id, col, seconds)}
              onChangePriority={(id, priority) => changePriority(col, id, priority)}
              onAddTag={(id, tag) => addTag(col, id, tag)}
              onRemoveTag={(id, tag) => removeTag(col, id, tag)}
            />
          ))}
        </div>

        <DragOverlay>
          {activeTask ? (
            <div
              style={{
                padding: "10px",
                background: "#33334d",
                borderRadius: "6px",
                boxShadow: "0 4px 12px rgba(0,0,0,0.4)",
                color: "#f0f0f0"
              }}
            >
              {activeTask.content}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}

export default App;

