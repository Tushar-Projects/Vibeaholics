// src/routes/departmentRoutes.js
const router = require('express').Router();
const { getDepartments, getDeptFeed } = require('../controllers/departmentController');

router.get('/', getDepartments);                  // List all departments
router.get('/:deptName/feed', getDeptFeed);       // Dept-specific feed with cross-pollination

module.exports = router;
