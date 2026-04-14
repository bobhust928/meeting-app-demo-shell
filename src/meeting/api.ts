import axios from 'axios';
import { REACT_APP_AGORA_APP_TOKEN_DOMAIN } from '../env';
import { MeetingRegion } from './types';

const regionKeyMap: Record<MeetingRegion, string> = {
  CN: 'prod_cn',
  NA: 'prod_na',
  EU: 'prod_eu',
  AP: 'prod_ap',
};

const trimTrailingSlash = (value: string) => value.replace(/\/+$/, '');

export const resolveTokenDomain = (region: MeetingRegion) => {
  const raw = `${REACT_APP_AGORA_APP_TOKEN_DOMAIN || ''}`.trim();

  if (!raw) {
    return '';
  }

  try {
    const parsed = JSON.parse(raw) as Record<string, string>;
    return trimTrailingSlash(parsed[regionKeyMap[region]] || parsed.prod_na || '');
  } catch {
    return trimTrailingSlash(raw);
  }
};

export const fetchRoomCredential = async ({
  region,
  roomUuid,
  userUuid,
  role,
}: {
  region: MeetingRegion;
  roomUuid: string;
  userUuid: string;
  role: number;
}) => {
  const domain = resolveTokenDomain(region);

  if (!domain) {
    throw new Error('Missing REACT_APP_AGORA_APP_TOKEN_DOMAIN in open-flexible-classroom-desktop/.env');
  }

  const { data } = await axios.get<{
    data: {
      appId: string;
      token: string;
    };
  }>(`${domain}/edu/v3/rooms/${roomUuid}/roles/${role}/users/${userUuid}/token`);

  return data.data;
};
