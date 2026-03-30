const userBadge = document.getElementById('userBadge');
const logoutBtn = document.getElementById('logoutBtn');
const uploadForm = document.getElementById('uploadForm');
const uploadMessage = document.getElementById('uploadMessage');
const notesList = document.getElementById('notesList');
const searchQuery = document.getElementById('searchQuery');
const searchBtn = document.getElementById('searchBtn');
const resetBtn = document.getElementById('resetBtn');

const formatDate = (dateValue) => new Date(dateValue).toLocaleString();

const ensureAuthenticated = async () => {
  try {
    const payload = await apiRequest('/auth/me');
    const user = payload.user;
    userBadge.textContent = `${user.name} (${user.role})`;
  } catch (_error) {
    clearToken();
    window.location.href = '/';
  }
};

const renderNotes = (notes) => {
  if (!notes.length) {
    notesList.innerHTML = '<p class="rounded-lg border border-slate-800 bg-slate-950 p-4 text-slate-300">No notes found.</p>';
    return;
  }

  notesList.innerHTML = notes
    .map(
      (note) => `
      <article class="rounded-xl border border-slate-800 bg-slate-950 p-4">
        <div class="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 class="text-base font-semibold">${note.title}</h3>
            <p class="text-sm text-slate-400">${note.subject} • ${note.semester} • ${note.exam_type}</p>
            <p class="text-xs text-slate-500">Uploaded by ${note.uploaded_by_name} (${note.uploaded_by_role}) • ${formatDate(note.created_at)}</p>
          </div>
          <button data-note-id="${note.id}" class="download-btn rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold hover:bg-indigo-400">
            Download PDF
          </button>
        </div>
      </article>
    `
    )
    .join('');

  document.querySelectorAll('.download-btn').forEach((button) => {
    button.addEventListener('click', async () => {
      const noteId = button.dataset.noteId;
      try {
        const response = await fetch(`/api/notes/${noteId}/download`, {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        });

        if (!response.ok) {
          throw new Error('Failed to download note.');
        }

        const blob = await response.blob();
        const disposition = response.headers.get('content-disposition') || '';
        const filenameMatch = disposition.match(/filename="(.+)"/);
        const filename = filenameMatch ? filenameMatch[1] : `note-${noteId}.pdf`;

        const url = window.URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = filename;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        window.URL.revokeObjectURL(url);
      } catch (error) {
        uploadMessage.textContent = error.message;
      }
    });
  });
};

const loadNotes = async (query = '') => {
  try {
    const payload = await apiRequest(`/notes?q=${encodeURIComponent(query)}`);
    renderNotes(payload.notes);
  } catch (error) {
    notesList.innerHTML = `<p class="text-rose-400">${error.message}</p>`;
  }
};

uploadForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  uploadMessage.textContent = 'Uploading PDF...';

  const formData = new FormData();
  formData.append('title', document.getElementById('title').value.trim());
  formData.append('subject', document.getElementById('subject').value.trim());
  formData.append('semester', document.getElementById('semester').value.trim());
  formData.append('examType', document.getElementById('examType').value.trim());

  const fileInput = document.getElementById('pdfFile');
  if (!fileInput.files[0]) {
    uploadMessage.textContent = 'Please select a PDF file.';
    return;
  }
  formData.append('pdf', fileInput.files[0]);

  try {
    await apiRequest('/notes/upload', {
      method: 'POST',
      body: formData,
    });

    uploadMessage.textContent = 'Note uploaded successfully.';
    uploadForm.reset();
    await loadNotes(searchQuery.value.trim());
  } catch (error) {
    uploadMessage.textContent = error.message;
  }
});

searchBtn.addEventListener('click', async () => {
  await loadNotes(searchQuery.value.trim());
});

resetBtn.addEventListener('click', async () => {
  searchQuery.value = '';
  await loadNotes('');
});

logoutBtn.addEventListener('click', () => {
  clearToken();
  window.location.href = '/';
});

ensureAuthenticated();
loadNotes();
