/* -----------------------------------------------------
    ADMIN — LOANS MANAGEMENT
    - List loans
    - Mark returned (approve)
    - Delete loan record
    - Overdue highlighting
------------------------------------------------------*/

const API_LOANS = "/api/loans";

/* -----------------------
   UTILS
------------------------*/
function fmtDate(d) {
  if (!d) return "-";
  try { return new Date(d).toLocaleDateString(); } catch(e) { return d; }
}

function isOverdue(dueAt) {
  if (!dueAt) return false;
  const now = new Date();
  const due = new Date(dueAt);
  return !isNaN(due) && now > due;
}

/* -----------------------
   RENDER LOOP
------------------------*/
async function loadLoans() {
  const container = document.getElementById("loanList");
  if (!container) return;

  container.innerHTML = "<p>Loading loans…</p>";

  try {
    const [loansRes, booksRes, studentsRes] = await Promise.all([
      fetch(API_LOANS).then(r => r.json()),
      fetch("/api/books").then(r => r.json()).catch(()=>[]),
      fetch("/api/students").then(r => r.json()).catch(()=>[])
    ]);

    const loans = loansRes || [];
    const books = booksRes || [];
    const students = studentsRes || [];

    if (!loans.length) {
      container.innerHTML = "<p>No loans found.</p>";
      return;
    }

    // Build HTML table (compact admin view)
    let html = `<table class="table loans-table">
      <thead>
        <tr>
          <th>Book</th>
          <th>Student</th>
          <th>Borrowed</th>
          <th>Due</th>
          <th>Status</th>
          <th>Action</th>
        </tr>
      </thead>
      <tbody>`;

    loans.forEach((l, i) => {
      const book = books.find(b => b.id === l.bookId) || {};
      const student = students.find(s => s.id === l.studentId) || {};
      const overdue = !l.returnedAt && isOverdue(l.dueAt);
      const status = l.returnedAt ? `<span class="badge returned">Returned</span>` :
                     overdue ? `<span class="badge overdue">Overdue</span>` :
                     `<span class="badge active">Active</span>`;

      html += `<tr style="animation-delay:${i*0.04}s">
        <td>${escapeHtml(book.title || l.bookId)}</td>
        <td>${escapeHtml(student.username || l.studentId)}</td>
        <td>${fmtDate(l.borrowedAt)}</td>
        <td>${fmtDate(l.dueAt)}</td>
        <td>${status}</td>
        <td>
          ${l.returnedAt ? '' : `<button class="btn small" data-act="return" data-id="${l.id}">Mark returned</button>`}
          <button class="btn small alt" data-act="delete" data-id="${l.id}">Delete</button>
        </td>
      </tr>`;
    });

    html += `</tbody></table>`;
    container.innerHTML = html;

    // attach handlers
    container.querySelectorAll('button[data-act]').forEach(btn => {
      btn.addEventListener('click', onLoanAction);
    });

  } catch (err) {
    console.error(err);
    container.innerHTML = "<p>Error loading loans.</p>";
    if (window.notify) notify("Failed to load loans", "error");
  }
}

/* -----------------------
   ACTION HANDLER
------------------------*/
async function onLoanAction(e) {
  const btn = e.currentTarget;
  const act = btn.dataset.act;
  const id = btn.dataset.id;

  if (!act || !id) return;

  if (act === 'return') {
    if (!confirm('Mark this loan as returned?')) return;
    try {
      btn.disabled = true;
      const res = await fetch('/api/loans/return', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ loanId: id })
      });
      const j = await res.json();
      if (j.ok) {
        if (window.notify) notify('Marked returned', 'success');
      } else {
        if (window.notify) notify(j.error || 'Failed to mark returned', 'error');
      }
    } catch (err) {
      console.error(err);
      if (window.notify) notify('Network error', 'error');
    } finally {
      loadLoans();
    }
  }

  if (act === 'delete') {
    if (!confirm('Permanently delete this loan record?')) return;
    try {
      btn.disabled = true;
      const res = await fetch(`${API_LOANS}/${id}`, { method: 'DELETE' });
      const j = await res.json();
      if (j.ok) {
        if (window.notify) notify('Loan deleted', 'success');
      } else {
        if (window.notify) notify(j.error || 'Delete failed', 'error');
      }
    } catch (err) {
      console.error(err);
      if (window.notify) notify('Network error', 'error');
    } finally {
      loadLoans();
    }
  }
}

/* -----------------------
   SAFE HTML ESCAPE
------------------------*/
function escapeHtml(s) {
  return String(s || '').replace(/[&<>"']/g, function(m) {
    return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"}[m]);
  });
}

/* -----------------------
   INIT
------------------------*/
document.addEventListener('DOMContentLoaded', loadLoans);
