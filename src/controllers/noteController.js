const db = require('../config/db');

const uploadNote = async (req, res, next) => {
  try {
    const { title, subject, semester, examType } = req.body;

    if (!title || !subject || !semester || !examType) {
      return res.status(400).json({ message: 'Title, subject, semester and exam type are required.' });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a PDF file.' });
    }

    const result = await db.query(
      `INSERT INTO notes
      (title, subject, semester, exam_type, file_name, mime_type, file_data, uploaded_by)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING id, title, subject, semester, exam_type, file_name, uploaded_by, created_at`,
      [
        title.trim(),
        subject.trim(),
        semester.trim(),
        examType.trim(),
        req.file.originalname,
        req.file.mimetype,
        req.file.buffer,
        req.user.id,
      ]
    );

    return res.status(201).json({
      message: 'Note uploaded successfully.',
      note: result.rows[0],
    });
  } catch (error) {
    return next(error);
  }
};

const listNotes = async (req, res, next) => {
  try {
    const { q = '', semester = '', subject = '', examType = '' } = req.query;

    const result = await db.query(
      `SELECT
        n.id,
        n.title,
        n.subject,
        n.semester,
        n.exam_type,
        n.file_name,
        n.created_at,
        u.name AS uploaded_by_name,
        u.role AS uploaded_by_role
      FROM notes n
      INNER JOIN users u ON u.id = n.uploaded_by
      WHERE
        ($1 = '' OR n.title ILIKE '%' || $1 || '%' OR n.subject ILIKE '%' || $1 || '%')
        AND ($2 = '' OR n.semester ILIKE '%' || $2 || '%')
        AND ($3 = '' OR n.subject ILIKE '%' || $3 || '%')
        AND ($4 = '' OR n.exam_type ILIKE '%' || $4 || '%')
      ORDER BY n.created_at DESC`,
      [q.trim(), semester.trim(), subject.trim(), examType.trim()]
    );

    return res.status(200).json({ notes: result.rows });
  } catch (error) {
    return next(error);
  }
};

const downloadNote = async (req, res, next) => {
  try {
    const noteId = Number(req.params.id);
    if (Number.isNaN(noteId)) {
      return res.status(400).json({ message: 'Invalid note id.' });
    }

    const result = await db.query(
      `SELECT id, file_name, mime_type, file_data
       FROM notes
       WHERE id = $1`,
      [noteId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Note not found.' });
    }

    const note = result.rows[0];

    res.setHeader('Content-Type', note.mime_type);
    res.setHeader('Content-Disposition', `attachment; filename="${note.file_name}"`);

    return res.status(200).send(note.file_data);
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  uploadNote,
  listNotes,
  downloadNote,
};
