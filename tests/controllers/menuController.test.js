const menuController = require("../../src/controllers/menuController.js");
const {
  createNewMenuService,
  deleteMenuService,
  filterMenusService,
  getAllMenusService,
  getMenuByIdService,
  updateMenuService,
} = require("../../src/services/menuService.js");
const generalResponse = require("../../src/utils/generalResponse.js");
const { getOkResponse } = require("../../src/utils/response.js");
const { SUCCESS_MESSAGES } = require("../../src/constants/messages.js");

jest.mock("../../src/services/menuService.js", () => ({
  createNewMenuService: jest.fn(),
  deleteMenuService: jest.fn(),
  filterMenusService: jest.fn(),
  getAllMenusService: jest.fn(),
  getMenuByIdService: jest.fn(),
  updateMenuService: jest.fn(),
}));

jest.mock("../../src/utils/generalResponse.js", () => jest.fn());

describe("Menu Controller Tests", () => {


  test("getMenus should return all menus", async () => {

  });

  test("getMenuById should return menu", async () => {

  });

  test("createMenu should create a menu", async () => {

  });

  test("updateMenu should update menu", async () => {

  });

  test("deleteMenu should delete menu", async () => {

  });

  test("filterMenus should filter menu", async () => {

  });

})