/* -----------------------------------------------------
    ADMIN — STUDENT MANAGEMENT
------------------------------------------------------*/

const API_STUDENTS = "/api/students";

/* -----------------------
    LOAD ALL STUDENTS
------------------------*/
async function loadStudents() {
  try {
    const res = await fetch(API_STUDENTS);
    const students = await res.json();

    const container = document.querySelector(".student-list");
    if (!container) return;

    container.innerHTML = "";

    students.forEach((s, i) => {
      container.innerHTML += `
        <div class="card student-card" style="animation-delay:${i * 0.06}s">
          <div class="student-icon">
            <img src="/assets/icons/user.svg">
          </div>

          <div class="student-info">
            <h3>${s.name}</h3>
            <p class="username">@${s.username}</p>
            <p class="email">${s.email}</p>

            <div class="card-actions">
              <button class="btn edit" onclick="openStudentEdit('${s.id}')">Edit</button>
              <button class="btn delete" onclick="deleteStudent('${s.id}')">Delete</button>
            </div>
          </div>
        </div>
      `;
    });
  } catch (e) {
    notify("Failed to load students", "error");
  }
}

document.addEventListener("DOMContentLoaded", loadStudents);

/* -----------------------
    OPEN EDIT FORM
------------------------*/
let editingStudentID = null;

async function openStudentEdit(id) {
  editingStudentID = id;

  const res = await fetch(`${API_STUDENTS}/${id}`);
  const s = await res.json();

  document.getElementById("st-name").value = s.name;
  document.getElementById("st-email").value = s.email;
  document.getElementById("st-username").value = s.username;

  document.querySelector(".student-form-title").innerText = "Edit Student";
  document.querySelector(".st-submit-btn").innerText = "Update";
}

/* -----------------------
    UPDATE STUDENT
------------------------*/
async function updateStudent(e) {
  e.preventDefault();

  if (!editingStudentID) return;

  const updated = {
    name: document.getElementById("st-name").value.trim(),
    email: document.getElementById("st-email").value.trim(),
    username: document.getElementById("st-username").value.trim(),
  };

  const res = await fetch(`${API_STUDENTS}/${editingStudentID}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updated),
  });

  const data = await res.json();

  if (data.ok) {
    notify("Student updated!");
    loadStudents();

    document.getElementById("studentForm").reset();
    document.querySelector(".student-form-title").innerText = "Add New Student";
    document.querySelector(".st-submit-btn").innerText = "Add";
    editingStudentID = null;
  } else {
    notify(data.error || "Update failed", "error");
  }
}

/* -----------------------
    DELETE STUDENT
------------------------*/
async function deleteStudent(id) {
  if (!confirm("Remove this student?")) return;

  const res = await fetch(`${API_STUDENTS}/${id}`, {
    method: "DELETE",
  });

  const data = await res.json();

  if (data.ok) {
    notify("Student deleted");
    loadStudents();
  } else {
    notify("Delete failed", "error");
  }
}

/* -----------------------
    ADD NEW STUDENT
------------------------*/
async function addStudent(e) {
  e.preventDefault();

  const newStudent = {
    name: document.getElementById("st-name").value.trim(),
    email: document.getElementById("st-email").value.trim(),
    username: document.getElementById("st-username").value.trim(),
    password: "student123", // auto set, admin can give
  };

  const res = await fetch(`${API_STUDENTS}/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(newStudent),
  });

  const data = await res.json();

  if (data.ok) {
    notify("Student added!");
    loadStudents();
    document.getElementById("studentForm").reset();
  } else {
    notify(data.error || "Failed to add student", "error");
  }
}

/* -----------------------
    FORM HANDLER
------------------------*/
const stForm = document.getElementById("studentForm");

if (stForm) {
  stForm.addEventListener("submit", (e) => {
    if (editingStudentID) updateStudent(e);
    else addStudent(e);
  });
}
