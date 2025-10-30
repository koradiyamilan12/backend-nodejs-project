const bcrypt = require("bcrypt");
const { User, sequelize } = require("../../src/models");

jest.mock("bcrypt");
jest.mock("../../src/config/logger");
jest.mock("../../src/models", () => ({
  User: {
    findAll: jest.fn(),
    findOne: jest.fn(),
    findAndCountAll: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    upsert: jest.fn(),
    bulkCreate: jest.fn(),
  },
  Menu: {},
  sequelize: {
    transaction: jest.fn(() => ({
      commit: jest.fn(),
      rollback: jest.fn(),
      LOCK: { SHARE: "SHARE" },
    })),
    literal: jest.fn((v) => v),
  },
}));

const {
  getAllUsers,
  createUser,
  getUserById,
  getUserByEmail,
  updateUser,
  deleteUser,
  paginatedUsersRepo,
  upsertUserRepo,
  bulkUpsertUsersRepo,
} = require("../../src/repository/userRepository");

describe("User Repository", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("should get all non-deleted users", async () => {
    const mockUsers = [{ id: 1, name: "test" }];
    User.findAll.mockResolvedValue(mockUsers);

    const result = await getAllUsers();
    expect(User.findAll).toHaveBeenCalledWith(
      expect.objectContaining({ where: { isDeleted: false } })
    );
    expect(result).toEqual(mockUsers);
  });

  test("should create a new user", async () => {
    const data = { name: "test" };
    const mockUser = { id: 1, name: "test" };
    User.create.mockResolvedValue(mockUser);

    const result = await createUser(data);
    expect(User.create).toHaveBeenCalledWith(data);
    expect(result).toEqual(mockUser);
  });

  test("should get user by ID", async () => {
    const mockUser = { id: 1, name: "test" };
    User.findOne.mockResolvedValue(mockUser);

    const result = await getUserById(1);
    expect(User.findOne).toHaveBeenCalledWith(
      expect.objectContaining({ where: { isDeleted: false, id: 1 } })
    );
    expect(result).toEqual(mockUser);
  });

  test("should get user by email", async () => {
    const mockUser = { email: "test@test.com" };
    User.findOne.mockResolvedValue(mockUser);

    const result = await getUserByEmail("test@test.com");
    expect(User.findOne).toHaveBeenCalledWith(
      expect.objectContaining({ where: { email: "test@test.com", isDeleted: false } })
    );
    expect(result).toEqual(mockUser);
  });

  test("update user and return updated user", async () => {
    const mockUpdatedUser = { id: 1, name: "Updated" };
    User.update.mockResolvedValue([1, [mockUpdatedUser]]);

    const result = await updateUser(1, { name: "Updated" });
    expect(User.update).toHaveBeenCalledWith(
      { name: "Updated" },
      expect.objectContaining({ where: { id: 1 }, returning: true })
    );
    expect(result).toEqual(mockUpdatedUser);
  });

  test("should mark user as deleted", async () => {
    User.update.mockResolvedValue([1]);
    await deleteUser(1);
    expect(User.update).toHaveBeenCalledWith(
      { isDeleted: true },
      { where: { id: 1 } }
    );
  });

  test("return paginated users", async () => {
    User.findAndCountAll.mockResolvedValue({
      count: 2,
      rows: [{ id: 1 }, { id: 2 }],
    });

    const result = await paginatedUsersRepo({
      filter: { search: "test" },
      sort: { sortBy: "name", orderBy: "DESC" },
      page: { pageLimit: 2, pageNumber: 1 },
    });

    expect(User.findAndCountAll).toHaveBeenCalled();
    expect(result).toEqual(
      expect.objectContaining({
        total: 2,
        totalPages: 1,
        users: [{ id: 1 }, { id: 2 }],
      })
    );
  });

  test("should upsert user and detect created flag", async () => {
    const mockUser = {
      email: "test@test.com",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    User.upsert.mockResolvedValue(true);
    User.findOne.mockResolvedValue(mockUser);

    const result = await upsertUserRepo({ email: "test@test.com" });

    expect(User.upsert).toHaveBeenCalled();
    expect(result).toEqual(
      expect.objectContaining({ user: mockUser, created: true })
    );
  });

  test("perform bulk upsert successfully", async () => {
    const t = { commit: jest.fn(), rollback: jest.fn(), LOCK: { SHARE: "SHARE" } };
    sequelize.transaction.mockResolvedValue(t);
    bcrypt.hash.mockResolvedValue("hashedPass");

    User.findAll
      .mockResolvedValue([{ email: "test@test.com", isDeleted: false }])
      .mockResolvedValueOnce([]);

    User.bulkCreate.mockResolvedValue();
    User.findAll.mockResolvedValue([
      {
        email: "test@test.com",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);

    const result = await bulkUpsertUsersRepo([
      { email: "test@test.com", password: "123" },
    ]);

    expect(result).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          user: expect.objectContaining({ email: "test@test.com" }),
        }),
      ])
    );
  });

  test("return empty array if invalid input passed to bulkUpsertUsersRepo", async () => {
    const result = await bulkUpsertUsersRepo([]);
    expect(result).toEqual([]);
  });
});
