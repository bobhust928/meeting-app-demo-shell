import { FcrUISceneWidget, AgoraCloudClassWidget } from 'agora-common-libs';
import { useEffect, useState } from 'react';

const getWidgetName = (widgetClass: unknown) => {
  const Clz = widgetClass as typeof FcrUISceneWidget | typeof AgoraCloudClassWidget;
  return Object.create(Clz.prototype).widgetName;
};

export const useSceneWidgets = (
  ids: readonly (
    | 'FcrWebviewWidget'
    | 'FcrBoardWidget'
    | 'FcrStreamMediaPlayerWidget'
    | 'FcrPolling'
    | 'AgoraChatroomWidget'
    | 'FcrCountdownWidget'
    | 'FcrPopupQuizWidget'
  )[],
) => {
  const [ready, setReady] = useState(false);
  const [widgets, setWidgets] = useState<Record<string, typeof FcrUISceneWidget>>({});

  useEffect(() => {
    const load = async () => {
      const widget = await import(/* webpackPrefetch: true */ 'agora-plugin-gallery/scene');
      const nextWidgets: Record<string, typeof FcrUISceneWidget> = {};

      if (ids.includes('FcrPopupQuizWidget')) {
        const { FcrPopupQuizWidget } = widget;
        nextWidgets[getWidgetName(FcrPopupQuizWidget)] = FcrPopupQuizWidget;
      }
      if (ids.includes('FcrCountdownWidget')) {
        const { FcrCountdownWidget } = widget;
        nextWidgets[getWidgetName(FcrCountdownWidget)] = FcrCountdownWidget;
      }
      if (ids.includes('FcrBoardWidget')) {
        const { FcrBoardWidget } = widget;
        nextWidgets[getWidgetName(FcrBoardWidget)] = FcrBoardWidget;
      }
      if (ids.includes('FcrPolling')) {
        const { FcrPollingWidget } = widget;
        nextWidgets[getWidgetName(FcrPollingWidget)] = FcrPollingWidget;
      }
      if (ids.includes('AgoraChatroomWidget')) {
        const { FcrChatroom } = widget;
        nextWidgets[getWidgetName(FcrChatroom)] = FcrChatroom;
      }
      if (ids.includes('FcrWebviewWidget')) {
        const { FcrWebviewWidget } = widget;
        nextWidgets[getWidgetName(FcrWebviewWidget)] = FcrWebviewWidget;
      }
      if (ids.includes('FcrStreamMediaPlayerWidget')) {
        const { FcrStreamMediaPlayerWidget } = widget;
        nextWidgets[getWidgetName(FcrStreamMediaPlayerWidget)] = FcrStreamMediaPlayerWidget;
      }

      setWidgets(nextWidgets);
      setReady(true);
    };

    load();
  }, []);

  return { ready, widgets };
};
