import {
  MeetingFormState,
  MeetingLaunchConfig,
  MeetingLanguage,
  MeetingPageFormState,
  MeetingRegion,
  MeetingRole,
} from './types';

const STORAGE_KEY = 'meeting-app-launch-config';

const LANGUAGES: MeetingLanguage[] = ['zh', 'en'];
const REGIONS: MeetingRegion[] = ['CN', 'NA', 'EU', 'AP'];
const ROLES: MeetingRole[] = ['1', '2', '3'];
const DURATIONS: MeetingFormState['duration'][] = ['30', '60', '90'];

type MeetingLaunchArgs = {
  roomName?: string | null;
  userName?: string | null;
  roleType?: string | null;
  region?: string | null;
  language?: string | null;
};

const browserLanguage = (): MeetingLanguage =>
  navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en';

const browserRegion = (): MeetingRegion => (browserLanguage() === 'zh' ? 'CN' : 'NA');

export const toLanguage = (value?: string | null): MeetingLanguage | undefined => {
  if (value && LANGUAGES.includes(value as MeetingLanguage)) {
    return value as MeetingLanguage;
  }

  return undefined;
};

export const toRegion = (value?: string | null): MeetingRegion | undefined => {
  if (value && REGIONS.includes(value as MeetingRegion)) {
    return value as MeetingRegion;
  }

  return undefined;
};

export const toRole = (value?: string | null): MeetingRole | undefined => {
  if (value && ROLES.includes(value as MeetingRole)) {
    return value as MeetingRole;
  }

  return undefined;
};

export const toDuration = (value?: string | null): MeetingFormState['duration'] | undefined => {
  if (value && DURATIONS.includes(value as MeetingFormState['duration'])) {
    return value as MeetingFormState['duration'];
  }

  return undefined;
};

export const readLaunchConfig = (): MeetingLaunchConfig | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }

    return JSON.parse(raw) as MeetingLaunchConfig;
  } catch {
    return null;
  }
};

export const writeLaunchConfig = (config: MeetingLaunchConfig) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
};

export const deriveInitialMeetingFormState = ({
  saved,
  launchArgs,
}: {
  saved: MeetingLaunchConfig | null;
  launchArgs: MeetingLaunchArgs;
}): MeetingPageFormState => {
  return {
    roomName: launchArgs.roomName || saved?.roomName || '',
    userName: launchArgs.userName || saved?.userName || '',
    roleType: toRole(launchArgs.roleType) || toRole(`${saved?.roleType || ''}`) || '1',
    region: toRegion(launchArgs.region) || saved?.region || browserRegion(),
    language: toLanguage(launchArgs.language) || saved?.language || browserLanguage(),
    duration: toDuration(`${saved ? Math.round(saved.duration / 60) : ''}`) || '30',
  };
};

export const makeInitialFormState = (): MeetingPageFormState => {
  return deriveInitialMeetingFormState({
    saved: readLaunchConfig(),
    launchArgs: {
      roomName: window.__launchRoomName,
      userName: window.__launchUserName,
      roleType: window.__launchRoleType,
      region: window.__launchRegion,
      language: window.__launchLanguage,
    },
  });
};
