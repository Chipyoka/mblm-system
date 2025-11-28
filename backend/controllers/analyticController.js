
const { Book, Branch, User, Transaction, Borrowing } = require('../models');
const { Sequelize, Op } = require('sequelize');

// Get dashboard totals
const getDashboardTotals = async (req, res) => {
  try {
    const branchCondition = !req.user.is_admin ? { branch_id: req.user.branch_id } : {};

    // Books Due (active borrowings with due date in future)
    const booksDue = await Transaction.count({
      include: [{
        model: Borrowing,
        as: 'transaction_borrowing', 
        where: {
          due_date: { [Op.gte]: new Date() },
          returned_date: null
        }
      }],
      where: {
        ...branchCondition,
        type: 'borrow',
        status: 'active'
      }
    });

    // Book Transfers (pending transfers)
    const bookTransfers = await Transaction.count({
      include: [{
        model: require('../models/Transfer'),
        as : 'transaction_transfer',
        where: {
          transfer_status: { [Op.in]: ['pending', 'in_transit'] }
        }
      }],
      where: {
        ...branchCondition,
        type: 'transfer'
      }
    });

    // Books Available
    const booksAvailable = await Book.sum('stock', {
      where: {
        ...branchCondition,
        stock: { [Op.gt]: 0 }
      }
    });

    // System Users (for admin) or Branch Users (for staff)
    let systemUsers;
    if (req.user.is_admin) {
      systemUsers = await User.count({
        where: { is_active: true }
      });
    } else {
      systemUsers = await User.count({
        where: {
          branch_id: req.user.branch_id,
          is_active: true
        }
      });
    }

    res.json({
      success: true,
      data: {
        books_due: booksDue || 0,
        book_transfers: bookTransfers || 0,
        books_available: booksAvailable || 0,
        system_users: systemUsers || 0
      }
    });
  } catch (error) {
    console.error('Dashboard totals error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard totals',
      error: error.message
    });
  }
};

// Get chart data for weekly borrowing/returning patterns
const getChartData = async (req, res) => {
  try {
    const { weeks = 6 } = req.query;
    const branchCondition = !req.user.is_admin ? { branch_id: req.user.branch_id } : {};

    // Generate dates for the last N weeks
    const weekLabels = [];
    const weekIntervals = [];
    
    const today = new Date();
    for (let i = weeks - 1; i >= 0; i--) {
      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - (i * 7));
      weekStart.setHours(0, 0, 0, 0);
      
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);
      weekEnd.setHours(23, 59, 59, 999);
      
      weekLabels.push(`Week ${weeks - i}`);
      weekIntervals.push({ start: weekStart, end: weekEnd });
    }

    // Get books borrowed per week
    const booksBorrowed = await Promise.all(
      weekIntervals.map(async (week) => {
        const count = await Transaction.count({
          where: {
            ...branchCondition,
            type: 'borrow',
            status: 'active',
            created_at: {
              [Op.between]: [week.start, week.end]
            }
          }
        });
        return count;
      })
    );

    // Get books returned per week
    const booksReturned = await Promise.all(
      weekIntervals.map(async (week) => {
        const count = await Transaction.count({
          include: [{
            model: Borrowing,
            as: 'transaction_borrowing', 
            where: {
              returned_date: {
                [Op.between]: [week.start, week.end]
              }
            }
          }],
          where: {
            ...branchCondition,
            type: 'borrow',
            status: 'completed'
          }
        });
        return count;
      })
    );

    res.json({
      success: true,
      data: {
        labels: weekLabels,
        datasets: [
          {
            label: 'Books Borrowed',
            data: booksBorrowed,
            backgroundColor: 'rgba(251, 191, 36, 1.0)',
            borderColor: 'rgb(251, 191, 36)',
            borderWidth: 1
          },
          {
            label: 'Books Returned',
            data: booksReturned,
            backgroundColor: 'rgba(59, 130, 246, 0.8)',
            borderColor: 'rgb(59, 130, 246)',
            borderWidth: 1
          }
        ]
      }
    });
  } catch (error) {
    console.error('Chart data error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching chart data',
      error: error.message
    });
  }
};

// Get popular books
const getPopularBooks = async (req, res) => {
  try {
    const { limit = 5 } = req.query;
    const branchCondition = !req.user.is_admin ? { branch_id: req.user.branch_id } : {};

    const popularBooks = await Transaction.findAll({
      attributes: [
        'book_id',
        [Sequelize.fn('COUNT', Sequelize.col('Transaction.id')), 'borrow_count']
      ],
      include: [{
        model: Book,
        attributes: ['id', 'title', 'author'],
        where: branchCondition
      }],
      where: {
        type: 'borrow'
      },
      group: ['book_id', 'Book.id'],
      order: [[Sequelize.literal('borrow_count'), 'DESC']],
      limit: parseInt(limit)
    });

    res.json({
      success: true,
      data: popularBooks
    });
  } catch (error) {
    console.error('Popular books error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching popular books',
      error: error.message
    });
  }
};

module.exports = {
  getDashboardTotals,
  getChartData,
  getPopularBooks
};