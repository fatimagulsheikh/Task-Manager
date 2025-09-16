"use client";

import React, { useEffect, useState } from "react";

type Task = {
  id: string;
  name: string;
  completed: boolean;
};

export default function Page() {
  const STORAGE_KEY = "tasks_v1";

  const [tasks, setTasks] = useState<Task[]>([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "completed" | "pending">("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setTasks(JSON.parse(raw));
    } catch (e) {
      console.error("failed to load tasks:", e);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (e) {
      console.error("failed to save tasks:", e);
    }
  }, [tasks]);

  function makeId() {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function addTask(e?: React.FormEvent) {
    e?.preventDefault();
    const name = query.trim();
    if (!name) return;
    const newTask: Task = { id: makeId(), name, completed: false };
    setTasks((p) => [newTask, ...p]);
    setQuery("");
  }

  function toggleTask(id: string) {
    setTasks((p) => p.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
  }

  function deleteTask(id: string) {
    setTasks((p) => p.filter((t) => t.id !== id));
  }

  function startEdit(t: Task) {
    setEditingId(t.id);
    setEditingText(t.name);
  }

  function saveEdit() {
    if (!editingId) return;
    const text = editingText.trim();
    if (!text) return;
    setTasks((p) => p.map((t) => (t.id === editingId ? { ...t, name: text } : t)));
    setEditingId(null);
    setEditingText("");
  }

  function cancelEdit() {
    setEditingId(null);
    setEditingText("");
  }

  const visibleTasks = tasks.filter((t) => {
    if (filter === "all") return true;
    if (filter === "completed") return t.completed;
    return !t.completed;
  });

  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-pink-50 flex items-center justify-center p-4">
      <div className="w-full max-w-xl">
        <div className="bg-white rounded-3xl shadow-2xl p-6 md:p-8 transition-transform hover:scale-[1.01]">
          <h1 className="text-3xl md:text-4xl font-bold text-indigo-700 mb-6 text-center tracking-wide">
            My Task Manager
          </h1>

          {/* Add Form */}
          <form onSubmit={addTask} className="flex gap-3 mb-5">
            <input
              type="text"
              placeholder="Add a new task..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-1 px-4 py-3 rounded-xl border border-indigo-200 shadow-sm focus:ring-2 focus:ring-indigo-400 focus:outline-none transition"
            />
            <button
              type="submit"
              className="px-5 py-3 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 shadow-lg transition"
            >
              Add
            </button>
          </form>

          {/* Filters */}
          <div className="flex justify-center gap-3 mb-5 flex-wrap">
            {(["all", "completed", "pending"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-full text-sm font-medium border transition ${
                  filter === f
                    ? "bg-indigo-600 text-white border-indigo-600 shadow"
                    : "bg-white text-indigo-600 border-indigo-300 hover:bg-indigo-50"
                }`}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>

          {/* Task List */}
          <div className="space-y-3">
            {visibleTasks.length === 0 ? (
              <p className="text-center text-sm text-indigo-400 py-10">No tasks here — add your first task!</p>
            ) : (
              visibleTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between gap-3 p-4 border border-indigo-100 rounded-2xl shadow hover:shadow-lg bg-white transition-transform transform hover:scale-[1.01]"
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => toggleTask(task.id)}
                      className="w-6 h-6 text-indigo-600 rounded-md"
                      aria-label={`Mark ${task.name} as ${task.completed ? "pending" : "completed"}`}
                    />

                    {editingId === task.id ? (
                      <input
                        value={editingText}
                        onChange={(e) => setEditingText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") saveEdit();
                          if (e.key === "Escape") cancelEdit();
                        }}
                        className="px-3 py-2 border rounded-lg outline-none w-64 md:w-96 shadow-sm focus:ring-2 focus:ring-indigo-300 transition"
                        autoFocus
                      />
                    ) : (
                      <span
                        className={`text-sm md:text-base ${
                          task.completed ? "line-through text-gray-400" : "text-gray-800"
                        }`}
                      >
                        {task.name}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {editingId === task.id ? (
                      <>
                        <button
                          onClick={saveEdit}
                          className="px-3 py-1 rounded-lg bg-green-500 text-white text-sm shadow hover:bg-green-600 transition"
                        >
                          Save
                        </button>
                        <button
                          onClick={cancelEdit}
                          className="px-3 py-1 rounded-lg bg-gray-200 text-sm hover:bg-gray-300 transition"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => startEdit(task)}
                          className="px-3 py-1 rounded-lg bg-indigo-100 text-indigo-700 text-sm hover:bg-indigo-200 transition"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteTask(task.id)}
                          className="px-3 py-1 rounded-lg bg-rose-100 text-rose-700 text-sm hover:bg-rose-200 transition"
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="mt-6 text-center text-sm text-gray-400">
            Saved in localStorage • Fully Responsive
          </div>
        </div>

        <p className="text-center mt-4 text-xs text-gray-400">
          Tip: Press Enter to add a task, Esc to cancel edit.
        </p>
      </div>
    </main>
  );
}
