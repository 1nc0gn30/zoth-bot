'use strict';

// Preload bridge (contextIsolation). The page gets ONLY these IPC channels —
// an open relay here would hand every host:* / provider:* / portal:* handler
// (screenshots, file writes, command runs, key storage) to any renderer XSS.
// Regenerate the sets if main.js registers new channels.
const { contextBridge, ipcRenderer } = require('electron');

const SEND = new Set([
  'win:drag-to',
]);

const INVOKE = new Set([
  'win:drag-begin', 'win:drag-end',
  'bot:snapshot', 'bot:set-mode', 'bot:select', 'bot:create', 'bot:update',
  'bot:remember', 'bot:add-goal', 'bot:done-goal', 'bot:clear-chat',
  'bot:set-voice', 'bot:speak', 'bot:set-power', 'bot:set-mask',
  'chat:send',
  'host:status', 'host:set-ring', 'host:screenshot', 'host:clipboard',
  'host:agent-os', 'host:mcp-toggle', 'host:mcp-sync', 'host:workspace-list',
  'host:workspace-read', 'host:workspace-write', 'host:lock-status',
  'host:models', 'host:catalog', 'host:open', 'host:workspace', 'host:run',
  'job:add-pulse', 'host:approve',
  'provider:list', 'provider:set', 'provider:set-key',
  'portal:summary', 'portal:beam', 'portal:handoff', 'portal:recall',
  'portal:stage-clipboard', 'portal:stage-file', 'portal:stage-text',
  'portal:clear-cargo',
]);

const RECEIVE = new Set([
  'ui:mode', 'ui:engine', 'job:pulse', 'portal:status', 'portal:edge',
  'portal:cargo-in', 'chat:approval', 'chat:done', 'chat:init', 'chat:token',
  'chat:tool',
]);

const fakeEvent = Object.freeze({ sender: null });
const wrap = (cb) => (_event, ...args) => cb(fakeEvent, ...args);

contextBridge.exposeInMainWorld('zothBot', {
  invoke(channel, ...args) {
    if (INVOKE.has(channel)) return ipcRenderer.invoke(channel, ...args);
    return Promise.reject(new Error('blocked channel ' + String(channel)));
  },
  send(channel, ...args) {
    if (SEND.has(channel)) ipcRenderer.send(channel, ...args);
    else console.warn('[preload] blocked send on', channel);
  },
  on(channel, cb) {
    if (RECEIVE.has(channel) && typeof cb === 'function') {
      const wrapped = wrap(cb);
      ipcRenderer.on(channel, wrapped);
      return () => ipcRenderer.removeListener(channel, wrapped);
    }
    return () => {};
  },
});
