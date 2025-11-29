const { Book, Branch, Op } = require('../models');

// Create new book
const createBook = async (req, res) => {
  try {
    const { title, author, publication_year, edition, stock } = req.body;
    const branch_id = req.user.branch_id; // Use staff user's branch

    // Validate required fields
    if (!title || !author) {
      return res.status(400).json({
        success: false,
        message: 'Title and author are required'
      });
    }

    const book = await Book.create({
      title,
      author,
      publication_year,
      edition,
      stock: stock || 0,
      branch_id
    });

    res.status(201).json({
      success: true,
      message: 'Book created successfully',
      data: book
    });
  } catch (error) {
    console.error('Create book error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating book',
      error: error.message
    });
  }
};

// get books
const getBooks = async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const offset = (page - 1) * limit;

    let whereCondition = {};
    
    // Staff users only see books from their branch
    // if (!req.user.is_admin) {
    //   whereCondition.branch_id = req.user.branch_id;
    // }

    // Search functionality
    if (search) {
      whereCondition = {
        ...whereCondition,
        [Op.or]: [
          { title: { [Op.like]: `%${search}%` } },
          { author: { [Op.like]: `%${search}%` } }
        ]
      };
    }

    const { count, rows: books } = await Book.findAndCountAll({
      where: whereCondition,
      include: [{
        model: Branch,
        as: 'book_branch',  // Updated alias
        attributes: ['id', 'name', 'town_city']
      }],
      order: [['title', 'ASC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      success: true,
      data: books,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(count / limit),
        totalBooks: count
      }
    });
  } catch (error) {
    console.error('Get books error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching books',
      error: error.message
    });
  }
};

// get books
const getBook = async (req, res) => {
  try {
    const book = await Book.findByPk(req.params.id, {
      include: [{
        model: Branch,
        as: 'book_branch',  // Updated alias
        attributes: ['id', 'name', 'town_city']
      }]
    });

    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found'
      });
    }

    // Check if staff user has access to this branch's book
    if (!req.user.is_admin && book.branch_id !== req.user.branch_id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this book'
      });
    }

    res.json({
      success: true,
      data: book
    });
  } catch (error) {
    console.error('Get book error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching book',
      error: error.message
    });
  }
};

// Update book
const updateBook = async (req, res) => {
  try {
    const { title, author, publication_year, edition, stock } = req.body;
    
    const book = await Book.findByPk(req.params.id);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found'
      });
    }

    // Check if staff user has access to this branch's book
    if (!req.user.is_admin && book.branch_id !== req.user.branch_id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to update this book'
      });
    }

    await book.update({
      title: title || book.title,
      author: author || book.author,
      publication_year: publication_year || book.publication_year,
      edition: edition || book.edition,
      stock: stock !== undefined ? stock : book.stock
    });

    res.json({
      success: true,
      message: 'Book updated successfully',
      data: book
    });
  } catch (error) {
    console.error('Update book error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating book',
      error: error.message
    });
  }
};

// Delete book
const deleteBook = async (req, res) => {
  try {
    const book = await Book.findByPk(req.params.id);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found'
      });
    }

    // Only admin can delete books
    if (!req.user.is_admin) {
      return res.status(403).json({
        success: false,
        message: 'Admin access required to delete books'
      });
    }

    await book.destroy();

    res.json({
      success: true,
      message: 'Book deleted successfully'
    });
  } catch (error) {
    console.error('Delete book error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting book',
      error: error.message
    });
  }
};

// Search books
const searchBooks = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }

    const { Op } = require('sequelize');
    
    let whereCondition = {
      [Op.or]: [
        { title: { [Op.like]: `%${q}%` } },
        { author: { [Op.like]: `%${q}%` } }
      ]
    };

    // Staff users only see books from their branch
    if (!req.user.is_admin) {
      whereCondition.branch_id = req.user.branch_id;
    }

    const books = await Book.findAll({
      where: whereCondition,
      include: [{
        model: Branch,
         as: 'book_branch',
        attributes: ['id', 'name', 'town_city']
      }],
      limit: 50
    });

    res.json({
      success: true,
      data: books
    });
  } catch (error) {
    console.error('Search books error:', error);
    res.status(500).json({
      success: false,
      message: 'Error searching books',
      error: error.message
    });
  }
};

module.exports = {
  createBook,
  getBooks,
  getBook,
  updateBook,
  deleteBook,
  searchBooks
};