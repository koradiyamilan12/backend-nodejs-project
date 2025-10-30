const { getAllMenusService, createNewMenuService, getMenuByIdService, updateMenuService, deleteMenuService, filterMenusService } = require('../services/menu.service');
const generalResponse = require('../utils/generalResponse');
const { getOkResponse, getCreatedResponse, getUpdatedResponse, getDeletedResponse, getFilterMenus, } = require('../utils/response');
const { SUCCESS_MESSAGES } = require('../constants/messages');

const getMenus = async (req, res, next) => {
  try {
    const menus = await getAllMenusService();
    return generalResponse(res, menus, getOkResponse(SUCCESS_MESSAGES.MENU_FETCHED));
  } catch (err) {
    next(err)
  }
};

const getMenuById = async (req, res, next) => {
  try {
    const menu = await getMenuByIdService(req.params.id);
    return generalResponse(res, menu, getOkResponse(SUCCESS_MESSAGES.MENU_FETCHED));
  } catch (err) {
    next(err)
  }
};

const createMenu = async (req, res, next) => {
  try {
    const menu = await createNewMenuService(req.body);
    return generalResponse(res, menu, getCreatedResponse(SUCCESS_MESSAGES.MENU_CREATED));
  } catch (err) {
    next(err)
  }
};

const updateMenu = async (req, res, next) => {
  try {
    const menu = await updateMenuService(req.params.id, req.body);
    return generalResponse(res, menu, getUpdatedResponse(SUCCESS_MESSAGES.MENU_UPDATED));
  } catch (err) {
    next(err)
  }
};

const deleteMenu = async (req, res, next) => {
  try {
    const result = await deleteMenuService(req.params.id);
    return generalResponse(res, result, getDeletedResponse(SUCCESS_MESSAGES.MENU_DELETED));
  } catch (err) {
    next(err)
  }
};

const filterMenus = async (req, res, next) => {
  try {
    const result = await filterMenusService(req.body);
    return generalResponse(res, result, getFilterMenus(SUCCESS_MESSAGES.USER_PAGINATED));
  } catch (err) {
    next(err)
  }
};

module.exports = {
  getMenus,
  getMenuById,
  createMenu,
  updateMenu,
  deleteMenu,
  filterMenus,
};
