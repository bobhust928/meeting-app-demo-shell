const electron = require('electron');
const { mainWindow, startUrl } = require('../main');
const IPCDelegate = require('./base');

const { URLSearchParams } = require('url');
const { Mutex } = require('./mutex');

const windowStateMap = {};
const windowMap = {};
const windowMutex = new Mutex();

function getWindow(id) {
  return windowMap[id];
}

function createBrowserWindow(windowID, queryStr, options) {
  const display =
    electron.screen.getAllDisplays()[options.openAtScreenIndex] ||
    electron.screen.getPrimaryDisplay();

  const offsetX = (display.workAreaSize.width - options.width) / 2;
  const offsetY = (display.workAreaSize.height - options.height) / 2;
  const x = display.bounds.x + offsetX;
  const y = display.bounds.y + offsetY;

  const allowRendererProcessReuse = options.allowRendererProcessReuse ?? true;

  if (allowRendererProcessReuse) {
    electron.app.allowRendererProcessReuse = true;
  }

  const window = new electron.BrowserWindow({
    x: options.x ?? x,
    y: options.y ?? y,
    width: options.width,
    height: options.height,
    backgroundColor: options.backgroundColor,
    transparent: options.transparent ?? false,
    alwaysOnTop: options.alwaysOnTop ?? false,
    frame: options.frame ?? true,
    resizable: options.resizable ?? true,
    fullscreen: options.fullscreen ?? false,
    show: windowStateMap[windowID] ? true : options.show ?? true,
    hasShadow: options.hasShadow ?? true,
    focusable: options.focusable ?? true,
    minWidth: options.minWidth,
    minHeight: options.minHeight,
    maxWidth: options.maxWidth,
    maxHeight: options.maxHeight,
    webPreferences: {
      autoplayPolicy: 'no-user-gesture-required',
      nodeIntegration: true,
      contextIsolation: false,
      webSecurity: false,
      webviewTag: true,
      enableRemoteModule: true,
      nativeWindowOpen: true,
      backgroundThrottling: false,
    },
  });

  delete windowStateMap[windowID];

  if (options.preventClose) {
    window.on('close', (e) => {
      e.preventDefault();

      Object.entries({ main: mainWindow.current, ...windowMap }).forEach(([, nextWindow]) => {
        if (nextWindow && !nextWindow.isDestroyed()) {
          nextWindow.webContents.send('browser-window-message', {
            type: 'BrowserWindowClose',
            payload: windowID,
          });
        }
      });
    });
  }

  window.on('closed', () => {
    delete windowMap[windowID];
    Object.entries({ main: mainWindow.current, ...windowMap }).forEach(([, nextWindow]) => {
      if (nextWindow && !nextWindow.isDestroyed()) {
        nextWindow.webContents.send('browser-window-message', {
          type: 'BrowserWindowClosed',
          payload: windowID,
        });
      }
    });
  });

  windowMap[windowID] = window;

  return new Promise((resolve) => {
    window.loadURL(`${startUrl}?${queryStr}`).finally(() => {
      if (allowRendererProcessReuse) {
        electron.app.allowRendererProcessReuse = false;
      }
      resolve();
    });
  });
}

function addListeners() {
  const delegate = new IPCDelegate();

  delegate.on(
    'open-browser-window',
    (event, windowID, args, options, language, uiMode, roomType) => {
      const window = getWindow(windowID);

      if (!window) {
        const params = new URLSearchParams({ id: windowID, language, uiMode, roomType });
        if (args) {
          params.append('args', args);
        }
        windowMutex.dispatch(() => createBrowserWindow(windowID, params.toString(), options));
      }
    },
  );

  delegate.on('show-browser-window', (event, windowID) => {
    const window = getWindow(windowID);
    windowStateMap[windowID] = true;
    if (window) {
      window.show();
    }
  });

  delegate.on('hide-browser-window', (event, windowID) => {
    const window = getWindow(windowID);
    windowStateMap[windowID] = false;
    if (window) {
      window.hide();
    }
  });

  delegate.on('close-browser-window', (event, windowID) => {
    const window = getWindow(windowID);

    if (window) {
      window.destroy();
    }
  });

  delegate.on('browser-window-message', (event, payload) => {
    const { channel, to = 'main', args } = payload;
    let toWindow = windowMap[to];

    if (to === 'main') {
      toWindow = mainWindow.current;
    }

    if (toWindow) {
      toWindow.webContents.send(channel, args);
    }
  });

  delegate.on('update-browser-window', (event, windowID, bounds) => {
    const window = getWindow(windowID);
    if (window) {
      const { x, y, width, height } = bounds;
      const passIn = {};
      if (x) {
        passIn.x = x;
      }
      if (y) {
        passIn.y = y;
      }
      if (width) {
        passIn.width = width;
      }
      if (height) {
        passIn.height = height;
      }
      window.setBounds(passIn);
    }
  });
}

electron.app.on('ready', () => {
  addListeners();
});
