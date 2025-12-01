const STATUS = {
  OK: "ok",
  CREATED: "created",
  BAD_REQUEST: "fail",
  NOT_FOUND: "fail",
  ERROR: "error",
};

// ----------------- SUCCESS MESSAGES -----------------
const SUCCESS_MESSAGES = {
  // User
  USER_FETCHED: "User(s) fetched successfully",
  USER_CREATED: "User created successfully",
  USER_UPDATED: "User updated successfully",
  USER_DELETED: "User deleted successfully",
  USER_PAGINATED: "Paginated users fetched successfully",
  BULK_UPSERT_COMPLETED: "Bulk upsert completed successfully",

  // Auth
  LOGIN_ATTEMPTS_UPDATED: "Max login attempts updated successfully",
  LOGIN_SUCCESS: "Login successful",
  UNBLOCK_SUCCESS: "User unblocked successfully",
  TOKEN_VALID: "Token is valid",

  SIGNUP_SUCCESSFUL: "Signup successful",

  // Menu
  MENU_CREATED: "Menu created successfully",
  MENU_FETCHED: "Menu(s) fetched successfully",
  MENU_UPDATED: "Menu updated successfully",
  MENU_DELETED: "Menu deleted successfully",
  MENU_PAGINATED: "Paginated menus fetched successfully",

  // Session
  SESSION_FETCHED: "Session(s) fetched successfully",
  SESSION_CREATED: "Session created successfully",
  SESSION_UPDATED: "Session updated successfully",
  SESSION_DELETED: "Session deleted successfully",

  // Files / Documents
  FILE_UPLOADED: "File uploaded successfully",
  PDF_READ_SUCCESS: "PDF read successfully",
  EXCEL_READ_SUCCESS: "Excel read successfully",
  PDF_WRITE_SUCCESS: "PDF generated successfully",
  EXCEL_WRITE_SUCCESS: "Excel generated successfully",
  EXCEL_VALIDATION_SUCCESS: "Excel validated successfully",

  // Generic
  OPERATION_SUCCESS: "Operation completed successfully",
  WELCOME_TO_WEBSITE: "Welcome to Our Website!",
  LOGOUT_SUCCESS: "Logout successfully",

  // product
  PRODUCT_FETCHED: "Product fetched successfully",
  PRODUCTS_FETCHED: "Products fetched successfully",
  PRODUCT_CREATED: "Product created successfully",
  PRODUCT_UPDATED: "Product updated successfully",
  PRODUCT_DELETED: "Product deleted successfully",

  API_REQUEST_SUCCESS: "API request successful",

  // conversation and message
  CONVERSATION_FETCHED: "Conversation(s) fetched successfully.",
  CONVERSATION_CREATED: "Conversation created successfully.",
  CONVERSATION_DELETED: "Conversation deleted successfully.",
  MESSAGE_FETCHED: "Message(s) fetched successfully.",
  MESSAGE_CREATED: "Message created successfully.",

  // aws
  AWS_FILE_UPLOAD_SUCCESS: "aws file upload successfully",
  AWS_FILE_RETRIEVE_SUCCESS: "aws file fetched successfully",
  AWS_FILE_DELETE_SUCCESS: "aws file delete successfully",
};

const EMAIL_MESSAGES = {
  WELCOME_TO_WEBSITE: "Welcome to Our Website!",
  YOUR_LOGIN_MESSAGE: "Your Login PDF",
};

const EMAIL_ERROR = {
  FAILED_TO_QUEUE_WELCOME_MAIL: "Failed to queue welcome mail:",
};

// ----------------- ERROR MESSAGES -----------------
const ERROR_MESSAGES = {
  // User
  USER_NOT_FOUND: "User not found",
  USER_ALREADY_EXISTS: "User already exists",
  USER_ALREADY_DELETED: "User already deleted",
  USER_ID_REQUIRED: "User ID is required",

  // Auth / Security
  ACCOUNT_LOCKED: "Account is locked due to too many failed login attempts",
  INVALID_CREDENTIALS: "Invalid credentials",
  UNAUTHORIZED: "Unauthorized access",
  FORBIDDEN: "Access forbidden",
  ALREADY_UNBLOCKED: "User is already unblocked",
  EMAIL_REQUIRED: "Email is required",
  PASSWORD_REQUIRED: "Password is required",
  TOKEN_REQUIRED: "Token is required",
  TOKEN_INVALID: "Invalid token",
  TOKEN_EXPIRED: "Token has expired",
  INVALID_NUMBER: "Invalid number",

  // Menu
  MENU_NOT_FOUND: "Menu not found",

  // Session
  INVALID_ID: "Invalid or missing session ID.",
  SESSION_NOT_FOUND: "Session not found.",
  // USER_ID_REQUIRED: 'User ID is required.',

  // Validation
  ALL_FIELDS_REQUIRED: "All fields are required.",
  INVALID_EMAIL_FORMAT: "Invalid email format.",
  EMAIL_ALREADY_EXISTS: "Email already exists",
  INVALID_GENDER: "Invalid gender",
  INVALID_ARRAY_DATA_FORMAT: "Invalid users data. Must be an array.",
  INVALID_OBJECT_DATA_FORMAT: "Invalid users data. Must be an object.",
  INVALID_EXCEL_HEADER: "Invalid Excel header format",
  NO_EXCEL_DATA: "No data found in Excel",
  ROW_DATA_MISSING: "Missing data in row",

  // File / Document
  FILE_NOT_UPLOADED: "No file uploaded",
  INVALID_FILE_FORMAT: "Invalid file format",
  PDF_READ_ERROR: "Failed to read PDF",
  EXCEL_READ_ERROR: "Failed to read Excel",
  PDF_WRITE_ERROR: "Failed to write PDF",
  EXCEL_WRITE_ERROR: "Failed to write Excel",
  ONLY_PDF_FILES: "Only PDF files are allowed",
  ONLY_EXCEL_FILES: "Only Excel files are allowed",

  // Email
  EMAIL_SEND_ERROR: "Failed to send email",
  INVALID_EMAIL: "Invalid email address",
  SUBJECT_REQUIRED: "Email subject is required",
  BODY_REQUIRED: "Email body is required",
  ONLY_ADMIN_UNBLOCK: "Only admin can unblock user",

  // Generic
  BAD_REQUEST: "Invalid request data",
  SERVER_ERROR: "Internal server error",

  INVALID_METHOD: "Invalid method. Allowed: GET, POST, PUT, DELETE",
  THIRDPARTY_ERROR: "Third party API error",
  URL_REQUIRED: "URL is required and must be a string",
  REQUEST_CONFIG_ERROR: "Request config must be an object",

  CONVERSATION_NOT_FOUND: "Conversation not found.",
  MESSAGE_NOT_FOUND: "Message not found.",
  CONVERSATION_CREATION_FAILED: "Failed to create conversation.",
  MESSAGE_CREATION_FAILED: "Failed to create message.",
  CONVERSATION_DELETION_FAILED: "Failed to delete conversation.",
  CONVERSATION_ID_REQUIRED: "Conversation ID is required.",
  INVALID_CONVERSATION_DATA: "Invalid conversation data. Name and participants are required.",
  // ALL_FIELDS_REQUIRED: 'All fields (conversationId, senderId, content) are required.',
  INTERNAL_SERVER_ERROR: "Internal server error.",

  MISSING_AUTHORIZATION_CODE: "Missing authorization code",
  FAILED_TO_OBTAIN_ACCESS_TOKEN: "Failed to obtain access token",

  INVALID_AUTH_TYPE: "Invalid auth type",
  INVALID_LOGIN_TYPE: "Invalid login type",
  INVALID_CALLBACK_TYPE: "Invalid callback type",

  SIGNUP_TYPE_REQUIRED: "signupType is required",
  MISSING_GOOGLE_AUTH_CODE: "Missing Google authorization code",
  FAILED_TO_OBTAIN_GOOGLE_ACCESS_TOKEN: "Failed to obtain Google access token",

  GOOGLE_ACCOUNT_NOT_EMAIL: "Google account no email",

  AWS_UPLOAD_ERROR: "AWS file upload error",
  FILE_AND_FILE_NAME_REQUIRED: "file and filename is required",
  INVALID_FILE_NAME: "invalid file name",
  FILE_NOT_FOUND: "File not found in database.",
  AWS_INVALID_FILE_URL: "Invalid file URL",
  AWS_FILE_DELETE_ERROR: "aws file delete error",
};

const RMQ = {
  MAIL_QUEUE: "mail_queue",
  ORDER_QUEUE: "order_queue",
};

module.exports = {
  STATUS,
  SUCCESS_MESSAGES,
  ERROR_MESSAGES,
  EMAIL_MESSAGES,
  RMQ,
  EMAIL_ERROR,
};
