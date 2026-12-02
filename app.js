"use strict";

const storageKey = "simple-todo.tasks.v1";
const form = document.querySelector("#task-form");
const input = document.querySelector("#task-input");
const list = document.querySelector("#tasks");
const template = document.querySelector("#task-row");
const empty = document.querySelector("#empty");
const progress = document.querySelector("#progress");
const storageError = document.querySelector("#storage-error");

function readTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    return Array.isArray(saved)
      ? saved.filter((task) => typeof task?.text === "string" && typeof task.done === "boolean")
      : [];
  } catch {
    storageError.hidden = false;
    return [];
  }
}

let tasks = readTasks();

function updateStatus() {
  empty.hidden = tasks.length > 0;
  const completed = tasks.filter((task) => task.done).length;
  progress.textContent = tasks.length ? `Выполнено ${completed} из ${tasks.length}` : "";
}

function saveTasks() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
    storageError.hidden = true;
  } catch {
    storageError.hidden = false;
  }
  updateStatus();
}

function showTask(task) {
  const row = template.content.firstElementChild.cloneNode(true);
  const checkbox = row.querySelector("input");
  const remove = row.querySelector("button");
  row.querySelector("span").textContent = task.text;
  checkbox.checked = task.done;
  remove.setAttribute("aria-label", `Удалить задачу: ${task.text}`);

  checkbox.addEventListener("change", () => {
    task.done = checkbox.checked;
    saveTasks();
  });

  remove.addEventListener("click", () => {
    const nextRow = row.nextElementSibling || row.previousElementSibling;
    tasks = tasks.filter((item) => item !== task);
    row.remove();
    saveTasks();
    if (nextRow) nextRow.querySelector("button").focus();
    else input.focus();
  });

  list.append(row);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) {
    input.setCustomValidity("Введите название задачи.");
    input.reportValidity();
    return;
  }

  const task = { text, done: false };
  tasks.push(task);
  showTask(task);
  saveTasks();
  form.reset();
  input.focus();
});

input.addEventListener("input", () => input.setCustomValidity(""));
tasks.forEach(showTask);
updateStatus();
