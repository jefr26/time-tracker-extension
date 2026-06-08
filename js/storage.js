import {logger} from './logger.js';

const KEYS = {state: 'tt_state', timer: 'tt_timer', entries: 'tt_entries'};

function validEntry(e) {
  return e && typeof e.id !== 'undefined' && e.task && e.project &&
    typeof e.start === 'number' && typeof e.end === 'number' && typeof e.duration === 'number';
}

export const storage = {
  load: (cb) => {
    chrome.storage.local.get([KEYS.state, KEYS.timer, KEYS.entries], (res) => {
      if (res[KEYS.state]?.entries && !res[KEYS.entries]) {
        const old = res[KEYS.state];
        const state = {
          projects: Array.isArray(old.projects) ? old.projects : ['General'],
          entries: Array.isArray(old.entries) ? old.entries.filter(validEntry) : [],
          timer: old.timer || null
        };

        chrome.storage.local.set({
          [KEYS.state]: {projects: state.projects},
          [KEYS.timer]: state.timer,
          [KEYS.entries]: state.entries
        });
        if (state.entries.length > 1000) state.entries = state.entries.slice(0, 1000);
        cb(state);
        return;
      }

      const entries = Array.isArray(res[KEYS.entries]) ? res[KEYS.entries].filter(validEntry) : [];
      const timer = res[KEYS.timer] || null;
      const projects = res[KEYS.state]?.projects || ['General'];

      const state = {projects, entries, timer};
      if (state.entries.length > 1000) {
        logger.log('Truncating entries to 1000 for performance');
        state.entries = state.entries.slice(0, 1000);
      }
      cb(state);
    });
  },

  save: (state, cb) => {
    chrome.storage.local.set({
      [KEYS.state]: {projects: state.projects},
      [KEYS.timer]: state.timer,
      [KEYS.entries]: state.entries
    }, () => {
      if (chrome.runtime.lastError) {
        logger.error('Error saving state', chrome.runtime.lastError);
      } else {
        if (cb) cb();
      }
    });
  },

  saveTimer: (timer, cb) => {
    chrome.storage.local.set({[KEYS.timer]: timer}, () => {
      if (chrome.runtime.lastError) logger.error('Error saving timer', chrome.runtime.lastError);
      else if (cb) cb();
    });
  },

  saveEntries: (entries, cb) => {
    chrome.storage.local.set({[KEYS.entries]: entries}, () => {
      if (chrome.runtime.lastError) logger.error('Error saving entries', chrome.runtime.lastError);
      else if (cb) cb();
    });
  },

  saveProjects: (projects, cb) => {
    chrome.storage.local.set({[KEYS.state]: {projects}}, () => {
      if (chrome.runtime.lastError) logger.error('Error saving projects', chrome.runtime.lastError);
      else if (cb) cb();
    });
  }
};
