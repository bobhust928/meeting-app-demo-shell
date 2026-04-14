export const MEETING_SCENE_TYPE = 10;

export type MeetingLanguage = 'zh' | 'en';

export type MeetingRegion = 'CN' | 'NA' | 'EU' | 'AP';

export type MeetingRole = '1' | '2' | '3';

export type MeetingFormState = {
  roomName: string;
  userName: string;
  roleType: MeetingRole;
  region: MeetingRegion;
  duration: '30' | '60' | '90';
};

export type MeetingPageFormState = MeetingFormState & {
  language: MeetingLanguage;
};

export type MeetingFieldErrors = Partial<
  Record<'roomName' | 'userName' | 'environment', string>
>;

export type MeetingOption<T extends string> = {
  value: T;
  label: string;
};

export type MeetingLaunchPhase =
  | 'idle'
  | 'validating'
  | 'checking-environment'
  | 'requesting-credential'
  | 'ready-to-launch'
  | 'loading-sdk'
  | 'loading-widgets'
  | 'launching-scene'
  | 'launch-failed';

export type MeetingEnvironmentSummary = {
  sdkHost: string;
  tokenHost: string;
  tokenReady: boolean;
};

export type MeetingCredential = {
  appId: string;
  token: string;
};

export type MeetingLaunchConfig = {
  appId: string;
  sdkDomain: string;
  userUuid: string;
  userName: string;
  roomUuid: string;
  roomName: string;
  roomType: number;
  sceneType: number;
  roleType: number;
  region: MeetingRegion;
  language: MeetingLanguage;
  duration: number;
  latencyLevel: 2;
  rtmToken: string;
  shareUrl: string;
};
