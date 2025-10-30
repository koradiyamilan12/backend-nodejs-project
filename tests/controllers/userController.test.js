const userController = require("../../src/controllers/userController");
const {
  getAllUsersService,
  getUserByIdService,
  createNewUserService,
  updateUserService,
  deleteUserService,
  paginatedUsersService,
  upsertUserService,
  bulkUpsertUsersService,
} = require("../../src/services/userService");

const generalResponse = require("../../src/utils/generalResponse");
const { getOkResponse } = require("../../src/utils/response");
const { SUCCESS_MESSAGES } = require("../../src/constants/messages");

jest.mock("../../src/services/userService", () => ({
  getAllUsersService: jest.fn(),
  getUserByIdService: jest.fn(),
  createNewUserService: jest.fn(),
  updateUserService: jest.fn(),
  deleteUserService: jest.fn(),
  paginatedUsersService: jest.fn(),
  upsertUserService: jest.fn(),
  bulkUpsertUsersService: jest.fn(),
}));

jest.mock("../../src/utils/generalResponse", () => jest.fn());

describe("User Controller Tests", () => {
  let req, res, next;

  beforeEach(() => {
    req = { body: {}, params: { id: "1" }, user: { id: "123" } };
    res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    next = jest.fn();
    jest.clearAllMocks();
  });

  test("getUsers should return all users", async () => {
    const usersMock = [{ id: 1, name: "Milan" }];
    getAllUsersService.mockResolvedValue(usersMock);

    await userController.getUsers(req, res, next);

    expect(getAllUsersService).toHaveBeenCalledTimes(1);
    expect(generalResponse).toHaveBeenCalledWith(
      res,
      usersMock,
      getOkResponse(SUCCESS_MESSAGES.USER_FETCHED)
    );
  });

  test("getUserById should return user", async () => {
    const userMock = { id: 1, name: "Milan" };
    getUserByIdService.mockResolvedValue(userMock);

    await userController.getUserById(req, res, next);

    expect(getUserByIdService).toHaveBeenCalledWith("1");
    expect(generalResponse).toHaveBeenCalledWith(
      res,
      userMock,
      getOkResponse(SUCCESS_MESSAGES.USER_FETCHED)
    );
  });

  test("createUser should create a user", async () => {
    const userMock = { id: 1, name: "Milan" };
    createNewUserService.mockResolvedValue(userMock);

    await userController.createUser(req, res, next);

    expect(createNewUserService).toHaveBeenCalledWith(req.body, req.user.id);
    expect(generalResponse).toHaveBeenCalledWith(
      res,
      userMock,
      expect.any(Object) // getCreatedResponse
    );
  });

  test("updateUser should update user", async () => {
    const updatedUser = { id: 1, name: "Updated Milan" };
    updateUserService.mockResolvedValue(updatedUser);

    await userController.updateUser(req, res, next);

    expect(updateUserService).toHaveBeenCalledWith("1", req.body);
    expect(generalResponse).toHaveBeenCalledWith(
      res,
      updatedUser,
      expect.any(Object) // getUpdatedResponse
    );
  });

  test("deleteUser should delete user", async () => {
    deleteUserService.mockResolvedValue(null);

    await userController.deleteUser(req, res, next);

    expect(deleteUserService).toHaveBeenCalledWith("1");
    expect(generalResponse).toHaveBeenCalledWith(
      res,
      null,
      expect.any(Object) // getDeletedResponse
    );
  });

  test("paginatedUsers should return paginated users", async () => {
    const paginatedMock = { users: [{ id: 1 }], total: 1, totalPages: 1, currentPage: 0 };
    paginatedUsersService.mockResolvedValue(paginatedMock);

    await userController.paginatedUsers(req, res, next);

    expect(paginatedUsersService).toHaveBeenCalledWith(req.body);
    expect(generalResponse).toHaveBeenCalledWith(
      res,
      paginatedMock,
      expect.any(Object) // getPaginatedUsers
    );
  });

  test("upsertUser should upsert a user", async () => {
    const upsertMock = { user: { id: 1 }, created: true };
    upsertUserService.mockResolvedValue(upsertMock);

    await userController.upsertUser(req, res, next);

    expect(upsertUserService).toHaveBeenCalledWith(req.body);
    expect(generalResponse).toHaveBeenCalledWith(
      res,
      upsertMock.user,
      expect.any(Object) // getUpsertedResponse
    );
  });

  test("bulkUpsertUsers should bulk upsert users", async () => {
    const bulkMock = [{ user: { id: 1 }, created: true }];
    bulkUpsertUsersService.mockResolvedValue(bulkMock);

    await userController.bulkUpsertUsers(req, res, next);

    expect(bulkUpsertUsersService).toHaveBeenCalledWith(req.body);
    expect(generalResponse).toHaveBeenCalledWith(
      res,
      bulkMock.map(item => ({ ...item, message: expect.any(String) })),
      getOkResponse(SUCCESS_MESSAGES.BULK_UPSERT_COMPLETED)
    );
  });

  test("getUsers should call next on error", async () => {
    const error = new Error("get all users failed");
    getAllUsersService.mockRejectedValue(error);

    await userController.getUsers(req, res, next);

    expect(next).toHaveBeenCalledWith(error);
    expect(generalResponse).not.toHaveBeenCalled();
  })

  test("getUserById should call next on error", async () => {
    const error = new Error("User not found");
    getUserByIdService.mockRejectedValue(error);

    await userController.getUserById(req, res, next);

    expect(next).toHaveBeenCalledWith(error);
    expect(generalResponse).not.toHaveBeenCalled();
  });

  test("createUser should call next on error", async () => {
    const error = new Error("create to user failed");
    createNewUserService.mockRejectedValue(error);

    await userController.createUser(req, res, next);

    expect(next).toHaveBeenCalledWith(error);
    expect(generalResponse).not.toHaveBeenCalled()
  })

  test("updateUser should call next on error", async () => {
    const error = new Error("update user failed");
    updateUserService.mockRejectedValue(error);

    await userController.updateUser(req, res, next);

    expect(next).toHaveBeenCalledWith(error);
    expect(generalResponse).not.toHaveBeenCalledWith()
  })

  test("deleteUser should call next on error", async () => {
    const error = new Error("delete user failed");
    deleteUserService.mockRejectedValue(error);

    await userController.deleteUser(req, res, next);

    expect(next).toHaveBeenCalledWith(error);
    expect(generalResponse).not.toHaveBeenCalledWith()
  })

  test("paginatedUsers should call next on error", async () => {
    const error = new Error("paginatedUsers failed");
    paginatedUsersService.mockRejectedValue(error);

    await userController.paginatedUsers(req, res, next);

    expect(next).toHaveBeenCalledWith(error);
    expect(generalResponse).not.toHaveBeenCalledWith()
  })

  test("upsertUser should call next on error", async () => {
    const error = new Error("upsertUser failed");
    upsertUserService.mockRejectedValue(error);

    await userController.upsertUser(req, res, next);

    expect(next).toHaveBeenCalledWith(error);
    expect(generalResponse).not.toHaveBeenCalledWith()
  })

  test("bulkUpsertUsers should call next on error", async () => {
    const error = new Error("bulkUpsertUsers failed");
    bulkUpsertUsersService.mockRejectedValue(error);

    await userController.bulkUpsertUsers(req, res, next);

    expect(next).toHaveBeenCalledWith(error);
    expect(generalResponse).not.toHaveBeenCalledWith()
  })

});