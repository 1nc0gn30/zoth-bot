/**
 * Zoth Bot shareable ring/harness links (pure, no DOM).
 *
 * Encodes the security ring + neural harness into a shareable query
 * string (?ring=&harness=) and parses it back with strict allowlists.
 * Prefill only — pure client-side view state, never dispatches.
 *
 * UMD: works as window.ZothBotShare in the browser and as a CommonJS
 * module under node for unit tests.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.ZothBotShare = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var RINGS = { 0: 'SOVEREIGN', 1: 'SYSADMIN', 2: 'TOOLMASTER', 3: 'SPECTRE' };
  var HARNESSES = {
    hermes: 'HERMES AGENT',
    grok: 'xAI GROK CLI',
    ollama: 'LOCAL OLLAMA',
    copilot: 'HERMES COPILOT'
  };

  function parseBotView(search) {
    var p;
    try {
      p = new URLSearchParams(search || '');
    } catch (e) {
      return null;
    }
    var out = {};
    if (p.has('ring')) {
      var r = p.get('ring');
      if (/^[0-3]$/.test(r) && RINGS[r] !== undefined) out.ring = parseInt(r, 10);
    }
    if (p.has('harness')) {
      var h = (p.get('harness') || '').toLowerCase();
      if (HARNESSES[h] !== undefined) out.harness = h;
    }
    return Object.keys(out).length ? out : null;
  }

  function buildBotQuery(o) {
    var p = new URLSearchParams();
    o = o || {};
    if (RINGS[o.ring] !== undefined) p.set('ring', String(o.ring));
    if (typeof o.harness === 'string' && HARNESSES[o.harness.toLowerCase()] !== undefined) {
      p.set('harness', o.harness.toLowerCase());
    }
    return p.toString() ? '?' + p.toString() : '';
  }

  return {
    RINGS: RINGS,
    HARNESSES: HARNESSES,
    parseBotView: parseBotView,
    buildBotQuery: buildBotQuery
  };
}));
