import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { useFcrUIScene } from '../../sdk/useSceneSdk';
import { useSceneWidgets } from '../../sdk/useSceneWidgets';
import { readLaunchConfig } from '../storage';
import { MeetingLaunchPage, MeetingLaunchPageView } from '../launch-page';
import { MeetingLaunchPhase } from '../types';

jest.mock('react-router-dom', () => {
  const actual = jest.requireActual('react-router-dom');
  const history = { replace: jest.fn() };
  return {
    ...actual,
    useHistory: jest.fn(() => history),
  };
});

jest.mock('../../sdk/useSceneSdk', () => ({
  useFcrUIScene: jest.fn(),
}));

jest.mock('../../sdk/useSceneWidgets', () => ({
  useSceneWidgets: jest.fn(),
}));

jest.mock('../storage', () => ({
  readLaunchConfig: jest.fn(),
}));

const mockedUseFcrUIScene = useFcrUIScene as jest.MockedFunction<typeof useFcrUIScene>;
const mockedUseSceneWidgets = useSceneWidgets as jest.MockedFunction<typeof useSceneWidgets>;
const mockedReadLaunchConfig = readLaunchConfig as jest.MockedFunction<typeof readLaunchConfig>;

const setupView = (phase: MeetingLaunchPhase, errorMessage = '') =>
  render(
    <MeetingLaunchPageView phase={phase} errorMessage={errorMessage} onBack={jest.fn()} />,
  );

describe('meeting launch page', () => {
  it('launches scene only once when widgets object identity changes after ready', () => {
    type SceneWidgetsReturn = ReturnType<typeof useSceneWidgets>['widgets'];

    const launchConfig = {
      appId: 'app-id',
      sdkDomain: 'sdk.example.com',
      userUuid: 'user-uuid',
      userName: 'Alice',
      roomUuid: 'room-uuid',
      roomName: 'Team Meeting',
      roomType: 0,
      sceneType: 0,
      roleType: 1,
      region: 'CN' as const,
      language: 'zh' as const,
      duration: 1800,
      latencyLevel: 2 as const,
      rtmToken: 'rtm-token',
      shareUrl: 'https://share.example.com',
    };

    const objectA = { WidgetA: function WidgetA() {} } as unknown as SceneWidgetsReturn;
    const objectB = { WidgetA: function WidgetA() {} } as unknown as SceneWidgetsReturn;
    const sdk = {
      setParameters: jest.fn(),
      launch: jest.fn(() => jest.fn()),
    };

    mockedReadLaunchConfig.mockReturnValue(launchConfig);
    mockedUseFcrUIScene.mockReturnValue({ ready: true, sdk: sdk as any });
    mockedUseSceneWidgets
      .mockReturnValueOnce({ ready: true, widgets: objectA })
      .mockReturnValue({ ready: true, widgets: objectB });

    const { rerender } = render(
      React.createElement(
        MemoryRouter as any,
        null,
        React.createElement(MeetingLaunchPage as any),
      ),
    );

    return waitFor(() => {
      expect(sdk.launch).toHaveBeenCalledTimes(1);
    }).then(() => {
      rerender(
        React.createElement(
          MemoryRouter as any,
          null,
          React.createElement(MeetingLaunchPage as any),
        ),
      );

      return waitFor(() => {
        expect(sdk.launch).toHaveBeenCalledTimes(1);
      });
    });
  });

  it('renders the loading-widgets phase with Chinese title and body', () => {
    setupView('loading-widgets');

    expect(
      screen.getByRole('heading', { name: '正在加载互动组件' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('互动组件加载完成后会自动进入会议。'),
    ).toBeInTheDocument();
  });

  it('renders the launch-failed phase with Chinese failure state and back button', () => {
    setupView('launch-failed', '网络异常');

    expect(
      screen.getByRole('heading', { name: '进入会议失败' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('网络异常'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: '返回首页' }),
    ).toBeInTheDocument();
  });
});
