import { buildMeetingLaunchConfig, buildShareUrl, resolveEnvironmentSummary } from '../launch-config';
import { deriveInitialMeetingFormState } from '../storage';
import { MEETING_SCENE_TYPE, MeetingLaunchConfig } from '../types';

jest.mock('../../env', () => ({
  REACT_APP_AGORA_APP_ID: undefined,
  REACT_APP_AGORA_APP_SDK_DOMAIN: undefined,
}));

const SCENE_TYPE = MEETING_SCENE_TYPE;

describe('meeting launch config helpers', () => {
  it('derives initial form state with launch args overriding saved config', () => {
    const saved: MeetingLaunchConfig = {
      appId: 'saved-app-id',
      sdkDomain: 'https://sdk.example.com',
      userUuid: 'saved-user-uuid',
      userName: 'saved-user',
      roomUuid: 'saved-room-uuid',
      roomName: 'saved-room',
      roomType: SCENE_TYPE,
      sceneType: SCENE_TYPE,
      roleType: 1,
      region: 'CN',
      language: 'zh',
      duration: 5400,
      latencyLevel: 2,
      rtmToken: 'saved-token',
      shareUrl: 'https://example.com',
    };

    const form = deriveInitialMeetingFormState({
      saved,
      launchArgs: {
        roomName: 'launch-room',
        userName: 'launch-user',
        roleType: '2',
        region: 'EU',
        language: 'en',
      },
    });

    expect(form).toEqual({
      roomName: 'launch-room',
      userName: 'launch-user',
      roleType: '2',
      region: 'EU',
      language: 'en',
      duration: '90',
    });
  });

  it('builds launch config in demo defaults with zh language and share url without language', () => {
    const config = buildMeetingLaunchConfig({
      form: {
        roomName: ' room-001 ',
        userName: ' user-001 ',
        roleType: '2',
        region: 'NA',
        language: 'en',
        duration: '60',
      },
      credential: {
        appId: 'credential-app-id',
        token: 'credential-token',
      },
    });

    expect(config.appId).toBe('credential-app-id');
    expect(config.userUuid).toBe(`0e367b37f17f0005ffcb8c488895c66a2`);
    expect(config.roomUuid).toBe(`ac79485f8a0a9703cd6d8d76d61f2841${SCENE_TYPE}`);
    expect(config.sceneType).toBe(SCENE_TYPE);
    expect(config.roomType).toBe(SCENE_TYPE);
    expect(config.language).toBe('zh');
    expect(config.duration).toBe(3600);

    const shareUrl = new URL(config.shareUrl);
    expect(shareUrl.searchParams.get('roomName')).toBe('room-001');
    expect(shareUrl.searchParams.get('region')).toBe('NA');
    expect(shareUrl.searchParams.get('roleType')).toBe('2');
    expect(shareUrl.searchParams.has('language')).toBe(false);
  });

  it('resolves environment summary with sdk fallback label and token ready state', () => {
    expect(resolveEnvironmentSummary('https://token.example.com')).toEqual({
      sdkHost: '未配置',
      tokenHost: 'https://token.example.com',
      tokenReady: true,
    });

    expect(resolveEnvironmentSummary('')).toEqual({
      sdkHost: '未配置',
      tokenHost: '未配置',
      tokenReady: false,
    });
  });

  it('builds share url with roomName region roleType=2 and without language', () => {
    const shareUrl = new URL(
      buildShareUrl({
        roomName: '会议演示房间',
        region: 'AP',
      }),
    );

    expect(shareUrl.searchParams.get('roomName')).toBe('会议演示房间');
    expect(shareUrl.searchParams.get('region')).toBe('AP');
    expect(shareUrl.searchParams.get('roleType')).toBe('2');
    expect(shareUrl.searchParams.has('language')).toBe(false);
    expect(Array.from(shareUrl.searchParams.keys()).sort()).toEqual([
      'region',
      'roleType',
      'roomName',
    ]);
  });
});
