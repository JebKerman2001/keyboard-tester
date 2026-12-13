(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.KeyboardDiagnostics = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function createDiagnosticsEngine(options) {
    const opts = options || {};
    let chatterThresholdMs =
      typeof opts.chatterThresholdMs === 'number' ? opts.chatterThresholdMs : 55;
    const maxLogEntries =
      typeof opts.maxLogEntries === 'number' ? opts.maxLogEntries : 120;

    let keyStats = new Map();
    let activeCodes = new Set();
    let eventLog = [];
    let maxSimultaneous = 0;
    let totalPresses = 0;
    let totalChatter = 0;

    function getOrCreateStats(code) {
      let stats = keyStats.get(code);
      if (!stats) {
        stats = {
          code,
          lastKey: '',
          location: 0,
          pressed: false,
          tested: false,
          pressCount: 0,
          chatterCount: 0,
          lastDownAt: null,
          lastUpAt: null,
          lastHoldMs: null,
          lastIntervalMs: null,
          minIntervalMs: null,
          chatterEvents: [],
        };
        keyStats.set(code, stats);
      }
      return stats;
    }

    function pushLog(entry) {
      eventLog.unshift(entry);
      if (eventLog.length > maxLogEntries) {
        eventLog.length = maxLogEntries;
      }
    }

    function handleKeyDown(ev) {
      const code = ev.code || 'Unknown';
      const key = ev.key !== undefined ? ev.key : '';
      const location = typeof ev.location === 'number' ? ev.location : 0;
      const repeat = Boolean(ev.repeat);
      const timestamp = typeof ev.timestamp === 'number' ? ev.timestamp : Date.now();

      const stats = getOrCreateStats(code);
      stats.lastKey = key;
      stats.location = location;

      if (repeat) {
        return {
          code,
          ignoredRepeat: true,
          isChatter: false,
          stats: { ...stats },
        };
      }

      let intervalMs = null;
      let isChatter = false;

      if (stats.lastUpAt !== null) {
        intervalMs = Math.max(0, timestamp - stats.lastUpAt);
        stats.lastIntervalMs = intervalMs;
        if (stats.minIntervalMs === null || intervalMs < stats.minIntervalMs) {
          stats.minIntervalMs = intervalMs;
        }
        if (intervalMs < chatterThresholdMs) {
          isChatter = true;
          stats.chatterCount += 1;
          totalChatter += 1;
          stats.chatterEvents.push({
            timestamp,
            intervalMs,
          });
        }
      }

      stats.pressed = true;
      stats.tested = true;
      stats.pressCount += 1;
      stats.lastDownAt = timestamp;
      totalPresses += 1;

      activeCodes.add(code);
      if (activeCodes.size > maxSimultaneous) {
        maxSimultaneous = activeCodes.size;
      }

      pushLog({
        type: isChatter ? 'chatter' : 'down',
        code,
        key,
        location,
        timestamp,
        intervalMs,
        holdMs: null,
      });

      return {
        code,
        ignoredRepeat: false,
        isChatter,
        intervalMs,
        stats: { ...stats },
      };
    }

    function handleKeyUp(ev) {
      const code = ev.code || 'Unknown';
      const key = ev.key !== undefined ? ev.key : '';
      const location = typeof ev.location === 'number' ? ev.location : 0;
      const timestamp = typeof ev.timestamp === 'number' ? ev.timestamp : Date.now();

      const stats = getOrCreateStats(code);
      stats.lastKey = key;
      stats.location = location;

      const missedKeyDown = !stats.pressed;
      let holdMs = null;
      if (missedKeyDown) {
        stats.tested = true;
        stats.pressCount += 1;
        totalPresses += 1;
      } else if (stats.lastDownAt !== null) {
        holdMs = Math.max(0, timestamp - stats.lastDownAt);
        stats.lastHoldMs = holdMs;
      }

      stats.pressed = false;
      stats.lastUpAt = timestamp;
      activeCodes.delete(code);

      pushLog({
        type: 'up',
        code,
        key,
        location,
        timestamp,
        intervalMs: null,
        holdMs,
        missedKeyDown,
      });

      return {
        code,
        holdMs,
        missedKeyDown,
        stats: { ...stats },
      };
    }

    function releaseAll(timestamp) {
      const ts = typeof timestamp === 'number' ? timestamp : Date.now();
      const released = [];
      for (const code of Array.from(activeCodes)) {
        const stats = keyStats.get(code);
        if (stats) {
          if (stats.lastDownAt !== null) {
            stats.lastHoldMs = Math.max(0, ts - stats.lastDownAt);
          }
          stats.pressed = false;
          stats.lastUpAt = ts;
        }
        activeCodes.delete(code);
        released.push(code);
      }
      return released;
    }

    function setChatterThreshold(ms) {
      const parsed = Number(ms);
      if (Number.isFinite(parsed) && parsed >= 0) {
        chatterThresholdMs = parsed;
      }
      return chatterThresholdMs;
    }

    function getChatterThreshold() {
      return chatterThresholdMs;
    }

    function reset() {
      keyStats = new Map();
      activeCodes = new Set();
      eventLog = [];
      maxSimultaneous = 0;
      totalPresses = 0;
      totalChatter = 0;
    }

    function getKeyStats(code) {
      const stats = keyStats.get(code);
      return stats ? { ...stats, chatterEvents: stats.chatterEvents.slice() } : null;
    }

    function getActiveCodes() {
      return Array.from(activeCodes);
    }

    function getLog() {
      return eventLog.slice();
    }

    function getSummary(layoutCodes) {
      const layoutSet =
        layoutCodes instanceof Set ? layoutCodes : new Set(layoutCodes || []);
      let testedInLayout = 0;
      const extraTestedCodes = [];
      const chatterCodes = [];

      for (const [code, stats] of keyStats.entries()) {
        if (stats.tested) {
          if (layoutSet.has(code)) {
            testedInLayout += 1;
          } else {
            extraTestedCodes.push(code);
          }
        }
        if (stats.chatterCount > 0) {
          chatterCodes.push(code);
        }
      }

      return {
        layoutTotal: layoutSet.size,
        testedInLayout,
        extraTestedCodes,
        activeCount: activeCodes.size,
        maxSimultaneous,
        totalPresses,
        totalChatter,
        chatterCodes,
      };
    }

    function exportReport(layoutMeta) {
      const keysObj = {};
      for (const [code, stats] of keyStats.entries()) {
        keysObj[code] = {
          ...stats,
          chatterEvents: stats.chatterEvents.slice(),
        };
      }
      const layoutCodes =
        layoutMeta && layoutMeta.codes ? layoutMeta.codes : [];
      return {
        exportedAt: new Date().toISOString(),
        chatterThresholdMs,
        layout: layoutMeta
          ? {
              id: layoutMeta.id || null,
              name: layoutMeta.name || null,
              os: layoutMeta.os || null,
            }
          : null,
        summary: getSummary(layoutCodes),
        keys: keysObj,
      };
    }

    return {
      handleKeyDown,
      handleKeyUp,
      releaseAll,
      setChatterThreshold,
      getChatterThreshold,
      reset,
      getKeyStats,
      getActiveCodes,
      getLog,
      getSummary,
      exportReport,
    };
  }

  return {
    createDiagnosticsEngine,
  };
});
