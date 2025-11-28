const express = require('express');
const {
  createBook,
  getBooks,
  getBook,
  updateBook,
  deleteBook,
  searchBooks
} = require('../controllers/bookController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// All routes protected
router.use(protect);

router.post('/', authorize('staff'), createBook);
router.get('/', getBooks);
router.get('/search', searchBooks);
router.get('/:id', getBook);
router.put('/:id', authorize('staff'), updateBook);
router.delete('/:id', deleteBook); // Only admin can delete

module.exports = router;