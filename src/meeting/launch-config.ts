import { REACT_APP_AGORA_APP_ID, REACT_APP_AGORA_APP_SDK_DOMAIN } from '../env';
import {
  MEETING_SCENE_TYPE,
  MeetingCredential,
  MeetingEnvironmentSummary,
  MeetingLaunchConfig,
  MeetingPageFormState,
  MeetingRegion,
} from './types';

const md5: (value: string) => string = require('js-md5');

export const buildShareUrl = ({
  roomName,
  region,
}: {
  roomName: string;
  region: MeetingRegion;
}) => {
  const params = new URLSearchParams({
    roomName,
    region,
    roleType: '2',
  });

  return `${location.origin}${location.pathname}?${params.toString()}#/`;
};

export const resolveEnvironmentSummary = (
  tokenHost: string,
): MeetingEnvironmentSummary => {
  const resolvedTokenHost = `${tokenHost || ''}`.trim();

  return {
    sdkHost: `${REACT_APP_AGORA_APP_SDK_DOMAIN || ''}`.trim() || '未配置',
    tokenHost: resolvedTokenHost || '未配置',
    tokenReady: Boolean(resolvedTokenHost),
  };
};

export const buildMeetingLaunchConfig = ({
  form,
  credential,
}: {
  form: MeetingPageFormState;
  credential: MeetingCredential;
}): MeetingLaunchConfig => {
  const roomName = form.roomName.trim();
  const userName = form.userName.trim();
  const roleType = Number(form.roleType);
  const userUuid = `${md5(userName)}${roleType}`;
  const roomUuid = `${md5(roomName)}${MEETING_SCENE_TYPE}`;

  return {
    appId: REACT_APP_AGORA_APP_ID || credential.appId,
    sdkDomain: `${REACT_APP_AGORA_APP_SDK_DOMAIN || ''}`,
    userUuid,
    userName,
    roomUuid,
    roomName,
    roomType: MEETING_SCENE_TYPE,
    sceneType: MEETING_SCENE_TYPE,
    roleType,
    region: form.region,
    language: 'zh',
    duration: Number(form.duration) * 60,
    latencyLevel: 2,
    rtmToken: credential.token,
    shareUrl: buildShareUrl({
      roomName,
      region: form.region,
    }),
  };
};
