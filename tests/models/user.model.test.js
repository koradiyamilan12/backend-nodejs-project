const { beforeCreateHook, beforeUpdateHook } = require('../../src/hooks/userHooks');
const { hashPassword } = require('../../src/utils/hashPassword');

jest.mock('../../src/utils/hashPassword', () => ({
  hashPassword: jest.fn(),
}));  

describe('User Hooks', () => {
  beforeEach(() => jest.clearAllMocks());

  test('beforeCreateHook hashes password', async () => {
    const user = { password: 'plain' };
    hashPassword.mockResolvedValue('hashed');

    await beforeCreateHook(user);

    expect(hashPassword).toHaveBeenCalledWith('plain');
    expect(user.password).toBe('hashed');
  });

  test('beforeUpdateHook hashes password if changed', async () => {
    const user = { password: 'old', changed: (f) => f === 'password' };
    hashPassword.mockResolvedValue('new');

    await beforeUpdateHook(user);

    expect(hashPassword).toHaveBeenCalledWith('old');
    expect(user.password).toBe('new');
  });

  test('beforeUpdateHook skips if password not changed', async () => {
    const user = { password: 'same', changed: () => false };
    await beforeUpdateHook(user);

    expect(hashPassword).not.toHaveBeenCalled();
  });
});