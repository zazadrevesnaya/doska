import React from "react";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { useDroppable } from "@dnd-kit/core";
import Task from "./Task";

function Column({
  name,
  tasks,
  onAddTask,
  onEditTask,
  onDeleteTask,
  onStartTimer,
  onChangePriority,
  onAddTag,
  onRemoveTag
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: name,
    data: { type: "container" }
  });

  return (
    <div
      ref={setNodeRef}
      style={{
        background: isOver ? "#3a3a4d" : "#2a2a3d",
        padding: "15px",
        width: "280px",
        minHeight: "360px",
        borderRadius: "12px",
        boxShadow: "0 4px 12px rgba(0,0,0,0.4)",
        display: "flex",
        flexDirection: "column",
        color: "#f0f0f0"
      }}
    >
      <h3 style={{ textTransform: "capitalize", marginBottom: "12px", fontSize: "18px", fontWeight: "600" }}>
        {name}
      </h3>

      <button
        onClick={onAddTask}
        style={{
          marginBottom: "12px",
          padding: "8px 12px",
          border: "none",
          borderRadius: "6px",
          background: "#4da3ff",
          color: "#fff",
          cursor: "pointer",
          fontWeight: "500"
        }}
      >
        + Добавить задачу
      </button>

      <SortableContext id={name} items={tasks.map((task) => task.id)} strategy={verticalListSortingStrategy}>
        {tasks.length === 0 && (
          <div
            style={{
              padding: "12px",
              color: "#aaa",
              border: "2px dashed #555",
              borderRadius: "8px",
              textAlign: "center",
              background: "#1e1e2f"
            }}
          >
            Перетащите задачу сюда
          </div>
        )}

        {tasks.map((task, i) => (
          <Task
            key={task.id}
            id={task.id}
            content={task.content}
            index={i}
            containerId={name}
            timer={task.timer}
            priority={task.priority}
            tags={task.tags}
            onEdit={(text) => onEditTask(task.id, text)}
            onDelete={() => onDeleteTask(task.id)}
            onStartTimer={(id, seconds) => onStartTimer(id, seconds)}
            onChangePriority={(id, priority) => onChangePriority(id, priority)}
            onAddTag={(id, tag) => onAddTag(id, tag)}
            onRemoveTag={(id, tag) => onRemoveTag(id, tag)}
          />
        ))}
      </SortableContext>
    </div>
  );
}

export default Column;
