const express = require('express');
const router = express.Router();
const menuController = require('../controllers/menu.controller');
const authMiddleware = require('../middlewares/authMiddleware');
const { getMenus, getMenuById, createMenu, updateMenu, deleteMenu, filterMenus } = menuController;

router.get('/', authMiddleware, getMenus);
router.post('/', authMiddleware, createMenu);
router.post('/filter', authMiddleware, filterMenus);

router.get('/:id', authMiddleware, getMenuById);
router.put('/:id', authMiddleware, updateMenu);
router.delete('/:id', authMiddleware, deleteMenu);

module.exports = router;
