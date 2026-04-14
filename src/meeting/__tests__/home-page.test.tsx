import { FormEvent } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { RtmTokenBuilder } from 'agora-access-token';
import { fetchRoomCredential } from '../api';
import { meetingCopy } from '../copy';
import { createMeetingOptions, validateMeetingForm } from '../form-state';
import { buildMeetingLaunchConfig } from '../launch-config';
import {
  launchMeetingHomePage,
  MeetingHomePageView,
  validateMeetingHomePageSubmission,
} from '../home-page';
import { writeLaunchConfig } from '../storage';
import {
  MeetingEnvironmentSummary,
  MeetingFieldErrors,
  MeetingLaunchConfig,
  MeetingPageFormState,
} from '../types';

jest.mock('../../env', () => ({
  REACT_APP_AGORA_APP_ID: 'env-app-id',
  REACT_APP_AGORA_APP_SDK_DOMAIN: 'https://sdk.example.com',
  REACT_APP_AGORA_APP_CERTIFICATE: 'app-certificate',
}));
jest.mock('../api', () => ({
  fetchRoomCredential: jest.fn(),
  resolveTokenDomain: jest.fn(),
}));
jest.mock('../form-state', () => ({
  createMeetingOptions: jest.fn(),
  validateMeetingForm: jest.fn(),
}));
jest.mock('../launch-config', () => ({
  buildMeetingLaunchConfig: jest.fn(),
  resolveEnvironmentSummary: jest.fn(),
}));
jest.mock('../storage', () => ({
  makeInitialFormState: jest.fn(),
  writeLaunchConfig: jest.fn(),
}));
jest.mock('agora-access-token', () => ({
  RtmRole: { Rtm_User: 'rtm-user' },
  RtmTokenBuilder: {
    buildToken: jest.fn(),
  },
}));

const mockedFetchRoomCredential = fetchRoomCredential as jest.MockedFunction<
  typeof fetchRoomCredential
>;
const mockedCreateMeetingOptions = createMeetingOptions as jest.MockedFunction<
  typeof createMeetingOptions
>;
const mockedValidateMeetingForm = validateMeetingForm as jest.MockedFunction<
  typeof validateMeetingForm
>;
const mockedBuildMeetingLaunchConfig =
  buildMeetingLaunchConfig as jest.MockedFunction<typeof buildMeetingLaunchConfig>;
const mockedWriteLaunchConfig = writeLaunchConfig as jest.MockedFunction<
  typeof writeLaunchConfig
>;
const mockedBuildToken =
  RtmTokenBuilder.buildToken as jest.MockedFunction<typeof RtmTokenBuilder.buildToken>;

const baseForm: MeetingPageFormState = {
  roomName: '晨会演示房间',
  userName: '张三',
  roleType: '1',
  region: 'CN',
  language: 'zh',
  duration: '30',
};

const baseSummary: MeetingEnvironmentSummary = {
  sdkHost: 'https://sdk.example.com',
  tokenHost: 'https://token.example.com',
  tokenReady: true,
};

const baseLaunchConfig: MeetingLaunchConfig = {
  appId: 'launch-app-id',
  sdkDomain: 'https://sdk.example.com',
  userUuid: 'user-uuid',
  userName: '张三',
  roomUuid: 'room-uuid',
  roomName: '晨会演示房间',
  roomType: 10,
  sceneType: 10,
  roleType: 1,
  region: 'CN',
  language: 'zh',
  duration: 1800,
  latencyLevel: 2,
  rtmToken: 'credential-token',
  shareUrl: 'https://example.com/#/',
};

describe('meeting home page', () => {
  beforeEach(() => {
    mockedCreateMeetingOptions.mockReturnValue({
      roles: [{ value: '1', label: '主持人' }],
      regions: [{ value: 'CN', label: '中国' }],
      durations: [{ value: '30', label: '30 分钟' }],
    });
    mockedValidateMeetingForm.mockReturnValue({});
    mockedBuildMeetingLaunchConfig.mockReturnValue(baseLaunchConfig);
    mockedBuildToken.mockReturnValue('generated-rtm-token');
  });

  it('renders the Chinese homepage view without a language selector and keeps the submit button wired to the form', () => {
    const onSubmit = jest.fn((event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
    });
    const errors: MeetingFieldErrors = {
      roomName: meetingCopy.roomErrorEmpty,
      userName: meetingCopy.userErrorEmpty,
      environment: meetingCopy.tokenDomainMissing,
    };

    render(
      <MeetingHomePageView
        form={baseForm}
        options={mockedCreateMeetingOptions()}
        errors={errors}
        environmentSummary={baseSummary}
        submitting={false}
        onFieldChange={jest.fn()}
        onSubmit={onSubmit}
      />,
    );

    expect(
      screen.getByRole('heading', { name: meetingCopy.heroTitle }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: meetingCopy.launch }),
    ).toBeInTheDocument();
    expect(screen.queryByText('界面语言')).not.toBeInTheDocument();
    expect(screen.getByText(meetingCopy.roomErrorEmpty)).toBeInTheDocument();
    expect(screen.getByText(meetingCopy.userErrorEmpty)).toBeInTheDocument();
    expect(screen.getByText(meetingCopy.tokenDomainMissing)).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: meetingCopy.environmentTitle }),
    ).toBeInTheDocument();
    expect(screen.getByText(meetingCopy.environmentSdk)).toBeInTheDocument();
    expect(screen.getByText(meetingCopy.environmentToken)).toBeInTheDocument();
    expect(screen.getByText(baseSummary.sdkHost)).toBeInTheDocument();
    expect(screen.getByText(baseSummary.tokenHost)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: meetingCopy.launch }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(
      screen.getByRole('button', { name: meetingCopy.launch }).closest('form'),
    ).not.toBeNull();
  });

  it('shows field errors before the environment error when submit validation fails', () => {
    mockedValidateMeetingForm.mockReturnValue({
      roomName: meetingCopy.roomErrorEmpty,
      userName: meetingCopy.userErrorEmpty,
    });

    expect(
      validateMeetingHomePageSubmission({
        form: baseForm,
        tokenHost: 'https://token.example.com',
      }),
    ).toEqual({
      roomName: meetingCopy.roomErrorEmpty,
      userName: meetingCopy.userErrorEmpty,
    });
  });

  it('shows the inline environment error when token host configuration is missing', () => {
    mockedValidateMeetingForm.mockReturnValue({});

    expect(
      validateMeetingHomePageSubmission({
        form: baseForm,
        tokenHost: '',
      }),
    ).toEqual({
      environment: meetingCopy.tokenDomainMissing,
    });
  });

  it('fetches credentials, builds launch config, preserves certificate token generation, and routes to launch', () => {
    mockedFetchRoomCredential.mockResolvedValue({
      appId: 'credential-app-id',
      token: 'credential-token',
    });
    const pushMock = jest.fn();

    return launchMeetingHomePage({
      form: baseForm,
      history: {
        push: pushMock,
      },
    }).then((errors) => {
      expect(errors).toEqual({});
      expect(mockedFetchRoomCredential).toHaveBeenCalledWith({
        region: baseForm.region,
        roomUuid: '94590bb0cfe794ca11a91141191236ad10',
        userUuid: '615db57aa314529aaa0fbe95b3e95bd31',
        role: 1,
      });
      expect(mockedBuildMeetingLaunchConfig).toHaveBeenCalledWith({
        form: baseForm,
        credential: {
          appId: 'credential-app-id',
          token: 'credential-token',
        },
      });
      expect(mockedBuildToken).toHaveBeenCalledWith(
        baseLaunchConfig.appId,
        'app-certificate',
        baseLaunchConfig.userUuid,
        'rtm-user',
        0,
      );
      expect(mockedWriteLaunchConfig).toHaveBeenCalledWith({
        ...baseLaunchConfig,
        rtmToken: 'generated-rtm-token',
      });
      expect(pushMock).toHaveBeenCalledWith('/launch');
    });
  });
});
