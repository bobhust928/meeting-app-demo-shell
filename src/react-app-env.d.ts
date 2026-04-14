declare module '*.css';
declare module '*.svg';
declare module '*.json';
declare module '*.mp3';
declare module '*.png';
declare module '*.gif';
declare module '*.jpg';
declare const DEMO_VERSION: string;

interface Window {
  __launchRegion?: string;
  __launchLanguage?: string;
  __launchRoomName?: string;
  __launchUserName?: string;
  __launchRoleType?: string;
  __launchRoomType?: string;
  __launchCompanyId?: string;
  __launchProjectId?: string;
  __launchWindowID?: string;
  __launchArgs: any;
  __launchUIMode?: string;
}
