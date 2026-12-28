import api from './axios';

export async function getNotes() {
  const res = await api.get('/notes');
  return res.data.data.notes;
}

export async function getNoteById(id) {
  const res = await api.get(`/notes/${id}`);
  return res.data.data.note;
}

export async function createNote({ title, content = '' }) {
  const res = await api.post('/notes', { title, content });
  return res.data.data.note;
}

export async function updateNote(id, { title, content }) {
  const res = await api.put(`/notes/${id}`, { title, content });
  return res.data.data.note;
}

export async function deleteNote(id) {
  await api.delete(`/notes/${id}`);
}
