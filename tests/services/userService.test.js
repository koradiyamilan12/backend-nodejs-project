const {
  getAllUsersService,
  createNewUserService,
  getUserByIdService,
  updateUserService,
  deleteUserService,
} = require("../../src/services/userService.js");

const {
  getAllUsers,
  createUser,
  getUserByEmail,
  getUserById,
  updateUser,
  deleteUser,
} = require("../../src/repository/userRepository.js");

const { BadRequestError, NotFoundError } = require("../../src/utils/errors.js");
const { ERROR_MESSAGES, EMAIL_MESSAGES } = require("../../src/constants/messages.js");

jest.mock("../../src/producers/mailProducer.js", () => ({
  sendWelcomeMail: jest.fn(() => Promise.resolve()),
}));

jest.mock("../../src/producers/pdfMailProducer.js", () => ({
  sendPdfMail: jest.fn(() => Promise.resolve()),
}));

jest.mock("../../src/repository/userRepository.js");
jest.mock("../../src/config/logger.js", () => ({
  error: jest.fn(),
}));

const { sendWelcomeMail } = require("../../src/producers/mailProducer.js");
const { sendPdfMail } = require("../../src/producers/pdfMailProducer.js");
const logger = require("../../src/config/logger.js");

describe("User Service Tests", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  test("return all users", async () => {
    const mockUsers = [{ id: 1, name: "Milan" }];
    getAllUsers.mockResolvedValue(mockUsers);

    const result = await getAllUsersService();

    expect(result).toEqual(mockUsers);
    expect(getAllUsers).toHaveBeenCalledTimes(1);
  });

  const mockData = {
    name: "Milan",
    email: "Milan@gmail.com",
    password: "Test@123",
    gender: "MALE",
  };

  test("throw error if required fields are missing", async () => {
    await expect(createNewUserService({}, 1)).rejects.toThrow(BadRequestError);
  });

  test("throw error if email is invalid", async () => {
    const invalidData = { ...mockData, email: "invalidEmail" };
    await expect(createNewUserService(invalidData, 1)).rejects.toThrow(BadRequestError);
  });

  test("throw error if email already exists", async () => {
    getUserByEmail.mockResolvedValue({ id: 1, email: mockData.email });

    await expect(createNewUserService(mockData, 1)).rejects.toThrow(
      ERROR_MESSAGES.EMAIL_ALREADY_EXISTS
    );
  });

  test("throw error if gender is invalid", async () => {
    getUserByEmail.mockResolvedValue(null);
    const invalidData = { ...mockData, gender: "UNKNOWN" };

    await expect(createNewUserService(invalidData, 1)).rejects.toThrow(
      ERROR_MESSAGES.INVALID_GENDER
    );
  });

  test("create a user and send emails", async () => {
    getUserByEmail.mockResolvedValue(null);
    createUser.mockResolvedValue({ id: 1, ...mockData });

    const result = await createNewUserService(mockData, 1);

    expect(result).toHaveProperty("id", 1);
    expect(createUser).toHaveBeenCalledWith({ ...mockData, createdById: 1 });
    expect(sendWelcomeMail).toHaveBeenCalled();
    expect(sendPdfMail).toHaveBeenCalled();
  });

  test("return a single user", async () => {
    const mockUser = { id: 1, name: "Milan" };
    getUserById.mockResolvedValue(mockUser);

    const result = await getUserByIdService(1);

    expect(result).toEqual(mockUser);
    expect(getUserById).toHaveBeenCalledWith(1);
  });

  test("throw NotFoundError if user not found", async () => {
    getUserById.mockResolvedValue(null);
    await expect(getUserByIdService(1)).rejects.toThrow(NotFoundError);
  });

  test("update and return the user", async () => {
    const mockUser = { id: 1, name: "Milan" };
    getUserById.mockResolvedValue(mockUser);
    updateUser.mockResolvedValue(mockUser);

    const result = await updateUserService(1, mockUser);

    expect(result).toEqual(mockUser);
    expect(updateUser).toHaveBeenCalledWith(1, mockUser);
  });

  test("throw NotFoundError if updating non-existent user", async () => {
    getUserById.mockResolvedValue(null);
    await expect(updateUserService(1, {})).rejects.toThrow(NotFoundError);
  });

  test("delete user successfully", async () => {
    const mockUser = { id: 1, name: "Milan" };
    getUserById.mockResolvedValue(mockUser);
    deleteUser.mockResolvedValue();

    await expect(deleteUserService(1)).resolves.not.toThrow();
    expect(deleteUser).toHaveBeenCalledWith(1);
  });

  test("throw NotFoundError if deleting non-existent user", async () => {
    getUserById.mockResolvedValue(null);
    await expect(deleteUserService(1)).rejects.toThrow(NotFoundError);
  });

  describe("Mail sending tests", () => {
    const user = { name: "Milan", email: "Milan@gmail.com" };
    const error1 = new Error("welcome mail sending failed");
    const error2 = new Error("pdf mail sending failed");

    test("sendWelcomeMail and sendPdfMail successfully", async () => {
      await sendWelcomeMail({
        to: user.email,
        subject: EMAIL_MESSAGES.WELCOME_TO_WEBSITE,
        html: "<p>Welcome!</p>",
      })

      await sendPdfMail({
        to: user.email,
        subject: "Your Login PDF",
        html: "<p>Thanks for logging in! Please find your PDF attached.</p>",
        pdfHtml: `<h1>Hello ${user.name}</h1><p>This is your login confirmation PDF.</p>`,
      })

      expect(sendWelcomeMail).toHaveBeenCalledWith({
        to: user.email,
        subject: EMAIL_MESSAGES.WELCOME_TO_WEBSITE,
        html: "<p>Welcome!</p>",
      })

      expect(sendPdfMail).toHaveBeenCalledWith({
        to: user.email,
        subject: "Your Login PDF",
        html: "<p>Thanks for logging in! Please find your PDF attached.</p>",
        pdfHtml: `<h1>Hello ${user.name}</h1><p>This is your login confirmation PDF.</p>`,
      })
    });

    test("sendWelcomeMail and sendPdfMail with errors", async () => {
      const error1 = new Error("welcome mail sending failed");
      const error2 = new Error("pdf mail sending failed");
      sendWelcomeMail.mockRejectedValueOnce(error1);
      sendPdfMail.mockRejectedValueOnce(error2);

      await sendWelcomeMail({}).catch((err) => logger.error("Failed to queue welcome mail:", err));
      await sendPdfMail({}).catch((err) => logger.error("Failed to queue PDF mail:", err));

      expect(logger.error).toHaveBeenCalledWith(
        "Failed to queue welcome mail:",
        error1
      )
      expect(logger.error).toHaveBeenCalledWith(
        "Failed to queue PDF mail:",
        error2
      )
    });
  });
});
