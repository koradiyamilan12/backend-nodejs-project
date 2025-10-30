const { BadRequestError, ForbiddenError } = require("../utils/errors");
const { ERROR_MESSAGES, EMAIL_MESSAGES } = require("../constants/messages");
const { getUserByEmail, updateUser, unblockUserRepo, createUser } = require("../repository/authRepository");
const { getConfigValue } = require("./config.service");
const { comparePassword } = require("../utils/hashPassword");
const { generateToken } = require("../utils/jwt");
const { createSession, getSessionById, logoutSession } = require("../repository/sessionRepository");
const { sendWelcomeMail } = require("../producers/mailProducer");
const welcomeEmail = require("../views/emails/welcomeEmail");
const schedule = require("node-schedule");
const logger = require("../config/logger");
const axios = require("axios");
const loginTypeEnum = require("../enums/loginTypeEnum");
const signupTypes = require("../enums/signupTypes");
// const { sendPdfMail } = require("../producers/pdfMailProducer");

const loginService = async ({ email, password }) => {

  if (!email || !password) throw new BadRequestError(ERROR_MESSAGES.ALL_FIELDS_REQUIRED);

  const user = await getUserByEmail(email);
  if (!user) throw new BadRequestError(ERROR_MESSAGES.INVALID_CREDENTIALS);

  const maxAttempts = Number(await getConfigValue("MAX_LOGIN_ATTEMPTS")) || 5;
  if (user.attempts >= maxAttempts) throw new BadRequestError(ERROR_MESSAGES.ACCOUNT_LOCKED);

  const isMatch = await comparePassword(password, user.password);
  if (!isMatch) {
    await updateUser(user.id, { attempts: user.attempts + 1 });
    throw new BadRequestError(ERROR_MESSAGES.INVALID_CREDENTIALS);
  }

  const unblockTime = new Date(Date.now() + 1 * 60 * 1000);

  schedule.scheduleJob(unblockTime, async () => {
    await updateUser(user.id, { attempts: 0 });
    // logger.info(`User ${user.email} unblocked automatically after 1 minutes`);
  });

  await updateUser(user.id, { attempts: 0 });

  const expiresInHours = Number(process.env.SESSION_EXPIRE_HOURS) || 24;
  const expiresAt = new Date(Date.now() + expiresInHours * 3600 * 1000);
  const token = generateToken(
    {
      id: user.id,
      role: user.role
    },
    {
      expiresIn: expiresInHours * 3600
    }
  );

  const session = await createSession(user.id, expiresAt);

  // Queue emails asynchronously
  setImmediate(() => {
    sendWelcomeMail({
      to: user.email,
      subject: EMAIL_MESSAGES.WELCOME_TO_WEBSITE,
      html: welcomeEmail({ name: user.name }),
    }).catch((err) => logger.error("Failed to queue welcome mail: %o", err));

    // sendPdfMail({
    //   to: user.email,
    //   subject: "Your Login PDF",
    //   html: "<p>Thanks for logging in! Please find your PDF attached.</p>",
    //   pdfHtml: `<h1>Hello ${user.name}</h1><p>This is your login confirmation PDF.</p>`,
    // }).catch((err) => logger.error("Failed to queue PDF mail:", err));

  });

  return { user, token, sessionId: session.id };
};

const logoutService = async (sessionId) => {
  if (!sessionId) throw new BadRequestError(ERROR_MESSAGES.ALL_FIELDS_REQUIRED);

  const session = await getSessionById(sessionId);
  if (!session) throw new BadRequestError(ERROR_MESSAGES.SESSION_NOT_FOUND);

  await logoutSession(sessionId,
    {
      isActive: false,
      logoutAt: new Date()
    });
  return { data: null };
};

const unblockUserService = async ({ id, currentUser }) => {
  if (!id) throw new BadRequestError(ERROR_MESSAGES.ALL_FIELDS_REQUIRED);
  if (currentUser.role !== "admin") throw new ForbiddenError(ERROR_MESSAGES.ONLY_ADMIN_UNBLOCK);

  const user = await unblockUserRepo(id);
  if (!user) throw new BadRequestError(ERROR_MESSAGES.ALREADY_UNBLOCKED);

  return user;
};

const CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const REDIRECT_URI = process.env.GOOGLE_REDIRECT_URI;
const FRONTEND_REDIRECT_URL = process.env.FRONTEND_REDIRECT_URL || "/callback.html";

const googleLoginService = () => {
  return `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(
    CLIENT_ID
  )}&redirect_uri=${encodeURIComponent(
    REDIRECT_URI
  )}&response_type=code&scope=${encodeURIComponent(
    "profile email"
  )}&access_type=offline&prompt=consent`;
};

const googleLoginCallbackService = async (code) => {
  try {
    if (!code) throw new BadRequestError(ERROR_MESSAGES.MISSING_AUTHORIZATION_CODE);

    // code for access token
    const tokenBody = new URLSearchParams({
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      code,
      redirect_uri: REDIRECT_URI,
      grant_type: "authorization_code",
    }).toString();

    const { data: tokenData } = await axios.post(
      "https://oauth2.googleapis.com/token",
      tokenBody,
      {
        headers: { "Content-Type": "application/x-www-form-urlencoded" }
      }
    );

    const { access_token } = tokenData;
    if (!access_token) throw new BadRequestError(ERROR_MESSAGES.FAILED_TO_OBTAIN_ACCESS_TOKEN);

    // Get user profile
    const { data: profile } = await axios.get(
      "https://www.googleapis.com/oauth2/v1/userinfo?alt=json",
      {
        headers: { Authorization: `Bearer ${access_token}` }
      }
    );

    logger.info("Google profile: %o", JSON.stringify(profile));

    const email = profile?.email;
    if (!email) return `${FRONTEND_REDIRECT_URL}?error=missing_email`;

    // Check user in DB or create new one
    const user = await getUserByEmail(email);

    // Google profile: '{
    //     "id":"106735997403282091179",
    //     "email":"milankoradiya.work@gmail.com",
    //     "verified_email":true,
    //     "name":"Milan Koradiya",
    //     "given_name":"Milan",
    //     "family_name":"Koradiya",
    //     "picture":"https://lh3.googleusercontent.com/a/ACg8ocLJGU5lqAsybLfFGHwyDKSKD2FiYCD5UfaCDQDbvP0fCIENSw=s96-c"
    // }

    if (!user) {
      let password = Math.random().toString(36).slice(-8);

      await createUser({
        name: profile?.name,
        email: profile?.email,
        password: password,
        gender: 'MALE',
        providedBy: 'GOOGLE'
      });
      logger.info(`New Google user created: ${email}`);
    }
    // logger.info('Google user login: %o', password);

    // Generate session + token
    const expiresInHours = Number(process.env.SESSION_EXPIRE_HOURS) || 24;
    const expiresAt = new Date(Date.now() + expiresInHours * 3600 * 1000);

    const token = generateToken(
      {
        id: user?.id,
        role: user?.role
      },
      {
        expiresIn: expiresInHours * 3600
      }
    );

    const session = await createSession(user.id, expiresAt);

    // Redirect to frontend
    return `${FRONTEND_REDIRECT_URL}?token=${encodeURIComponent(
      token
    )}&sessionId=${encodeURIComponent(session.id)}`;
  } catch (err) {
    logger.error("Google OAuth failed: %o", err);
    return `${FRONTEND_REDIRECT_URL}?error=oauth_failed`;
  }
};

const FACEBOOK_CLIENT_ID = process.env.FACEBOOK_CLIENT_ID;
const FACEBOOK_CLIENT_SECRET = process.env.FACEBOOK_CLIENT_SECRET;
const FACEBOOK_REDIRECT_URI = process.env.FACEBOOK_REDIRECT_URI;

const facebookLoginService = () => {
  const fbAuthUrl = `https://www.facebook.com/v18.0/dialog/oauth?client_id=${encodeURIComponent(
    FACEBOOK_CLIENT_ID
  )}&redirect_uri=${encodeURIComponent(
    FACEBOOK_REDIRECT_URI
  )}&scope=${encodeURIComponent("email,public_profile")}&response_type=code`;
  return fbAuthUrl;
};

const facebookLoginCallbackService = async (code) => {
  try {
    if (!code) throw new BadRequestError(ERROR_MESSAGES.MISSING_AUTHORIZATION_CODE);

    // Exchange code for access token
    const tokenUrl = `https://graph.facebook.com/v18.0/oauth/access_token?client_id=${FACEBOOK_CLIENT_ID}&redirect_uri=${FACEBOOK_REDIRECT_URI}&client_secret=${FACEBOOK_CLIENT_SECRET}&code=${code}`;

    const { data: tokenData } = await axios.get(tokenUrl);
    const { access_token } = tokenData;

    if (!access_token) throw new BadRequestError(ERROR_MESSAGES.FAILED_TO_OBTAIN_ACCESS_TOKEN);

    // Fetch user profile
    const { data: profile } = await axios.get(
      `https://graph.facebook.com/me?fields=id,name,email,picture.type(large)&access_token=${access_token}`
    );

    logger.info("Facebook profile: %o", JSON.stringify(profile));

    const email = profile?.email;
    if (!email) {
      return `${FRONTEND_REDIRECT_URL}?status=error&message=missing_email`;
    }

    //  Facebook profile: '{
    //  "id":"122099650755091641",
    //  "name":"Test Id",
    //  "email":"t97245805@gmail.com",
    //  "picture":{"data":{"height":200,"is_silhouette":true,"url":"https://scontent.fjga1-1.fna.fbcdn.net/v/t1.30497-1/84628273_176159830277856_972693363922829312_n.jpg?stp=c379.0.1290.1290a_dst-jpg_s200x200_tt6&_nc_cat=1&ccb=1-7&_nc_sid=7565cd&_nc_ohc=kErnloYxA2sQ7kNvwHd9FIk&_nc_oc=AdkyEZ7f_4VaXLymlEX_i8X-8_oBB3F5JhBur7tgXTkTTgM9Q64dxbGqBz60tQHc9GPaCVEyKlg4cpueCZvKt0nv&_nc_zt=24&_nc_ht=scontent.fjga1-1.fna&edm=AP4hL3IEAAAA&oh=00_AfcAN7b2XvfrcJw049U5kVMRzOgFyLX5qPafOxRIhGbYRw&oe=6927DED9","width":200}}}'

    // Check if user exists
    let user = await getUserByEmail(email);
    if (!user) {
      const randomPassword = Math.random().toString(36).slice(-8);
      user = await createUser({
        name: profile.name,
        email,
        password: randomPassword,
        gender: "MALE",
        providedBy: 'FACEBOOK'
      });
      logger.info(`New Facebook user created: ${email}`);
    }

    // Generate JWT & Session
    const expiresInHours = Number(process.env.SESSION_EXPIRE_HOURS) || 24;
    const expiresAt = new Date(Date.now() + expiresInHours * 3600 * 1000);
    const token = generateToken(
      { id: user.id, role: user.role },
      { expiresIn: expiresInHours * 3600 }
    );
    const session = await createSession(user.id, expiresAt);

    // Redirect with token/session to frontend
    return `${FRONTEND_REDIRECT_URL}?status=success&token=${encodeURIComponent(
      token
    )}&sessionId=${encodeURIComponent(session.id)}`;
  } catch (err) {
    logger.error("Facebook OAuth failed: %o", err);
    return `${FRONTEND_REDIRECT_URL}?status=error&message=oauth_failed`;
  }
};

const allTypesSignupService = async ({ name, email, password, gender, code, signupType }) => {
  if (!signupType) throw new BadRequestError(ERROR_MESSAGES.SIGNUP_TYPE_REQUIRED);

  let user = null;

  // NORMAL SIGNUP
  if (signupType === signupTypes.NORMAL) {
    if (!name || !email || !password)
      throw new BadRequestError(ERROR_MESSAGES.ALL_FIELDS_REQUIRED);

    const existingUser = await getUserByEmail(email);
    if (existingUser)
      throw new BadRequestError(ERROR_MESSAGES.EMAIL_ALREADY_EXISTS);

    user = await createUser({
      name,
      email,
      password,
      gender,
      providedBy: signupTypes.NORMAL,
    });
  }

  // GOOGLE SIGNUP
  else if (signupType === signupTypes.GOOGLE) {
    if (!code) throw new BadRequestError(ERROR_MESSAGES.MISSING_GOOGLE_AUTH_CODE);

    const tokenRes = await axios.post(
      "https://oauth2.googleapis.com/token",
      new URLSearchParams({
        client_id: GOOGLE_CLIENT_ID,
        client_secret: GOOGLE_CLIENT_SECRET,
        code,
        redirect_uri: GOOGLE_REDIRECT_URI,
        grant_type: "authorization_code",
      }),
      { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
    );

    const { access_token } = tokenRes.data;
    if (!access_token)
      throw new BadRequestError(ERROR_MESSAGES.FAILED_TO_OBTAIN_GOOGLE_ACCESS_TOKEN);

    const { data: profile } = await axios.get(
      "https://www.googleapis.com/oauth2/v1/userinfo?alt=json",
      { headers: { Authorization: `Bearer ${access_token}` } }
    );

    if (!profile.email)
      throw new BadRequestError(ERROR_MESSAGES.GOOGLE_ACCOUNT_NOT_EMAIL);

    const existingUser = await getUserByEmail(profile.email);
    if (existingUser)
      throw new BadRequestError(ERROR_MESSAGES.EMAIL_ALREADY_EXISTS);

    user = await createUser({
      name: profile.name,
      email: profile.email,
      password: Math.random().toString(36).slice(-8),
      gender: gender || "MALE",
      providedBy: signupTypes.GOOGLE,
    });
  }

  // FACEBOOK SIGNUP
  else if (signupType === signupTypes.FACEBOOK) {
    if (!code) throw new BadRequestError("Missing Facebook authorization code");

    const tokenUrl = `https://graph.facebook.com/v18.0/oauth/access_token?client_id=${FACEBOOK_CLIENT_ID}&redirect_uri=${FACEBOOK_REDIRECT_URI}&client_secret=${FACEBOOK_CLIENT_SECRET}&code=${code}`;
    const { data: tokenData } = await axios.get(tokenUrl);
    const { access_token } = tokenData;

    if (!access_token)
      throw new BadRequestError("Failed to obtain Facebook access token");

    const { data: profile } = await axios.get(
      `https://graph.facebook.com/me?fields=id,name,email,picture.type(large)&access_token=${access_token}`
    );

    if (!profile.email)
      throw new BadRequestError("Facebook account no email");

    const existingUser = await getUserByEmail(profile.email);
    if (existingUser)
      throw new BadRequestError(ERROR_MESSAGES.EMAIL_ALREADY_EXISTS);

    user = await createUser({
      name: profile.name,
      email: profile.email,
      password: Math.random().toString(36).slice(-8),
      gender: gender || "MALE",
      providedBy: signupTypes.FACEBOOK,
    });
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    providedBy: user.providedBy,
  };
};

const alltypesLoginService = async ({ email, password, code, loginType }) => {
  if (!loginType) throw new BadRequestError("loginType is required");

  let user = null;

  // NORMAL LOGIN
  if (loginType === loginTypeEnum.NORMAL) {
    if (!email || !password)
      throw new BadRequestError(ERROR_MESSAGES.ALL_FIELDS_REQUIRED);

    user = await getUserByEmail(email);
    if (!user)
      throw new BadRequestError(ERROR_MESSAGES.USER_NOT_FOUND);

    const isMatch = await comparePassword(password, user.password);
    if (!isMatch)
      throw new BadRequestError(ERROR_MESSAGES.INVALID_CREDENTIALS);
  }

  // GOOGLE LOGIN
  else if (loginType === loginTypeEnum.GOOGLE) {
    if (!code)
      throw new BadRequestError("Missing Google authorization code");

    const tokenRes = await axios.post(
      "https://oauth2.googleapis.com/token",
      new URLSearchParams({
        client_id: GOOGLE_CLIENT_ID,
        client_secret: GOOGLE_CLIENT_SECRET,
        code,
        redirect_uri: GOOGLE_REDIRECT_URI,
        grant_type: "authorization_code",
      }),
      { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
    );

    const { access_token } = tokenRes.data;
    if (!access_token)
      throw new BadRequestError("Failed to obtain Google access token");

    const { data: profile } = await axios.get(
      "https://www.googleapis.com/oauth2/v1/userinfo?alt=json",
      { headers: { Authorization: `Bearer ${access_token}` } }
    );

    if (!profile.email)
      throw new BadRequestError("Google account has no email");

    user = await getUserByEmail(profile.email);
    if (!user)
      throw new BadRequestError(ERROR_MESSAGES.USER_NOT_FOUND);
  }

  // FACEBOOK LOGIN
  else if (loginType === loginTypeEnum.FACEBOOK) {
    if (!code)
      throw new BadRequestError("Missing Facebook authorization code");

    const tokenUrl = `https://graph.facebook.com/v18.0/oauth/access_token?client_id=${FACEBOOK_CLIENT_ID}&redirect_uri=${FACEBOOK_REDIRECT_URI}&client_secret=${FACEBOOK_CLIENT_SECRET}&code=${code}`;
    const { data: tokenData } = await axios.get(tokenUrl);
    const { access_token } = tokenData;

    if (!access_token)
      throw new BadRequestError("Failed to obtain Facebook access token");

    const { data: profile } = await axios.get(
      `https://graph.facebook.com/me?fields=id,name,email,picture.type(large)&access_token=${access_token}`
    );

    if (!profile.email)
      throw new BadRequestError("Facebook account has no email");

    user = await getUserByEmail(profile.email);
    if (!user)
      throw new BadRequestError(ERROR_MESSAGES.USER_NOT_FOUND);
  }

  // JWT SESSION
  const expiresInHours = Number(process.env.SESSION_EXPIRE_HOURS) || 24;
  const expiresAt = new Date(Date.now() + expiresInHours * 3600 * 1000);

  const token = generateToken(
    { id: user.id, email: user.email, role: user.role },
    { expiresIn: expiresInHours * 3600 }
  );

  const session = await createSession(user.id, expiresAt);

  return {
    token,
    sessionId: session.id,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      providedBy: user.providedBy,
    },
  };
};

module.exports = {
  loginService,
  logoutService,
  unblockUserService,
  googleLoginService,
  googleLoginCallbackService,
  facebookLoginService,
  facebookLoginCallbackService,
  allTypesSignupService,
  alltypesLoginService
};
