jest.mock('../../env', () => ({
  REACT_APP_AGORA_APP_TOKEN_DOMAIN: undefined,
}));

jest.mock('axios', () => ({
  get: jest.fn(),
}));

import { fetchRoomCredential } from '../api';

describe('meeting api', () => {
  it('explains the standalone repo env path when the token domain is missing', async () => {
    await expect(
      fetchRoomCredential({
        region: 'CN',
        roomUuid: 'room-uuid',
        userUuid: 'user-uuid',
        role: 1,
      }),
    ).rejects.toThrow(
      'Missing REACT_APP_AGORA_APP_TOKEN_DOMAIN in meeting-app-demo-shell/.env',
    );
  });
});
