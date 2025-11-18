const express = require('express');
const router = express.Router();
const multer = require('multer');
const { body, validationResult } = require('express-validator');
const { ensureAdminOrTeacher } = require('../../middleware/auth');
const { getAllStudents, getStudentById, createStudent, updateStudent, deleteStudent } = require('../../controllers/studentController');

// Multer setup - store uploads in public/uploads
const storage = multer.diskStorage({
	destination: function (req, file, cb) {
		cb(null, 'public/uploads');
	},
	filename: function (req, file, cb) {
		const unique = Date.now() + '-' + Math.round(Math.random() * 1E9);
		const ext = file.originalname.split('.').pop();
		cb(null, `photo-${unique}.${ext}`);
	}
});
const upload = multer({ storage });

const createValidators = [
	body('first_name').notEmpty().withMessage('first_name is required'),
	body('last_name').notEmpty().withMessage('last_name is required'),
	body('gender').optional().isIn(['male','female','other']).withMessage('Invalid gender'),
	body('dob').optional().isISO8601().toDate().withMessage('Invalid dob')
];

const updateValidators = [
	body('gender').optional().isIn(['male','female','other']).withMessage('Invalid gender'),
	body('dob').optional().isISO8601().toDate().withMessage('Invalid dob')
];

// GET /api/students
router.get('/', getAllStudents);

// GET /api/students/:id
router.get('/:id', getStudentById);

// POST /api/students (supports optional photo upload)
// Protect write endpoints
router.post('/', ensureAdminOrTeacher, upload.single('photo'), createValidators, (req, res, next) => {
	const errors = validationResult(req);
	if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
	// attach file info to body for controller
	if (req.file) req.body.photo = `/uploads/${req.file.filename}`;
	return createStudent(req, res, next);
});

// PUT /api/students/:id (supports photo upload)
router.put('/:id', ensureAdminOrTeacher, upload.single('photo'), updateValidators, (req, res, next) => {
	const errors = validationResult(req);
	if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
	if (req.file) req.body.photo = `/uploads/${req.file.filename}`;
	return updateStudent(req, res, next);
});

// DELETE /api/students/:id
router.delete('/:id', ensureAdminOrTeacher, deleteStudent);

module.exports = router;
