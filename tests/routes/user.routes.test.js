const request = require("supertest");
const express = require("express");
const userRoutes = require("../../src/routes/user.routes");
const userController = require("../../src/controllers/userController");

jest.mock("../../src/middlewares/authMiddleware", () => jest.fn((req, res, next) => next()));

jest.mock("../../src/controllers/userController", () => ({
  createUser: jest.fn((req, res) => res.status(201).json({ message: "User created" })),
  getUsers: jest.fn((req, res) => res.status(200).json([{ id: 1, name: "Test User" }])),
  getUserById: jest.fn((req, res) => res.status(200).json({ id: req.params.id, name: "Test User" })),
  updateUser: jest.fn((req, res) => res.status(200).json({ message: "User updated" })),
  deleteUser: jest.fn((req, res) => res.status(200).json({ message: "User deleted" })),
  paginatedUsers: jest.fn((req, res) => res.status(200).json({ page: 1, data: [] })),
  upsertUser: jest.fn((req, res) => res.status(200).json({ message: "User upserted" })),
  bulkUpsertUsers: jest.fn((req, res) => res.status(200).json({ message: "Bulk upsert done" })),
}));

const app = express();
app.use(express.json());
app.use("/users", userRoutes);

describe("User Routes", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("GET /users should call getUsers controller", async () => {
    const res = await request(app).get("/users");
    expect(res.statusCode).toBe(200);
    expect(userController.getUsers).toHaveBeenCalled();
  });

  test("GET /users/:id should call getUserById controller", async () => {
    const res = await request(app).get("/users/1");
    expect(res.statusCode).toBe(200);
    expect(userController.getUserById).toHaveBeenCalledWith(
      expect.objectContaining({ params: { id: "1" } }),
      expect.any(Object)
    );
  });

  test("POST /users should call createUser controller", async () => {
    const res = await request(app).post("/users").send({ name: "John" });
    expect(res.statusCode).toBe(201);
    expect(userController.createUser).toHaveBeenCalled();
  });

  test("PUT /users/:id should call updateUser controller", async () => {
    const res = await request(app).put("/users/1").send({ name: "Updated" });
    expect(res.statusCode).toBe(200);
    expect(userController.updateUser).toHaveBeenCalled();
  });

  test("DELETE /users/:id should call deleteUser controller", async () => {
    const res = await request(app).delete("/users/1");
    expect(res.statusCode).toBe(200);
    expect(userController.deleteUser).toHaveBeenCalled();
  });

  test("POST /users/filter should call paginatedUsers controller", async () => {
    const res = await request(app).post("/users/filter").send({ page: 1 });
    expect(res.statusCode).toBe(200);
    expect(userController.paginatedUsers).toHaveBeenCalled();
  });

  test("PUT /users/upsert should call upsertUser controller", async () => {
    const res = await request(app).put("/users/upsert").send({ id: 1, name: "Upserted" });
    expect(res.statusCode).toBe(200);
    expect(userController.upsertUser).toHaveBeenCalled();
  });

  test("PUT /users/bulk-upsert should call bulkUpsertUsers controller", async () => {
    const res = await request(app).put("/users/bulk-upsert").send([{ id: 1 }, { id: 2 }]);
    expect(res.statusCode).toBe(200);
    expect(userController.bulkUpsertUsers).toHaveBeenCalled();
  });
});
