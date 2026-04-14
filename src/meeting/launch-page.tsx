import { RefObject, useEffect, useRef, useState } from 'react';
import { useHistory } from 'react-router-dom';
import { useFcrUIScene } from '../sdk/useSceneSdk';
import { useSceneWidgets } from '../sdk/useSceneWidgets';
import { meetingCopy } from './copy';
import { readLaunchConfig } from './storage';
import { MeetingLaunchConfig, MeetingLaunchPhase } from './types';

type SceneWidgets = Record<string, unknown>;

type SceneSdk = {
  setParameters: (params: string) => void;
  launch: (
    element: HTMLDivElement,
    config: Record<string, unknown>,
    onLaunchSuccess?: (() => void) | undefined,
    onLaunchFailed?: ((error: Error) => void) | undefined,
    onLeave?: () => void,
  ) => () => void;
};

const widgetIds = [
  'FcrBoardWidget',
  'FcrPolling',
  'AgoraChatroomWidget',
  'FcrWebviewWidget',
  'FcrStreamMediaPlayerWidget',
  'FcrCountdownWidget',
  'FcrPopupQuizWidget',
] as const;

const phaseCopy: Partial<
  Record<
    MeetingLaunchPhase,
    {
      title: string;
      body: string;
      tone?: 'default' | 'danger';
    }
  >
> = {
  'loading-sdk': {
    title: '正在加载 Scene SDK',
    body: '会议内核启动后会继续加载互动组件。',
  },
  'loading-widgets': {
    title: '正在加载互动组件',
    body: '互动组件加载完成后会自动进入会议。',
  },
  'launching-scene': {
    title: '正在进入会议',
    body: '会议界面正在启动，请稍候片刻。',
  },
  'launch-failed': {
    title: '进入会议失败',
    body: '请返回首页检查配置后重试。',
    tone: 'danger',
  },
};

type MeetingLaunchPageViewProps = {
  phase: MeetingLaunchPhase;
  errorMessage?: string;
  onBack: () => void;
  stageRef?: RefObject<HTMLDivElement>;
};

const resolvePhase = ({
  sdkReady,
  widgetsReady,
}: {
  sdkReady: boolean;
  widgetsReady: boolean;
}): MeetingLaunchPhase => {
  if (!sdkReady) {
    return 'loading-sdk';
  }

  if (!widgetsReady) {
    return 'loading-widgets';
  }

  return 'launching-scene';
};

const launchScene = ({
  sdk,
  config,
  stageElement,
  widgets,
  onLaunchFailed,
  onLeave,
}: {
  sdk: SceneSdk;
  config: MeetingLaunchConfig;
  stageElement: HTMLDivElement;
  widgets: SceneWidgets;
  onLaunchFailed: (message: string) => void;
  onLeave: () => void;
}) => {
  sdk.setParameters(
    JSON.stringify({
      shareUrl: config.shareUrl,
      host: config.sdkDomain || undefined,
      fastMode: true,
    }),
  );

  return sdk.launch(
    stageElement,
    {
      appId: config.appId,
      userUuid: config.userUuid,
      userName: config.userName,
      roomUuid: config.roomUuid,
      roomName: config.roomName,
      roomType: config.roomType,
      roleType: config.roleType,
      token: config.rtmToken,
      region: config.region,
      language: config.language,
      duration: config.duration,
      latencyLevel: config.latencyLevel,
      devicePretest: true,
      widgets,
    },
    undefined,
    (launchError: Error) => {
      onLaunchFailed(launchError.message || phaseCopy['launch-failed']!.title);
    },
    onLeave,
  );
};

export const MeetingLaunchPageView = ({
  phase,
  errorMessage = '',
  onBack,
  stageRef,
}: MeetingLaunchPageViewProps) => {
  const status = phaseCopy[phase];

  return (
    <div className="meeting-launch">
      <div ref={stageRef} className="meeting-launch-stage" />

      <button className="meeting-secondary-button" type="button" onClick={onBack}>
        返回首页
      </button>

      {status ? (
        <div className="meeting-launch-shell">
          <section
            className={`meeting-launch-status${
              status.tone === 'danger' ? ' meeting-launch-status--danger' : ''
            }`}>
            <span className="meeting-badge">{meetingCopy.badge}</span>
            <h2>{status.title}</h2>
            <p>{status.body}</p>
            {phase === 'launch-failed' && errorMessage ? (
              <div className="meeting-error meeting-error--inline" role="alert">
                {errorMessage}
              </div>
            ) : null}
          </section>
        </div>
      ) : null}
    </div>
  );
};

export const MeetingLaunchPage = () => {
  const history = useHistory();
  const [launchConfig] = useState(() => readLaunchConfig());
  const [phase, setPhase] = useState<MeetingLaunchPhase>('loading-sdk');
  const [errorMessage, setErrorMessage] = useState('');
  const appRef = useRef<HTMLDivElement>(null);
  const launchStartedRef = useRef(false);
  const widgetsRef = useRef<SceneWidgets | null>(null);

  const { ready: sdkReady, sdk } = useFcrUIScene() as {
    ready: boolean;
    sdk: SceneSdk | null;
  };
  const { ready: widgetsReady, widgets } = useSceneWidgets(widgetIds);

  useEffect(() => {
    if (!launchConfig) {
      history.replace('/');
    }
  }, [history, launchConfig]);

  useEffect(() => {
    if (!launchConfig || phase === 'launch-failed' || launchStartedRef.current) {
      return;
    }

    setPhase(resolvePhase({ sdkReady, widgetsReady }));
  }, [launchConfig, phase, sdkReady, widgetsReady]);

  useEffect(() => {
    if (!widgetsReady) {
      widgetsRef.current = null;
      return;
    }

    widgetsRef.current = widgets;
  }, [widgets, widgetsReady]);

  useEffect(() => {
    if (
      !launchConfig ||
      !sdkReady ||
      !widgetsReady ||
      !sdk ||
      !appRef.current ||
      !widgetsRef.current
    ) {
      return;
    }

    if (launchStartedRef.current) {
      return;
    }

    launchStartedRef.current = true;
    setPhase('launching-scene');

    const unmount = launchScene({
      sdk,
      config: launchConfig,
      stageElement: appRef.current,
      widgets: widgetsRef.current,
      onLaunchFailed: (message) => {
        setErrorMessage(message);
        setPhase('launch-failed');
      },
      onLeave: () => {
        history.replace('/');
      },
    });

    return () => {
      launchStartedRef.current = false;
      unmount();
    };
  }, [history, launchConfig, sdk, sdkReady, widgetsReady]);

  return (
    <MeetingLaunchPageView
      phase={phase}
      errorMessage={errorMessage}
      onBack={() => history.replace('/')}
      stageRef={appRef}
    />
  );
};
