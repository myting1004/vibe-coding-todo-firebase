import { initializeApp } from "https://www.gstatic.com/firebasejs/12.12.1/firebase-app.js";
import {
  getDatabase,
  ref,
  push,
  set,
  update,
  remove,
  onValue,
  query,
  orderByChild,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/12.12.1/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyBhG0sY2kr-XuDM82jmq6hJcdiWMyLhIkU",
  authDomain: "todo-backend-39625.firebaseapp.com",
  databaseURL: "https://todo-backend-39625-default-rtdb.firebaseio.com",
  projectId: "todo-backend-39625",
  storageBucket: "todo-backend-39625.firebasestorage.app",
  messagingSenderId: "841938546114",
  appId: "1:841938546114:web:85ff4ed4fed37085cd3a5b",
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const todosRef = ref(db, "todos");
const todosQuery = query(todosRef, orderByChild("createdAt"));

const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const list = document.getElementById("todo-list");
const emptyState = document.getElementById("empty-state");
const countEl = document.getElementById("todo-count");
const doneEl = document.getElementById("todo-done");
const template = document.getElementById("todo-item-template");

let todos = [];

onValue(
  todosQuery,
  (snapshot) => {
    const result = [];
    snapshot.forEach((child) => {
      const data = child.val() || {};
      result.push({
        id: child.key,
        text: typeof data.text === "string" ? data.text : "",
        done: !!data.done,
        createdAt: typeof data.createdAt === "number" ? data.createdAt : 0,
      });
    });
    result.reverse();
    todos = result;
    render();
  },
  (error) => {
    console.error("할일 데이터를 불러오지 못했습니다.", error);
    emptyState.hidden = false;
    emptyState.textContent =
      "데이터를 불러오지 못했습니다. Realtime Database 규칙과 databaseURL을 확인해주세요.";
  }
);

async function addTodo(text) {
  const trimmed = text.trim();
  if (!trimmed) return;
  try {
    const newRef = push(todosRef);
    await set(newRef, {
      text: trimmed,
      done: false,
      createdAt: serverTimestamp(),
    });
  } catch (e) {
    console.error("추가 실패", e);
    alert("할일을 추가하지 못했습니다.");
  }
}

async function deleteTodo(id) {
  try {
    await remove(ref(db, `todos/${id}`));
  } catch (e) {
    console.error("삭제 실패", e);
    alert("할일을 삭제하지 못했습니다.");
  }
}

async function toggleTodo(id, done) {
  try {
    await update(ref(db, `todos/${id}`), { done });
  } catch (e) {
    console.error("상태 변경 실패", e);
    alert("상태를 변경하지 못했습니다.");
  }
}

async function updateTodoText(id, newText) {
  const trimmed = newText.trim();
  if (!trimmed) {
    await deleteTodo(id);
    return;
  }
  try {
    await update(ref(db, `todos/${id}`), { text: trimmed });
  } catch (e) {
    console.error("수정 실패", e);
    alert("할일을 수정하지 못했습니다.");
  }
}

function startEdit(itemEl, todo) {
  itemEl.classList.add("is-editing");
  const textEl = itemEl.querySelector(".todo-item__text");
  const editEl = itemEl.querySelector(".todo-item__edit");
  const editBtn = itemEl.querySelector(".todo-item__btn--edit");

  textEl.hidden = true;
  editEl.hidden = false;
  editEl.value = todo.text;
  editEl.focus();
  editEl.setSelectionRange(editEl.value.length, editEl.value.length);

  editBtn.textContent = "저장";
  editBtn.classList.add("todo-item__btn--save");

  let finished = false;
  const commit = () => {
    if (finished) return;
    finished = true;
    updateTodoText(todo.id, editEl.value);
  };
  const cancel = () => {
    if (finished) return;
    finished = true;
    render();
  };

  editEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      commit();
    } else if (e.key === "Escape") {
      e.preventDefault();
      cancel();
    }
  });

  editEl.addEventListener("blur", commit, { once: true });
}

function renderItem(todo) {
  const fragment = template.content.cloneNode(true);
  const itemEl = fragment.querySelector(".todo-item");
  const checkbox = itemEl.querySelector(".todo-item__checkbox");
  const textEl = itemEl.querySelector(".todo-item__text");
  const editBtn = itemEl.querySelector(".todo-item__btn--edit");
  const deleteBtn = itemEl.querySelector(".todo-item__btn--delete");

  itemEl.dataset.id = todo.id;
  textEl.textContent = todo.text;
  checkbox.checked = todo.done;
  if (todo.done) itemEl.classList.add("is-done");

  checkbox.addEventListener("change", () => toggleTodo(todo.id, checkbox.checked));
  deleteBtn.addEventListener("click", () => {
    if (confirm("이 할일을 삭제할까요?")) deleteTodo(todo.id);
  });
  editBtn.addEventListener("click", () => startEdit(itemEl, todo));
  textEl.addEventListener("dblclick", () => startEdit(itemEl, todo));

  return itemEl;
}

function render() {
  list.innerHTML = "";
  todos.forEach((t) => list.appendChild(renderItem(t)));

  countEl.textContent = String(todos.length);
  doneEl.textContent = String(todos.filter((t) => t.done).length);
  emptyState.hidden = todos.length > 0;
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  addTodo(input.value);
  input.value = "";
  input.focus();
});

render();
