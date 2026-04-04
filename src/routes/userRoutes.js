const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// All user routes are admin only
router.use(protect, authorize('admin'));

router.get('/',       getAllUsers);
router.get('/:id',    getUserById);
router.put('/:id',    updateUser);
router.delete('/:id', deleteUser);

module.exports = router;