window.addEventListener('error', function (e) {
  var el = document.getElementById('statusText');
  if (el) el.textContent = '⚠ Script error: ' + e.message + ' (line ' + e.lineno + ')';
});

(function () {
'use strict';

// ================= CONSTANTS =================
var W = 1000, H = 650, PAD = 42;
var FL = PAD, FR = W - PAD, FT = PAD, FB = H - PAD;
var FW = FR - FL, FH = FB - FT;
var PR = 13, BR = 9;
var MAX_PLAYER_MOVE = 0.16;
var aiRunning = false;
var aiRunId = 0;

function $(id) { return document.getElementById(id); }

// ================= FORMATIONS =================
function mk(arr) {
  return arr.map(function (p) { return { x: p[0], y: p[1], role: p[2] }; });
}

var HOME_SHAPES = {
  '4-3-3': mk([
    [0.06,0.50,'GK'],
    [0.18,0.22,'LB'],[0.18,0.40,'CB'],[0.18,0.60,'CB'],[0.18,0.78,'RB'],
    [0.30,0.50,'CDM'],[0.38,0.32,'CM'],[0.42,0.58,'CAM'],
    [0.48,0.22,'LW'],[0.48,0.50,'ST'],[0.48,0.78,'RW']
  ]),
  '4-4-2': mk([
    [0.06,0.50,'GK'],
    [0.18,0.22,'LB'],[0.18,0.40,'CB'],[0.18,0.60,'CB'],[0.18,0.78,'RB'],
    [0.32,0.18,'LM'],[0.32,0.38,'CM'],[0.32,0.62,'CM'],[0.32,0.82,'RM'],
    [0.46,0.35,'ST'],[0.46,0.65,'ST']
  ]),
  '3-5-2': mk([
    [0.06,0.50,'GK'],
    [0.18,0.25,'CB'],[0.18,0.50,'CB'],[0.18,0.75,'CB'],
    [0.32,0.15,'LWB'],[0.32,0.38,'CM'],[0.32,0.62,'CM'],[0.32,0.85,'RWB'],
    [0.46,0.30,'ST'],[0.46,0.50,'ST'],[0.46,0.70,'ST']
  ]),
  '4-2-3-1': mk([
    [0.06,0.50,'GK'],
    [0.18,0.22,'LB'],[0.18,0.40,'CB'],[0.18,0.60,'CB'],[0.18,0.78,'RB'],
    [0.32,0.35,'CDM'],[0.32,0.65,'CDM'],
    [0.44,0.20,'LW'],[0.44,0.50,'CAM'],[0.44,0.80,'RW'],[0.48,0.50,'ST']
  ]),
  '5-3-2': mk([
    [0.06,0.50,'GK'],
    [0.16,0.15,'LWB'],[0.16,0.35,'CB'],[0.16,0.50,'CB'],[0.16,0.65,'CB'],[0.16,0.85,'RWB'],
    [0.32,0.30,'CM'],[0.32,0.50,'CM'],[0.32,0.70,'CM'],
    [0.46,0.35,'ST'],[0.46,0.65,'ST']
  ]),
  '4-1-4-1': mk([
    [0.06,0.50,'GK'],
    [0.18,0.22,'LB'],[0.18,0.40,'CB'],[0.18,0.60,'CB'],[0.18,0.78,'RB'],
    [0.30,0.50,'CDM'],
    [0.40,0.18,'LM'],[0.40,0.40,'CM'],[0.40,0.60,'CM'],[0.40,0.82,'RM'],
    [0.48,0.50,'ST']
  ]),
  '3-4-3': mk([
    [0.06,0.50,'GK'],
    [0.18,0.25,'CB'],[0.18,0.50,'CB'],[0.18,0.75,'CB'],
    [0.32,0.18,'LM'],[0.32,0.40,'CM'],[0.32,0.60,'CM'],[0.32,0.82,'RM'],
    [0.46,0.22,'LW'],[0.46,0.50,'ST'],[0.46,0.78,'RW']
  ]),
  '4-5-1': mk([
    [0.06,0.50,'GK'],
    [0.18,0.22,'LB'],[0.18,0.40,'CB'],[0.18,0.60,'CB'],[0.18,0.78,'RB'],
    [0.32,0.15,'LM'],[0.32,0.35,'CM'],[0.32,0.50,'CM'],[0.32,0.65,'CM'],[0.32,0.85,'RM'],
    [0.48,0.50,'ST']
  ]),
  '5-4-1': mk([
    [0.06,0.50,'GK'],
    [0.16,0.15,'LWB'],[0.16,0.35,'CB'],[0.16,0.50,'CB'],[0.16,0.65,'CB'],[0.16,0.85,'RWB'],
    [0.32,0.20,'LM'],[0.32,0.40,'CM'],[0.32,0.60,'CM'],[0.32,0.80,'RM'],
    [0.48,0.50,'ST']
  ]),
  '4-2-2-2': mk([
    [0.06,0.50,'GK'],
    [0.18,0.22,'LB'],[0.18,0.40,'CB'],[0.18,0.60,'CB'],[0.18,0.78,'RB'],
    [0.30,0.35,'CDM'],[0.30,0.65,'CDM'],
    [0.42,0.25,'LAM'],[0.42,0.75,'RAM'],
    [0.48,0.40,'ST'],[0.48,0.60,'ST']
  ]),
  '2-3-5': mk([
    [0.06,0.50,'GK'],
    [0.18,0.35,'CB'],[0.18,0.65,'CB'],
    [0.30,0.50,'CDM'],[0.40,0.28,'CM'],[0.48,0.50,'CAM'],
    [0.60,0.15,'LW'],[0.58,0.32,'AM'],[0.68,0.50,'ST'],[0.58,0.68,'AM'],[0.60,0.85,'RW']
  ]),
  '2-4-4': mk([
    [0.06,0.50,'GK'],
    [0.18,0.35,'CB'],[0.18,0.65,'CB'],
    [0.35,0.15,'LM'],[0.35,0.35,'CM'],[0.35,0.65,'CM'],[0.35,0.85,'RM'],
    [0.58,0.15,'LW'],[0.62,0.38,'ST'],[0.62,0.62,'ST'],[0.58,0.85,'RW']
  ]),
  '3-2-5': mk([
    [0.06,0.50,'GK'],
    [0.18,0.25,'CB'],[0.18,0.50,'CB'],[0.18,0.75,'CB'],
    [0.30,0.35,'CDM'],[0.30,0.65,'CDM'],
    [0.58,0.15,'LW'],[0.58,0.32,'AM'],[0.65,0.50,'ST'],[0.58,0.68,'AM'],[0.58,0.85,'RW']
  ]),
  '5-2-3': mk([
    [0.06,0.50,'GK'],
    [0.22,0.12,'LWB'],[0.20,0.32,'CB'],[0.20,0.50,'CB'],[0.20,0.68,'CB'],[0.22,0.88,'RWB'],
    [0.35,0.35,'CM'],[0.35,0.65,'CM'],
    [0.58,0.22,'LW'],[0.62,0.50,'ST'],[0.58,0.78,'RW']
  ]),
  '2-2-4-2': mk([
    [0.06,0.50,'GK'],
    [0.18,0.35,'CB'],[0.18,0.65,'CB'],
    [0.30,0.40,'CDM'],[0.30,0.60,'CDM'],
    [0.45,0.15,'LM'],[0.50,0.40,'CAM'],[0.50,0.60,'CAM'],[0.45,0.85,'RM'],
    [0.62,0.38,'ST'],[0.62,0.62,'ST']
  ])
};

var ROLE_MIRROR = {
  'LB':'RB','RB':'LB','LWB':'RWB','RWB':'LWB','LM':'RM','RM':'LM',
  'LW':'RW','RW':'LW','LAM':'RAM','RAM':'LAM'
};

function mirrorFormation(f) {
  return f.map(function (p) {
    return {
      x: Math.round((1 - p.x) * 10000) / 10000,
      y: p.y,
      role: ROLE_MIRROR[p.role] || p.role
    };
  });
}

var AWAY_SHAPES = {};
Object.keys(HOME_SHAPES).forEach(function (k) {
  AWAY_SHAPES[k] = mirrorFormation(HOME_SHAPES[k]);
});

var BASES = ['4-3-3','4-4-2','3-5-2','4-2-3-1','5-3-2','4-1-4-1','3-4-3','4-5-1','5-4-1','4-2-2-2'];
var IPSHAPES = ['2-3-5','2-4-4','3-2-5','5-2-3','2-2-4-2'];

// ================= FORMATION-CODE PARSER =================
function parseFormationCode(str) {
  if (typeof str !== 'string') return null;
  var cleaned = str.trim().replace(/\s+/g, '').replace(/[–—_]/g, '-');
  if (!cleaned) return null;
  var parts = cleaned.split('-');
  if (parts.length < 2 || parts.length > 6) return null;
  var nums = [];
  for (var i = 0; i < parts.length; i++) {
    if (!/^\d+$/.test(parts[i])) return null;
    var n = parseInt(parts[i], 10);
    if (n < 1 || n > 6) return null;
    nums.push(n);
  }
  var sum = 0;
  for (var j = 0; j < nums.length; j++) sum += nums[j];
  if (sum !== 10) return null;
  return nums;
}

function buildFormationFromNums(nums, side) {
  var isHome = (side !== 'away');
  var outfield = [];
  var lines = nums;
  var totalLines = lines.length;

  var xStart = isHome ? 0.18 : 0.82;
  var xEnd   = isHome ? 0.48 : 0.52;
  var xStep  = (totalLines > 1) ? (xEnd - xStart) / (totalLines - 1) : 0;

  for (var li = 0; li < totalLines; li++) {
    var count = lines[li];
    var x = (totalLines === 1) ? (xStart + xEnd) / 2 : (xStart + xStep * li);

    if (count === 1) {
      var role = (li === 0) ? 'CB' : (li === totalLines - 1 ? 'ST' : 'CM');
      outfield.push({ x: x, y: 0.50, role: role });
    } else if (count === 2) {
      var r0 = (li === 0) ? 'CB' : (li === totalLines - 1 ? 'ST' : 'CM');
      outfield.push({ x: x, y: 0.38, role: r0 });
      outfield.push({ x: x, y: 0.62, role: r0 });
    } else if (count === 3) {
      var midRole = (li === 0) ? 'CB' : (li === totalLines - 1 ? 'ST' : 'CM');
      outfield.push({ x: x, y: 0.22, role: (li === 0 ? 'LB' : (li === totalLines - 1 ? 'LW' : 'LM')) });
      outfield.push({ x: x, y: 0.50, role: midRole });
      outfield.push({ x: x, y: 0.78, role: (li === 0 ? 'RB' : (li === totalLines - 1 ? 'RW' : 'RM')) });
    } else if (count === 4) {
      var r = (li === 0) ? ['LB','CB','CB','RB'] : ['LM','CM','CM','RM'];
      if (li === totalLines - 1) r = ['LW','ST','ST','RW'];
      outfield.push({ x: x, y: 0.18, role: r[0] });
      outfield.push({ x: x, y: 0.40, role: r[1] });
      outfield.push({ x: x, y: 0.60, role: r[2] });
      outfield.push({ x: x, y: 0.82, role: r[3] });
    } else if (count >= 5) {
      outfield.push({ x: x, y: 0.10, role: (li === 0 ? 'LWB' : 'LM') });
      outfield.push({ x: x, y: 0.30, role: (li === 0 ? 'CB' : 'CM') });
      outfield.push({ x: x, y: 0.50, role: (li === 0 ? 'CB' : (li === totalLines - 1 ? 'ST' : 'CAM')) });
      outfield.push({ x: x, y: 0.70, role: (li === 0 ? 'CB' : 'CM') });
      outfield.push({ x: x, y: 0.90, role: (li === 0 ? 'RWB' : 'RM') });
    }
  }

  var gkX = isHome ? 0.06 : 0.94;
  var full = [{ x: gkX, y: 0.50, role: 'GK' }].concat(outfield);
  if (!isHome) full = mirrorFormation(full);
  if (full.length > 11) full = full.slice(0, 11);
  return full;
}

function resolveFormation(name, side) {
  if (!name) return null;
  var key = name.trim();
  if (!key) return null;
  var lib = (side === 'away') ? AWAY_SHAPES : HOME_SHAPES;
  if (lib[key]) {
    return lib[key].map(function (p) { return { x: p.x, y: p.y, role: p.role }; });
  }
  var nums = parseFormationCode(key);
  if (!nums) return null;
  return buildFormationFromNums(nums, side);
}

function isValidFormationName(name) {
  if (!name) return false;
  var key = name.trim();
  if (!key) return false;
  if (Object.keys(HOME_SHAPES).indexOf(key) !== -1) return true;
  return parseFormationCode(key) !== null;
}

// ================= COLORS =================
var COLORS = {
  pitchBase: '#1f4a30', pitchStripe: '#245839', line: '#e9f3e9', lineLight: '#c0ddc0',
  homeBASE: { fill:'#b8dcc4', stroke:'#1b3f28', text:'#16301f' },
  homeIP:   { fill:'#d4f0dc', stroke:'#1e4a2e', text:'#1e3b2f' },
  homeOOP:  { fill:'#6aa885', stroke:'#2e5a3f', text:'#eaf2ec' },
  homeTR:   { fill:'#a8d4b8', stroke:'#3e6a52', text:'#1e3b2f' },
  awayBASE: { fill:'#e8c898', stroke:'#7a5428', text:'#3f2a10' },
  awayIP:   { fill:'#ffe0b0', stroke:'#9e6b3a', text:'#4a2e1a' },
  awayOOP:  { fill:'#a87848', stroke:'#6a4828', text:'#fff4e0' },
  awayTR:   { fill:'#d4a878', stroke:'#8a5c38', text:'#4a2e1a' },
  ball: '#ffd966', ballOutline: '#b38f40',
  press: '#ff7b72', pass: '#79c0ff'
};

function roleBadgeColor(role) {
  if (role === 'GK') return '#f2cc60';
  if (/^(LB|RB|LWB|RWB)$/.test(role)) return '#79c0ff';
  if (role === 'CB') return '#56d4dd';
  if (role === 'CDM') return '#5a9bd4';
  if (/^(CM|LM|RM|CAM|LAM|RAM|AM)$/.test(role)) return '#7ec99a';
  if (/^(ST|LW|RW)$/.test(role)) return '#ff7b72';
  return '#8b949e';
}

// ================= STATE =================
// Four independent phases per team: BASE, IP, OOP, TRANS.
function makeTeam() {
  return {
    base: null, ip: null, oop: null, trans: null,
    phase: 'BASE',   // default visible phase
    morph: 0,
    carrier: null,
    pos: { BASE: [], IP: [], OOP: [], TRANS: [] }
  };
}

var state = {
  home: makeTeam(),
  away: makeTeam(),
  ball: { x: 0.5, y: 0.5 },
  score: { home: 0, away: 0 },
  mode: '2p',
  matchLength: 10,
  matchOver: false,
  actionLog: [],
  turn: { activeTeam: 'home', turnNumber: 1, apMax: 4, apLeft: 4 },
  ui: {
    defLine: false, ballVisible: true,
    homeVis: true, awayVis: true,
    tool: null, pressing: [], passing: [],
    drag: null, dragIndex: -1, dragLineType: null, drawing: null,
    hover: null, selection: {}, snapGuides: null, playback: {home:null,away:null},
    passMode:null, passAnim:null, laneDown:false, laneSource:null,
    trail: [], carrier: null, selectedLine: null, flipped: false,
    zoneOverlay: 'off', roleBadges: true, miniMap: true,
    defLineX: {home:0.25, away:0.75}, snapDefence: false,
    breathe: {home:{on:false}, away:{on:false}}, ambience:false,
    visual: {}, fadingOut: [], raf: null, rafActive:false
  }
};
var DEFAULT_TURN = { activeTeam: 'home', turnNumber: 1, apMax: 4, apLeft: 4 };

var snaps = [], snapIdx = -1;
var SNAP_LIMIT = 60;

// ================= DOM =================
var canvas = $('pitchCanvas');
var ctx = canvas.getContext('2d');
var phaseLabelEl = $('phaseLabel');
var statusEl = $('statusText');

function showToast(kind, title, body) {
  var stack = $('toastStack');
  while (stack.children.length >= 3) stack.removeChild(stack.firstElementChild);
  var toast = document.createElement('div');
  toast.className = 'toast ' + (kind || 'info');
  var strong = document.createElement('strong');
  strong.textContent = title;
  var text = document.createElement('span');
  text.textContent = body || '';
  var close = document.createElement('button');
  close.className = 'toast-close';
  close.textContent = '×';
  toast.appendChild(strong); toast.appendChild(text); toast.appendChild(close);
  stack.appendChild(toast);
  var timer = setTimeout(function () { if (toast.parentNode) toast.parentNode.removeChild(toast); }, 2600);
  toast.addEventListener('mouseenter', function () { clearTimeout(timer); });
  close.addEventListener('click', function () { clearTimeout(timer); if (toast.parentNode) toast.parentNode.removeChild(toast); });
}
var tooltipEl = $('customTooltip');
var tooltipTimer = null;
function showTooltip(el) {
  clearTimeout(tooltipTimer);
  tooltipTimer = setTimeout(function () {
    if (state.ui.drag || $('contextMenu').style.display === 'block') return;
    var tip = el.getAttribute('data-tip') || el.title;
    if (!tip) return;
    tooltipEl.textContent = tip;
    tooltipEl.style.display = 'block';
    var r = el.getBoundingRect ? el.getBoundingRect() : el.getBoundingClientRect();
    var tr = tooltipEl.getBoundingClientRect();
    var left = Math.max(8, Math.min(window.innerWidth - tr.width - 8, r.left));
    var top = r.bottom + 8 + tr.height > window.innerHeight ? r.top - tr.height - 8 : r.bottom + 8;
    tooltipEl.style.left = left + 'px'; tooltipEl.style.top = top + 'px';
  }, 500);
}
function hideTooltip() { clearTimeout(tooltipTimer); tooltipEl.style.display = 'none'; }

// ================= COORDS =================
function toCX(rx) { return state.ui.flipped ? FL + (1 - rx) * FW : FL + rx * FW; }
function toCY(ry) { return FT + ry * FH; }
function toRX(cx) { var rx = (cx - FL) / FW; return state.ui.flipped ? 1 - rx : rx; }
function toRY(cy) { return (cy - FT) / FH; }

var REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
function easeInOut(t) { return t < 0.5 ? 2*t*t : 1-Math.pow(-2*t+2,2)/2; }
function ensureVisual(k) {
  if (!state.ui.visual[k]) state.ui.visual[k] = {};
  var data = playersOf(k);
  var vw = state.ui.visual[k];
  data.forEach(function (p, i) {
    if (!vw[i]) vw[i] = {x:p.x,y:p.y,tx:p.x,ty:p.y,tween:null,opacity:1,scale:1};
  });
  Object.keys(vw).forEach(function (key) { if (+key >= data.length) delete vw[key]; });
  return vw;
}
function tweenPlayers(k, duration) {
  if (REDUCED_MOTION) { duration = 0; }
  var data = playersOf(k);
  var vw = ensureVisual(k);
  var now = performance.now();
  data.forEach(function (p, i) {
    var v = vw[i];
    if (!v) return;
    v.tx = p.x; v.ty = p.y;
    v.tween = duration ? {fromX:v.x,fromY:v.y,toX:p.x,toY:p.y,start:now,duration:duration} : null;
    if (!duration) { v.x=p.x; v.y=p.y; }
  });
  startRaf();
}
function startRaf() {
  if (state.ui.rafActive) return;
  state.ui.rafActive = true;
  state.ui.raf = requestAnimationFrame(rafTick);
}
function rafTick(now) {
  var active = false;
  ['home','away'].forEach(function (k) {
    var vw = ensureVisual(k);
    var data = playersOf(k);
    Object.keys(vw).forEach(function (key) {
      var i = +key, v = vw[key];
      if (v.tween) {
        var q = Math.max(0, Math.min(1, (now-v.tween.start)/v.tween.duration));
        var e = easeOutCubic(q);
        v.x = v.tween.fromX+(v.tween.toX-v.tween.fromX)*e;
        v.y = v.tween.fromY+(v.tween.toY-v.tween.fromY)*e;
        if (q >= 1) v.tween = null; else active = true;
      }
    });
    if (state.ui.playback[k]) active = true;
  });
  if (state.ui.playback.home) updatePlayback('home', now);
  if (state.ui.playback.away) updatePlayback('away', now);
  if (state.ui.playback.home || state.ui.playback.away) syncUI();
  render();
  if (active) state.ui.raf = requestAnimationFrame(rafTick);
  else { state.ui.rafActive=false; state.ui.raf=null; }
}

function updatePlayback(k, now) {
  if (!state.ui.playback[k].start) state.ui.playback[k].start=now;
  var p=state.ui.playback[k];
  var elapsed=(now-p.start)%4800;
  var value=elapsed<2400?elapsed/2400*100:(1-(elapsed-2400)/2400)*100;
  var t=state[k];
  t.phase='MORPH'; t.morph=REDUCED_MOTION? (elapsed<2400?100:0):value;
}

// ================= VISIBILITY =================
function teamVisible(k) {
  return k === 'home' ? state.ui.homeVis : state.ui.awayVis;
}

// ================= PHASE HELPERS =================
// A team is always in one of BASE / IP / OOP / TRANS / MORPH.
// MORPH only interpolates IP <-> OOP (Base and Trans are discrete phases).
function editPhaseOf(k) {
  var t = state[k];
  if (t.phase === 'MORPH') {
    if (t.morph <= 0) return 'IP';
    if (t.morph >= 100) return 'OOP';
    return null;
  }
  if (t.phase === 'BASE') return 'BASE';
  if (t.phase === 'IP') return 'IP';
  if (t.phase === 'OOP') return 'OOP';
  if (t.phase === 'TRANS') return 'TRANS';
  return 'BASE';
}

// What players should currently be drawn for a team.
function playersOf(k) {
  var t = state[k];

  if (t.phase === 'BASE')  return t.pos.BASE;
  if (t.phase === 'TRANS') return t.pos.TRANS;
  if (t.phase === 'IP') {
    return t.pos.IP.length ? t.pos.IP : t.pos.BASE;
  }
  if (t.phase === 'OOP') {
    return t.pos.OOP.length ? t.pos.OOP : t.pos.BASE;
  }

  // MORPH: interpolate IP <-> OOP (fall back to Base where unset)
  var ip  = t.pos.IP.length  ? t.pos.IP  : t.pos.BASE;
  var oop = t.pos.OOP.length ? t.pos.OOP : t.pos.BASE;
  if (!ip.length && !oop.length) return [];
  if (!ip.length) return oop;
  if (!oop.length) return ip;
  var f = t.morph / 100;
  return ip.map(function (p, i) {
    var q = oop[i] || p;
    return {
      x: p.x + (q.x - p.x) * f,
      y: p.y + (q.y - p.y) * f,
      role: f < 0.5 ? p.role : q.role
    };
  });
}

function colorOf(k) {
  var t = state[k];
  var pre = (k === 'home') ? 'home' : 'away';
  if (t.phase === 'BASE')  return COLORS[pre + 'BASE'];
  if (t.phase === 'TRANS') return COLORS[pre + 'TR'];
  if (t.phase === 'IP')    return COLORS[pre + 'IP'];
  if (t.phase === 'OOP')   return COLORS[pre + 'OOP'];
  if (t.phase === 'MORPH') return COLORS[pre + (t.morph < 50 ? 'IP' : 'OOP')];
  return COLORS[pre + 'BASE'];
}

// Which array should receive drags while the team is in its current phase?
// Always matches what the user is visually editing.
function dragArrayOf(k) {
  var t = state[k];
  if (t.phase === 'BASE')  return t.pos.BASE;
  if (t.phase === 'TRANS') return t.pos.TRANS;
  if (t.phase === 'IP')    return t.pos.IP.length  ? t.pos.IP  : t.pos.BASE;
  if (t.phase === 'OOP')   return t.pos.OOP.length ? t.pos.OOP : t.pos.BASE;
  return null; // MORPH preview — not directly draggable
}

// ================= CURVE HELPERS =================
function lineCtrl(l) {
  if (typeof l.cx === 'number' && typeof l.cy === 'number') {
    return { cx: l.cx, cy: l.cy };
  }
  return { cx: (l.x1 + l.x2) / 2, cy: (l.y1 + l.y2) / 2 };
}

function bezierMid(l) {
  var c = lineCtrl(l);
  return {
    x: 0.25 * l.x1 + 0.5 * c.cx + 0.25 * l.x2,
    y: 0.25 * l.y1 + 0.5 * c.cy + 0.25 * l.y2
  };
}

function makeLine(x1, y1, x2, y2) {
  var dx = x2 - x1, dy = y2 - y1;
  var len = Math.hypot(dx, dy);
  if (len < 1e-6) {
    return { x1: x1, y1: y1, x2: x2, y2: y2, cx: (x1 + x2) / 2, cy: (y1 + y2) / 2 };
  }
  var perpX = -dy / len, perpY = dx / len;
  var offset = 0.15 * len;
  var midX = (x1 + x2) / 2, midY = (y1 + y2) / 2;
  return {
    x1: x1, y1: y1, x2: x2, y2: y2,
    cx: midX + perpX * offset,
    cy: midY + perpY * offset
  };
}

// ================= DRAW =================
function drawPitch() {
  ctx.fillStyle = COLORS.pitchBase;
  ctx.fillRect(FL, FT, FW, FH);

  var stripes = 12, sw = FW / stripes;
  for (var i = 0; i < stripes; i++) {
    if (i % 2 === 0) {
      ctx.fillStyle = COLORS.pitchStripe;
      ctx.fillRect(FL + i * sw, FT, sw, FH);
    }
  }

  var grad = ctx.createRadialGradient(FL + FW / 2, FT + FH / 2, FH * 0.2, FL + FW / 2, FT + FH / 2, FH * 0.9);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = grad;
  ctx.fillRect(FL, FT, FW, FH);

  ctx.lineWidth = 2.5;
  ctx.strokeStyle = COLORS.line;
  ctx.strokeRect(FL, FT, FW, FH);

  ctx.beginPath();
  ctx.moveTo(FL + FW / 2, FT);
  ctx.lineTo(FL + FW / 2, FB);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(FL + FW / 2, FT + FH / 2, FH * 0.14, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(FL + FW / 2, FT + FH / 2, 3.5, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.line;
  ctx.fill();

  var pw = FW * 0.16, ph = FH * 0.48, gaw = FW * 0.06, gah = FH * 0.24;
  ctx.lineWidth = 2.2;
  ctx.strokeRect(FL, FT + (FH - ph) / 2, pw, ph);
  ctx.strokeRect(FL, FT + (FH - gah) / 2, gaw, gah);
  ctx.strokeRect(FR - pw, FT + (FH - ph) / 2, pw, ph);
  ctx.strokeRect(FR - gaw, FT + (FH - gah) / 2, gaw, gah);

  ctx.fillStyle = COLORS.line;
  ctx.beginPath(); ctx.arc(FL + pw - 12, FT + FH / 2, 3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(FR - pw + 12, FT + FH / 2, 3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(FL + pw - 12, FT + FH / 2, 16, -Math.PI / 3, Math.PI / 3); ctx.stroke();
  ctx.beginPath(); ctx.arc(FR - pw + 12, FT + FH / 2, 16, Math.PI - Math.PI / 3, Math.PI + Math.PI / 3); ctx.stroke();

  var cr = 8;
  ctx.beginPath(); ctx.arc(FL, FT, cr, 0, Math.PI / 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(FR, FT, cr, Math.PI / 2, Math.PI); ctx.stroke();
  ctx.beginPath(); ctx.arc(FL, FB, cr, -Math.PI / 2, 0); ctx.stroke();
  ctx.beginPath(); ctx.arc(FR, FB, cr, Math.PI, Math.PI * 1.5); ctx.stroke();

  ctx.lineWidth = 3.5;
  ctx.strokeStyle = COLORS.lineLight;
  ctx.strokeRect(FL - 12, FT + FH / 2 - 22, 12, 44);
  ctx.strokeRect(FR, FT + FH / 2 - 22, 12, 44);
}

function drawZones() {
  var mode = state.ui.zoneOverlay;
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.055)';
  var tw = FW / 3;
  if (mode === 'thirds') {
    ctx.fillRect(FL,FT,tw,FH); ctx.fillRect(FL+2*tw,FT,tw,FH);
  } else if (mode === 'halfspaces') {
    ctx.fillRect(toCX(state.ui.flipped ? 0.68 : 0.32)-10,FT,FW*.12,FH);
    ctx.fillRect(toCX(state.ui.flipped ? 0.32 : 0.68)-10,FT,FW*.12,FH);
  } else if (mode === 'final') {
    ctx.fillRect(state.ui.flipped ? FL : FL+2*tw,FT,tw,FH);
  } else if (mode === 'buildup') {
    ctx.fillRect(state.ui.flipped ? FL+2*tw : FL,FT,tw,FH);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.15)';
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 6]);
  for (var j = 1; j < 3; j++) {
    var x = FL + j * tw;
    ctx.beginPath(); ctx.moveTo(x, FT); ctx.lineTo(x, FB); ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.font = '600 10px Inter, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  if (mode === 'thirds') {
    ctx.fillText('DEF THIRD', FL + tw/2, FB - 6);
    ctx.fillText('MIDDLE THIRD', FL + FW/2, FB - 6);
    ctx.fillText('ATT THIRD', FL + 5*tw/2, FB - 6);
  }
  ctx.restore();
}

function drawDefLine() {
  ctx.save();
  ctx.strokeStyle = 'rgba(255,120,120,0.55)';
  ctx.lineWidth = 1.8;
  ctx.setLineDash([8, 5]);
  var hx = toCX(state.ui.defLineX.home), ax = toCX(state.ui.defLineX.away);
  ctx.beginPath(); ctx.moveTo(hx, FT + 4); ctx.lineTo(hx, FB - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax, FT + 4); ctx.lineTo(ax, FB - 4); ctx.stroke();
  ctx.setLineDash([]);
  ctx.font = '600 9px Inter, sans-serif';
  ctx.fillStyle = 'rgba(255,120,120,0.7)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText('HOME DEF LINE', hx, FT + 6);
  ctx.fillText('AWAY DEF LINE', ax, FT + 6);
  [hx,ax].forEach(function (hxv) {
    ctx.beginPath(); ctx.arc(hxv, FT+FH/2,7,0,Math.PI*2);
    ctx.fillStyle='#f85149'; ctx.fill();
    ctx.strokeStyle='#fff'; ctx.lineWidth=1.5; ctx.stroke();
  });
  ctx.restore();
}

function drawPlayer(p, k, c) {
  var vw = state.ui.visual[k];
  var vIndex = -1;
  var list = playersOf(k);
  for (var li=0; li<list.length; li++) { if (list[li] === p) { vIndex=li; break; } }
  var visual = vw && vw[vIndex];
  var vx = visual ? visual.x : p.x, vy = visual ? visual.y : p.y;
  var cx = toCX(vx), cy = toCY(vy);
  var scale = visual ? visual.scale || 1 : 1;
  var isSelected = state.ui.selection[k + ':' + vIndex];
  var carrier = state[k].carrier === vIndex;
  var dragging = state.ui.drag === 'player' && state.ui.dragTeam === k && state.ui.dragIndex === state.ui.hoverIndex;
  if (scale !== 1) cx = cx;
  ctx.save();
  ctx.globalAlpha = visual ? visual.opacity || 1 : 1;
  ctx.translate(cx, cy); ctx.scale(scale, scale); cx = 0; cy = 0;

  ctx.beginPath();
  ctx.arc(cx + 2, cy + 2, PR + 1, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, PR, 0, Math.PI * 2);
  ctx.fillStyle = c.fill;
  ctx.fill();
  ctx.strokeStyle = dragging ? '#ffffff' : c.stroke;
  ctx.lineWidth = dragging ? 3.5 : 2.2;
  ctx.stroke();

  if (isSelected) {
    ctx.beginPath(); ctx.arc(0,0,PR+5,0,Math.PI*2);
    ctx.strokeStyle='#58a6ff'; ctx.lineWidth=2; ctx.stroke();
  }
  if (carrier) {
    ctx.beginPath(); ctx.arc(0,0,PR+7+Math.sin(performance.now()/220)*1.5,0,Math.PI*2);
    ctx.strokeStyle='#ffd966'; ctx.lineWidth=2; ctx.stroke();
  }

  ctx.beginPath();
  ctx.arc(cx - 3, cy - 3, 3, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.fill();

  ctx.font = '600 9px "Inter", "Segoe UI", monospace';
  ctx.fillStyle = c.text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  var role = state.ui.flipped ? (ROLE_MIRROR[p.role] || p.role) : p.role;
  if (state.ui.roleBadges) {
    var badge = roleBadgeColor(role);
    ctx.beginPath(); ctx.arc(cx-8,cy-8,2.5,0,Math.PI*2);
    ctx.fillStyle=badge; ctx.fill();
  }
  ctx.fillText(role, cx, cy + 1);
  ctx.restore();
}

function drawPlayers() {
  ['home', 'away'].forEach(function (k) {
    if (!teamVisible(k)) return;
    var list = playersOf(k);
    var c = colorOf(k);
    list.forEach(function (p) { drawPlayer(p, k, c); });
  });
}

function drawBall() {
  if(state.ui.trail.length>1){
    ctx.save(); ctx.lineCap='round';
    for(var ti=1;ti<state.ui.trail.length;ti++){
      var a=state.ui.trail[ti-1],b=state.ui.trail[ti];
      ctx.beginPath();ctx.moveTo(toCX(a.x),toCY(a.y));ctx.lineTo(toCX(b.x),toCY(b.y));
      ctx.strokeStyle='rgba(255,217,102,'+(.5*ti/state.ui.trail.length)+')';
      ctx.lineWidth=1+4*ti/state.ui.trail.length;ctx.stroke();
    }
    ctx.restore();
  }
  if (!state.ui.ballVisible) return;
  var bx = toCX(state.ball.x), by = toCY(state.ball.y);
  var dragging = state.ui.drag === 'ball';

  ctx.beginPath();
  ctx.arc(bx + 2, by + 2, BR + 1, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(bx, by, BR, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.ball;
  ctx.fill();
  ctx.strokeStyle = dragging ? '#ffffff' : COLORS.ballOutline;
  ctx.lineWidth = dragging ? 3.5 : 2.5;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(bx - 2, by - 2, 2.5, 0, Math.PI * 2);
  ctx.fillStyle = '#fff9e0';
  ctx.fill();
}

function drawCurvedArrow(l, color, dashed) {
  var x1 = toCX(l.x1), y1 = toCY(l.y1);
  var x2 = toCX(l.x2), y2 = toCY(l.y2);
  var c = lineCtrl(l);
  var cx = toCX(c.cx), cy = toCY(c.cy);

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  if (dashed) ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(cx, cy, x2, y2);
  ctx.stroke();
  ctx.setLineDash([]);

  var ang = Math.atan2(y2 - cy, x2 - cx);
  if (Math.abs(x2 - cx) < 1e-6 && Math.abs(y2 - cy) < 1e-6) {
    ang = Math.atan2(y2 - y1, x2 - x1);
  }
  var ah = 9;
  var style = l.endStyle || 'arrow';
  function arrowAt(px,py,angle) {
    ctx.beginPath();
    ctx.moveTo(px,py);
    ctx.lineTo(px-ah*Math.cos(angle-Math.PI/7),py-ah*Math.sin(angle-Math.PI/7));
    ctx.lineTo(px-ah*Math.cos(angle+Math.PI/7),py-ah*Math.sin(angle+Math.PI/7));
    ctx.closePath(); ctx.fillStyle=color; ctx.fill();
  }
  if (style !== 'run-line') {
    if (style === 'double-arrow') {
      var ang0 = Math.atan2(cy-y1, cx-x1);
      arrowAt(x1,y1,ang0); arrowAt(x2,y2,ang);
    } else if (style === 'blocked-line') {
      ctx.beginPath();
      ctx.moveTo(x2-5*Math.cos(ang-Math.PI/2),y2-5*Math.sin(ang-Math.PI/2));
      ctx.lineTo(x2+5*Math.cos(ang-Math.PI/2),y2+5*Math.sin(ang-Math.PI/2));
      ctx.strokeStyle=color; ctx.lineWidth=3; ctx.stroke();
    } else arrowAt(x2,y2,ang);
  } else {
    ctx.beginPath(); ctx.arc(x2,y2,3,0,Math.PI*2); ctx.fillStyle=color; ctx.fill();
  }
  ctx.restore();
}

function drawLineHandles() {
  ['pressing', 'passing'].forEach(function (kind) {
    var arr = state.ui[kind];
    var color = (kind === 'pressing') ? COLORS.press : COLORS.pass;
    arr.forEach(function (l) {
      var m = bezierMid(l);
      var mx = toCX(m.x), my = toCY(m.y);
      ctx.beginPath();
      ctx.arc(mx, my, 6, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(mx, my, 4, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    });
  });
}

function drawLines() {
  state.ui.pressing.forEach(function (l) {
    drawCurvedArrow(l, COLORS.press, true);
  });
  state.ui.passing.forEach(function (l) {
    drawCurvedArrow(l, COLORS.pass, false);
  });
  if(state.ui.passAnim) {
    ctx.save();ctx.globalAlpha=.65;drawCurvedArrow(state.ui.passAnim.line,COLORS.pass,false);ctx.restore();
  }
  if (state.ui.drawing) {
    var d = state.ui.drawing;
    var preview = makeLine(d.x1, d.y1, d.x2, d.y2);
    drawCurvedArrow(preview,
      d.tool === 'press' ? COLORS.press : COLORS.pass,
      d.tool === 'press');
  }
}

function phaseText(t) {
  if (t.phase === 'MORPH') return 'MORPH ' + t.morph + '%';
  if (t.phase === 'BASE')  return 'BASE · ' + (t.base || '—');
  if (t.phase === 'TRANS') return 'TRANS · ' + (t.trans || '—');
  if (t.phase === 'IP') {
    if (t.ip) return 'IP · ' + t.ip;
    return 'IP · —' + (t.base ? ' (showing BASE)' : '');
  }
  if (t.phase === 'OOP') {
    if (t.oop) return 'OOP · ' + t.oop;
    return 'OOP · —' + (t.base ? ' (showing BASE)' : '');
  }
  return '—';
}

function updatePhaseLabel() {
  var h = state.home, a = state.away;
  var hTag = state.ui.homeVis
    ? '<span class="team-home">HOME</span> <span class="phase-tag">' + phaseText(h) + '</span>'
    : '<span class="team-home">HOME</span> <span class="team-hidden">hidden</span>';
  var aTag = state.ui.awayVis
    ? '<span class="team-away">AWAY</span> <span class="phase-tag">' + phaseText(a) + '</span>'
    : '<span class="team-away">AWAY</span> <span class="team-hidden">hidden</span>';
  phaseLabelEl.innerHTML = hTag + ' &nbsp;·&nbsp; ' + aTag;
  if(state.ui.flipped)phaseLabelEl.innerHTML+='<span class="flipped-badge show"> · Flipped view</span>';
}

function drawBoxSelect(){
  var b=state.ui.boxSelect;if(!b)return;
  var x1=toCX(b.x1),x2=toCX(b.x2),y1=toCY(b.y1),y2=toCY(b.y2);
  ctx.save();ctx.fillStyle='rgba(88,166,255,.08)';ctx.strokeStyle='#58a6ff';ctx.setLineDash([6,4]);
  ctx.fillRect(Math.min(x1,x2),Math.min(y1,y2),Math.abs(x2-x1),Math.abs(y2-y1));
  ctx.strokeRect(Math.min(x1,x2),Math.min(y1,y2),Math.abs(x2-x1),Math.abs(y2-y1));ctx.restore();
}

function drawSnapGuides(){
  var g=state.ui.snapGuides;if(!g)return;
  ctx.save();ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=1;ctx.setLineDash([5,5]);
  if(g.x!=null){ctx.beginPath();ctx.moveTo(toCX(g.x),FT);ctx.lineTo(toCX(g.x),FB);ctx.stroke();}
  if(g.y!=null){ctx.beginPath();ctx.moveTo(FL,toCY(g.y));ctx.lineTo(FR,toCY(g.y));ctx.stroke();}
  ctx.restore();
}

function drawLanePreview(){
  if(!state.ui.laneDown||!state.ui.laneSource)return;
  var src=state.ui.laneSource,p=playersOf(src.team)[src.index];if(!p)return;
  var goalDir=src.team==='home'?1:-1;
  var candidates=[];
  playersOf(src.team).forEach(function(q,i){if(i!==src.index){var dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy),angle=Math.abs(Math.atan2(dy,dx)-Math.atan2(goalDir,0));if(d<=.30&&(angle<=Math.PI/5||d<.15))candidates.push({p:q,i:i,d:d});}});
  candidates.sort(function(a,b){return a.d-b.d;}).slice(0,4).forEach(function(c){
    ctx.save();ctx.setLineDash([5,5]);ctx.strokeStyle='rgba(121,192,255,.35)';ctx.lineWidth=1.5;
    ctx.beginPath();ctx.moveTo(toCX(p.x),toCY(p.y));ctx.lineTo(toCX(c.p.x),toCY(c.p.y));ctx.stroke();ctx.restore();
  });
}

function drawMiniMap() {
  var mini = $('miniMap');
  if (!state.ui.miniMap) { mini.style.display='none'; return; }
  if (window.innerWidth < 700) { mini.style.display='none'; return; }
  mini.style.display='block';
  var mctx = mini.getContext('2d');
  mctx.clearRect(0,0,120,78);
  mctx.strokeStyle='rgba(255,255,255,.6)'; mctx.lineWidth=1;
  mctx.strokeRect(5,5,110,68); mctx.beginPath();
  mctx.moveTo(60,5); mctx.lineTo(60,73); mctx.stroke();
  mctx.beginPath(); mctx.arc(60,39,8,0,Math.PI*2); mctx.stroke();
  ['home','away'].forEach(function(k) {
    if (!teamVisible(k)) return;
    var list=playersOf(k);
    list.forEach(function(p,i) {
      var vx=visualX(k,i,p.x), vy=visualY(k,i,p.y);
      mctx.beginPath(); mctx.arc(5+vx*110,5+vy*68,2.5,0,Math.PI*2);
      mctx.fillStyle=k==='home'?'#b8dcc4':'#e8c898'; mctx.fill();
    });
  });
  if (state.ui.ballVisible) {
    mctx.beginPath(); mctx.arc(5+state.ball.x*110,5+state.ball.y*68,2.5,0,Math.PI*2);
    mctx.fillStyle=COLORS.ball; mctx.fill();
  }
}
function visualX(k,i,fallback) { var v=state.ui.visual[k]&&state.ui.visual[k][i]; return v?v.x:fallback; }
function visualY(k,i,fallback) { var v=state.ui.visual[k]&&state.ui.visual[k][i]; return v?v.y:fallback; }
function syncVisualPlayer(k,i,p) {
  var visual=state.ui.visual[k]&&state.ui.visual[k][i];
  if(!visual)return;
  visual.x=p.x;
  visual.y=p.y;
  visual.tx=p.x;
  visual.ty=p.y;
  visual.tween=null;
}

function updateStatus() {
  var players=playersOf('home').length+playersOf('away').length;
  var drawings=state.ui.pressing.length+state.ui.passing.length;
  var teamName=state.turn.activeTeam.toUpperCase();
  var turnText='Turn '+state.turn.turnNumber+' · '+teamName+' · '+state.turn.apLeft+'/'+state.turn.apMax+' AP';
  var badge=$('turnBadge');
  if(badge)badge.textContent=turnText;
  var scoreboard=$('scoreboard');
  if(scoreboard)scoreboard.textContent='HOME '+state.score.home+' – '+state.score.away+' AWAY';
  var detail=(players===0)?'Choose a formation to begin · drag to reposition':
    'Home '+phaseText(state.home)+' · Away '+phaseText(state.away)+' · '+players+' players · '+
    (state.ui.ballVisible?'ball '+(state.home.carrier!==null?'HOME carrier':state.away.carrier!==null?'AWAY carrier':'free'):'ball hidden')+' · '+drawings+' drawings';
  if (state.ui.tool) detail=(state.ui.tool==='press'?'Pressing Trigger':'Passing Line')+' tool active — drag to draw · Esc cancels';
  if (Object.keys(state.ui.selection).length) detail += ' · '+Object.keys(state.ui.selection).length+' selected';
  if (state.ui.playback.home) detail += ' · Home morph playing';
  if (state.ui.playback.away) detail += ' · Away morph playing';
  if (state.matchOver) detail='Match over — '+matchResultText();
  var status=turnText+' · '+detail;
  statusEl.textContent=status.length>140?status.slice(0,137)+'...':status;
  var log=$('turnLog');
  if(log)log.textContent=state.actionLog.join(' · ');
  var modeButton=$('modeToggleBtn');
  if(modeButton)modeButton.textContent=state.mode==='ai'?'vs AI':'2P Pass & Play';
  var matchSelect=$('matchLength');
  if(matchSelect)matchSelect.value=String(state.matchLength);
  var newMatchButton=$('newMatchBtn');
  if(newMatchButton)newMatchButton.hidden=!state.matchOver;
  var endTurnButton=$('endTurnBtn');
  if(endTurnButton)endTurnButton.disabled=aiRunning||state.matchOver;
  var shootButton=$('shootBtn');
  if(shootButton)shootButton.disabled=state.matchOver;
}

function addActionLog(message) {
  state.actionLog.unshift(message);
  state.actionLog=state.actionLog.slice(0,6);
  var log=$('turnLog');
  if(log)log.textContent=state.actionLog.join(' · ');
}

function movementReach(team) {
  var phase=state[team].phase;
  if(phase==='TRANS')return MAX_PLAYER_MOVE+0.04;
  if(phase==='IP'||(phase==='MORPH'&&state[team].morph<50))return MAX_PLAYER_MOVE+0.02;
  return MAX_PLAYER_MOVE;
}

function passReach(team) {
  var phase=state[team].phase;
  return phase==='IP'||(phase==='MORPH'&&state[team].morph<50)?0.78:0.68;
}

function interceptionRadius(team) {
  var phase=state[team].phase;
  return phase==='OOP'||(phase==='MORPH'&&state[team].morph>=50)?0.06:0.045;
}

function canSpendActionPoint(action, isAI) {
  if(aiRunning&&!isAI){
    showToast('info','AI is taking its turn','Wait for the Away turn to finish.');
    return false;
  }
  var reserved=state.ui.passAnim?1:0;
  if (state.turn.apLeft > reserved) return true;
  showToast('warning','No action points available','End the turn or wait for the current action before '+action+'.');
  return false;
}

function canActForTeam(team, action, isAI) {
  if (team !== state.turn.activeTeam) {
    showToast('warning','Not your turn',state.turn.activeTeam.toUpperCase()+' is active. Cannot '+action+' for '+team.toUpperCase()+'.');
    return false;
  }
  return canSpendActionPoint(action,isAI);
}

function endTurn() {
  if(state.matchOver)return;
  if (state.ui.passAnim) {
    var interruptedPass=state.ui.passAnim;
    state.ball.x=interruptedPass.start.x;
    state.ball.y=interruptedPass.start.y;
    state.ui.passAnim=null;
    if(interruptedPass.onComplete)interruptedPass.onComplete(null,true);
  }
  state.turn.activeTeam=state.turn.activeTeam==='home'?'away':'home';
  state.turn.turnNumber++;
  state.turn.apLeft=state.turn.apMax;
  if(state.matchLength>0&&state.turn.turnNumber>state.matchLength*2){
    state.matchOver=true;
    addActionLog('Match finished: '+matchResultText());
  }
  state.ui.selection={};
  state.ui.drawing=null;
  state.ui.passMode=null;
  state.ui.drag=null;
  state.ui.dragLineType=null;
  detachMove();
  $('passModeBtn').classList.remove('active');
  pushSnap();
  render();
  if(!state.matchOver&&state.mode==='ai'&&state.turn.activeTeam==='away')runAITurn();
}

function matchResultText() {
  if(state.score.home===state.score.away)return 'Draw';
  return state.score.home>state.score.away?'Home win':'Away win';
}

function newMatch() {
  if(state.ui.passAnim&&state.ui.passAnim.onComplete)state.ui.passAnim.onComplete(null,true);
  aiRunning=false;
  aiRunId++;
  resetToKickoff();
  state.score={home:0,away:0};
  state.matchOver=false;
  state.turn=JSON.parse(JSON.stringify(DEFAULT_TURN));
  state.ui.pressing=[];
  state.ui.passing=[];
  state.actionLog=[];
  snaps=[];
  snapIdx=-1;
  pushSnap();
  render();
}

function toggleMode() {
  if(state.ui.passAnim) {
    var pendingPass=state.ui.passAnim;
    state.ball.x=pendingPass.start.x;
    state.ball.y=pendingPass.start.y;
    state.ui.passAnim=null;
    if(pendingPass.onComplete)pendingPass.onComplete(null,true);
  }
  aiRunId++;
  aiRunning=false;
  state.mode=state.mode==='ai'?'2p':'ai';
  pushSnap();
  render();
  if(state.mode==='ai'&&state.turn.activeTeam==='away'&&!state.matchOver)runAITurn();
}

function setMatchLength(value) {
  var turns=parseInt(value,10);
  state.matchLength=turns===10||turns===20?turns:0;
  pushSnap();
  render();
}

function waitForAIAction() {
  if(REDUCED_MOTION)return Promise.resolve();
  return new Promise(function(resolve){setTimeout(resolve,450);});
}

function findAdvancedTeammate(team,index) {
  var players=playersOf(team),source=players[index],best=null;
  if(!source)return null;
  players.forEach(function(player,targetIndex){
    if(targetIndex===index)return;
    var advanced=team==='home'?player.x>source.x+0.02:player.x<source.x-0.02;
    if(!advanced||Math.hypot(player.x-source.x,player.y-source.y)>passReach(team))return;
    if(!best||(team==='home'?player.x>best.player.x:player.x<best.player.x))best={team:team,index:targetIndex,player:player};
  });
  return best;
}

function moveAIPlayer(team,index,target,actionLabel) {
  if(!canActForTeam(team,'move a player',true))return false;
  var players=dragArrayOf(team),player=players&&players[index];
  if(!player)return false;
  var dx=target.x-player.x,dy=target.y-player.y,distance=Math.hypot(dx,dy);
  if(distance<0.005)return false;
  var step=Math.min(movementReach(team),distance);
  ensureVisual(team);
  player.x=Math.max(0,Math.min(1,player.x+dx*step/distance));
  player.y=Math.max(0,Math.min(1,player.y+dy*step/distance));
  if(state[team].carrier===index){state.ball.x=player.x;state.ball.y=player.y;}
  else if(Math.hypot(player.x-target.x,player.y-target.y)<=0.025){
    ['home','away'].forEach(function(k){state[k].carrier=null;});
    state[team].carrier=index;
    state.ball.x=player.x;state.ball.y=player.y;
  }
  syncVisualPlayer(team,index,player);
  state.turn.apLeft=Math.max(0,state.turn.apLeft-1);
  addActionLog(team.toUpperCase()+' moved '+player.role+(actionLabel?' '+actionLabel:''));
  pushSnap();
  tweenPlayers(team,REDUCED_MOTION?0:220);
  render();
  return true;
}

function applyAIPressing(team,target) {
  if(!canActForTeam(team,'apply a pressing trigger',true))return false;
  var players=playersOf(team),nearestIndex=-1,nearestDistance=Infinity;
  players.forEach(function(player,index){
    var distance=Math.hypot(player.x-target.x,player.y-target.y);
    if(distance<nearestDistance){nearestDistance=distance;nearestIndex=index;}
  });
  if(nearestIndex<0)return false;
  var attacker=players[nearestIndex];
  var line=makeLine(attacker.x,attacker.y,target.x,target.y);
  line.team=team;
  state.ui.pressing.push(line);
  var pressured=applyPressingPressure(team,target.x,target.y);
  state.turn.apLeft=Math.max(0,state.turn.apLeft-1);
  addActionLog(team.toUpperCase()+' applied pressing'+(pressured?' near '+pressured.team.toUpperCase():''));
  pushSnap();
  render();
  return true;
}

async function runAITurn() {
  if(aiRunning||state.mode!=='ai'||state.turn.activeTeam!=='away'||state.matchOver)return;
  aiRunning=true;
  var runId=++aiRunId,pressedThisTurn=false;
  syncUI();
  render();
  try{
    while(aiRunning&&runId===aiRunId&&state.turn.activeTeam==='away'&&state.turn.apLeft>0&&!state.matchOver){
      await waitForAIAction();
      if(!aiRunning||runId!==aiRunId||state.turn.activeTeam!=='away'||state.matchOver)break;
      var carrier=ballCarrierPlayer('away');
      if(carrier){
        if(carrier.player.x<0.28){
          if(shootAction(true))continue;
        }
        var target=findAdvancedTeammate('away',carrier.index);
        if(target){
          var completed=await new Promise(function(resolve){
            if(!animatePass({team:'away',index:carrier.index},target,function(result,cancelled){resolve({result:result,cancelled:cancelled});},true)){
              resolve({result:null,cancelled:true});
            }
          });
          if(completed.cancelled)break;
          continue;
        }
        if(moveAIPlayer('away',carrier.index,{x:0.02,y:0.5},'toward goal'))continue;
      }

      var homeCarrier=ballCarrierPlayer('home');
      if(homeCarrier&&!pressedThisTurn){
        if(applyAIPressing('away',homeCarrier.player)){pressedThisTurn=true;continue;}
      }
      var targetPosition=homeCarrier?homeCarrier.player:state.ball;
      var awayPlayers=playersOf('away'),moveCandidate=null,moveDistance=Infinity;
      awayPlayers.forEach(function(player,index){
        if(!dragArrayOf('away'))return;
        var distance=Math.hypot(player.x-targetPosition.x,player.y-targetPosition.y);
        if(distance>0.005&&distance<moveDistance){moveDistance=distance;moveCandidate={index:index,player:player};}
      });
      if(moveCandidate&&moveAIPlayer('away',moveCandidate.index,targetPosition,homeCarrier?'to pressure':'toward the ball'))continue;
      if(homeCarrier&&applyAIPressing('away',homeCarrier.player)){pressedThisTurn=true;continue;}
      break;
    }
    if(aiRunning&&runId===aiRunId&&state.turn.activeTeam==='away'&&!state.matchOver)endTurn();
  }finally{
    if(runId===aiRunId){aiRunning=false;syncUI();render();}
  }
}

function render() {
  ctx.clearRect(0, 0, W, H);
  drawPitch();
  if (state.ui.zoneOverlay !== 'off') drawZones();
  if (state.ui.defLine) drawDefLine();
  drawPlayers();
  drawLanePreview();
  drawBall();
  drawLines();
  drawLineHandles();
  drawSnapGuides();
  drawBoxSelect();
  drawMiniMap();
  updatePhaseLabel();
  updateStatus();
}

// ================= INTERACTION =================
function canvasCoords(e) {
  var r = canvas.getBoundingClientRect();
  var sx = canvas.width / r.width, sy = canvas.height / r.height;
  var x, y;
  if (e.touches && e.touches.length) {
    x = e.touches[0].clientX;
    y = e.touches[0].clientY;
    e.preventDefault();
  } else {
    x = e.clientX;
    y = e.clientY;
  }
  return { x: (x - r.left) * sx, y: (y - r.top) * sy };
}

function hitTest(cx, cy) {
  var HIT = PR + 5;
  var teams = ['away', 'home'];
  for (var ti = 0; ti < teams.length; ti++) {
    var k = teams[ti];
    if (!teamVisible(k)) continue;
    if (!dragArrayOf(k)) continue; // MORPH preview — can't drag
    var list = playersOf(k);
    for (var i = list.length - 1; i >= 0; i--) {
      var p = list[i];
      var px=visualX(k,i,p.x), py=visualY(k,i,p.y);
      if (Math.hypot(cx - toCX(px), cy - toCY(py)) <= HIT) {
        return { kind: 'player', team: k, index: i };
      }
    }
  }
  if (state.ui.ballVisible) {
    if (Math.hypot(cx - toCX(state.ball.x), cy - toCY(state.ball.y)) <= BR + 6) {
      return { kind: 'ball', team: null };
    }
  }
  return null;
}

function hitTestHandle(cx, cy) {
  var HIT = 11;
  var kinds = ['passing', 'pressing'];
  for (var ki = 0; ki < kinds.length; ki++) {
    var kind = kinds[ki];
    var arr = state.ui[kind];
    for (var i = arr.length - 1; i >= 0; i--) {
      var l=arr[i];
      var pts=[{name:'mid',p:bezierMid(l)},{name:'start',p:{x:l.x1,y:l.y1}},{name:'end',p:{x:l.x2,y:l.y2}}];
      for(var hi=pts.length-1;hi>=0;hi--){
        var m=pts[hi].p;
        if (Math.hypot(cx - toCX(m.x), cy - toCY(m.y)) <= HIT) {
          return { kind: 'handle', lineType: kind, index: i, handle:pts[hi].name };
        }
      }
    }
  }
  return null;
}

function hitTestLine(cx,cy){
  var kinds=['passing','pressing'], best=null, bd=14;
  kinds.forEach(function(kind){
    state.ui[kind].forEach(function(l,i){
      var ax=toCX(l.x1),ay=toCY(l.y1), bx=toCX(l.x2),by=toCY(l.y2),c=lineCtrl(l),cxp=toCX(c.cx),cyp=toCY(c.cy);
      for(var si=0;si<=20;si++){
        var t=si/20,u=1-t;
        var px=u*u*ax+2*u*t*cxp+t*t*bx,py=u*u*ay+2*u*t*cyp+t*t*by,d=Math.hypot(cx-px,cy-py);
        if(d<bd){bd=d;best={kind:kind,index:i};}
      }
    });
  });
  return best;
}

function pointOnCurve(line,t) {
  var u=1-t,ctrl=lineCtrl(line);
  return {
    x:u*u*line.x1+2*u*t*ctrl.cx+t*t*line.x2,
    y:u*u*line.y1+2*u*t*ctrl.cy+t*t*line.y2
  };
}

function findPassInterception(line, defendingTeam) {
  if(!teamVisible(defendingTeam))return null;
  var defenders=playersOf(defendingTeam);
  var radius=interceptionRadius(defendingTeam);
  for(var step=1;step<=40;step++){
    var t=step/40,point=pointOnCurve(line,t),nearest=null,nearestDistance=radius;
    defenders.forEach(function(player,index){
      var distance=Math.hypot(player.x-point.x,player.y-point.y);
      if(distance<=nearestDistance){nearestDistance=distance;nearest={team:defendingTeam,index:index,player:player,t:t};}
    });
    if(nearest)return nearest;
  }
  return null;
}

function animatePass(src,tgt,onComplete,isAI){
  if(!canActForTeam(src.team,'complete a pass',isAI))return false;
  var sp=playersOf(src.team)[src.index], tp=playersOf(tgt.team)[tgt.index];
  if(!sp||!tp)return false;
  var reachDistance=Math.hypot(tp.x-sp.x,tp.y-sp.y);
  if(reachDistance>passReach(src.team)){
    showToast('warning','Pass out of reach','This phase allows passes up to '+passReach(src.team).toFixed(2)+' pitch units.');
    return false;
  }
  var start={x:sp.x,y:sp.y},end={x:tp.x,y:tp.y};
  var line=makeLine(start.x,start.y,end.x,end.y);
  var defendingTeam=src.team==='home'?'away':'home';
  var interception=findPassInterception(line,defendingTeam);
  var began=performance.now(),duration=REDUCED_MOTION?0:600*(interception?Math.max(interception.t,0.25):1);
  var passRun={line:line,t:0,start:start,interception:interception,onComplete:onComplete};
  state.ui.passAnim=passRun;
  function tick(now){
    if(state.ui.passAnim!==passRun)return;
    var q=duration?Math.min(1,(now-began)/duration):1,e=easeInOut(q);
    var progress=e*(interception?interception.t:1);
    var point=pointOnCurve(line,progress);
    state.ball.x=point.x;state.ball.y=point.y;
    passRun.t=progress;
    render();
    if(q<1)requestAnimationFrame(tick);
    else {
      ['home','away'].forEach(function(team){state[team].carrier=null;});
      if(interception){
        state.ball.x=interception.player.x;state.ball.y=interception.player.y;
        state[interception.team].carrier=interception.index;
        showToast('warning','Pass intercepted',interception.team.toUpperCase()+' defender won the ball.');
        addActionLog(interception.team.toUpperCase()+' intercepted a pass');
      }else{
        state.ball.x=end.x;state.ball.y=end.y;state[tgt.team].carrier=tgt.index;
        addActionLog(src.team.toUpperCase()+' completed a pass');
      }
      state.ui.passAnim=null;state.ui.passing.push(line);
      state.turn.apLeft=Math.max(0,state.turn.apLeft-1);
      pushSnap();render();
      if(onComplete)onComplete(interception,false);
    }
  }
  requestAnimationFrame(tick);
  return true;
}

function onDown(e) {
  var c = canvasCoords(e);
  var rx = toRX(c.x), ry = toRY(c.y);

  if(state.ui.laneDown&&state.ui.laneSource){
    var source=state.ui.laneSource,sp=playersOf(source.team)[source.index],target=hitTest(c.x,c.y);
    if(target&&target.kind==='player'&&target.team===source.team&&target.index!==source.index){
      if(!canActForTeam(source.team,'create a passing line'))return;
      var tp=playersOf(target.team)[target.index],line=makeLine(sp.x,sp.y,tp.x,tp.y);line.endStyle='arrow';line.team=source.team;
      state.ui.passing.push(line);state.turn.apLeft=Math.max(0,state.turn.apLeft-1);addActionLog(source.team.toUpperCase()+' drew a passing lane');pushSnap();render();return;
    }
  }

  if(state.ui.passMode){
    var phit=hitTest(c.x,c.y);
    if(phit&&phit.kind==='player'){
      if(!state.ui.passMode.source){
        if(!canActForTeam(phit.team,'start a pass'))return;
        state.ui.passMode.source=phit;showToast('info','Pass source','Now choose a target player.');render();return;
      }
      var src=state.ui.passMode.source;
      if(src.team===phit.team&&src.index===phit.index){showToast('warning','Pass cancelled','Source and target must be different.');return;}
      state.ui.passMode.target=phit;
      animatePass(src,phit);state.ui.passMode=null;$('passModeBtn').classList.remove('active');return;
    }
    if(!phit){state.ui.passMode=null;$('passModeBtn').classList.remove('active');return;}
  }

  if (state.ui.defLine && !e.touches) {
    var hc=toCX(state.ui.defLineX.home), ac=toCX(state.ui.defLineX.away), cyc=toCY(.5);
    if (Math.hypot(c.x-hc,c.y-cyc)<12 || Math.hypot(c.x-ac,c.y-cyc)<12) {
      state.ui.drag='defline'; state.ui.dragDef=(Math.hypot(c.x-hc,c.y-cyc)<12?'home':'away');
      attachMove(onDragMove,onDragUp,!!e.touches); return;
    }
  }

  var hit = hitTest(c.x,c.y);
  if (e.shiftKey && hit && hit.kind==='player') {
    var key=hit.team+':'+hit.index;
    if (state.ui.selection[key]) delete state.ui.selection[key]; else state.ui.selection[key]=true;
    render(); return;
  }
  if (e.shiftKey && !hit) {
    state.ui.boxSelect={x1:rx,y1:ry,x2:rx,y2:ry};
    attachMove(onBoxMove,onBoxUp,false); render(); return;
  }
  if (!hit && !state.ui.tool) state.ui.selection={};

  if(!state.ui.tool&&!hit){
    var line=hitTestLine(c.x,c.y);
    if(line&&!e.shiftKey){
      var l=state.ui[line.kind][line.index], styles=['arrow','double-arrow','run-line','blocked-line'];
      l.endStyle=styles[(styles.indexOf(l.endStyle||'arrow')+1)%styles.length];
      state.ui.selectedLine=line;pushSnap();render();return;
    }
  }

  if (state.ui.tool) {
    if (rx < 0 || rx > 1 || ry < 0 || ry > 1) return;
    if (!canSpendActionPoint('draw a line')) return;
    state.ui.drawing = { tool: state.ui.tool, x1: rx, y1: ry, x2: rx, y2: ry };
    attachMove(onDrawMove, onDrawUp, !!e.touches);
    render();
    return;
  }

  var hh = hitTestHandle(c.x, c.y);
  if (hh) {
    state.ui.drag = 'handle';
    state.ui.dragLineType = hh.lineType;
    state.ui.dragIndex = hh.index;
    state.ui.dragHandle=hh.handle;
    attachMove(onDragMove, onDragUp, !!e.touches);
    render();
    return;
  }

  var hit = hitTest(c.x, c.y);
  if (hit) {
    if(hit.kind==='player'&&!canActForTeam(hit.team,'move a player'))return;
    state.ui.drag = hit.kind;
    state.ui.dragTeam = hit.team;
    state.ui.dragIndex = (hit.kind === 'player') ? hit.index : -1;
    state.ui.hoverIndex = (hit.kind === 'player') ? hit.index : -1;
    if(hit.kind==='player'){var dp=dragArrayOf(hit.team)&&dragArrayOf(hit.team)[hit.index];state.ui.dragOrigin=dp?{x:dp.x,y:dp.y,pointerX:rx,pointerY:ry}:null;}
    attachMove(onDragMove, onDragUp, !!e.touches);
    render();
    return;
  }
}

function attachMove(moveFn, upFn, touch) {
  if (touch) {
    canvas.addEventListener('touchmove', moveFn, { passive: false });
    window.addEventListener('touchend', upFn);
  } else {
    canvas.addEventListener('mousemove', moveFn);
    window.addEventListener('mouseup', upFn);
  }
  state.ui._moveFn = moveFn;
  state.ui._upFn = upFn;
  state.ui._touch = touch;
}

function detachMove() {
  if (!state.ui._moveFn) return;
  if (state.ui._touch) {
    canvas.removeEventListener('touchmove', state.ui._moveFn);
    window.removeEventListener('touchend', state.ui._upFn);
  } else {
    canvas.removeEventListener('mousemove', state.ui._moveFn);
    window.removeEventListener('mouseup', state.ui._upFn);
  }
  state.ui._moveFn = null;
  state.ui._upFn = null;
}

function onDragMove(e) {
  if (!state.ui.drag) return;
  var c = canvasCoords(e);
  var rx = Math.min(1, Math.max(0, toRX(c.x)));
  var ry = Math.min(1, Math.max(0, toRY(c.y)));

  if (state.ui.drag === 'defline') {
    var k=state.ui.dragDef;
    var min=k==='home'?0.10:0.60, max=k==='home'?0.40:0.90;
    state.ui.defLineX[k]=Math.min(max,Math.max(min,rx));
    render(); return;
  }

  if (state.ui.drag === 'handle') {
    var arr = state.ui[state.ui.dragLineType];
    var l = arr && arr[state.ui.dragIndex];
    if (l) {
      if(state.ui.dragHandle==='start'){l.x1=rx;l.y1=ry;}
      else if(state.ui.dragHandle==='end'){l.x2=rx;l.y2=ry;}
      else {l.cx=2*rx-.5*(l.x1+l.x2);l.cy=2*ry-.5*(l.y1+l.y2);}
      render();
    }
    return;
  }

  if (state.ui.drag === 'ball') {
    state.ball.x = rx;
    state.ball.y = ry;
    var now=performance.now();
    state.ui.trail.push({x:rx,y:ry,t:now});
    if (state.ui.trail.length>30) state.ui.trail.shift();
    var carrierTeam=state.home.carrier!==null?'home':(state.away.carrier!==null?'away':null);
    if (carrierTeam && state[carrierTeam].carrier!==null) {
      var cp=playersOf(carrierTeam)[state[carrierTeam].carrier];
      if (cp && Math.hypot(rx-cp.x,ry-cp.y)>0.03) state[carrierTeam].carrier=null;
    }
    render();
    return;
  }

  var k = state.ui.dragTeam;
  var editList = dragArrayOf(k);
  if (!editList) return;
  var p = editList[state.ui.dragIndex];
  if (p) {
    var origin=state.ui.dragOrigin||{x:p.x,y:p.y,pointerX:rx,pointerY:ry};
    var sx=origin.x+(rx-origin.pointerX), sy=origin.y+(ry-origin.pointerY);
    state.ui.snapGuides=null;
    if (!e.ctrlKey && !e.metaKey) {
      var list=playersOf(k);
      list.forEach(function(q,j) {
        if (j!==state.ui.dragIndex && Math.abs(q.y-sy)<=.012) { sy=q.y; state.ui.snapGuides={y:sy}; }
      });
      if (Math.abs(sx-.5)<=.01) { sx=.5; state.ui.snapGuides={x:.5,y:state.ui.snapGuides&&state.ui.snapGuides.y}; }
      var dl=k==='home'?state.ui.defLineX.home:state.ui.defLineX.away;
      if (Math.abs(sx-dl)<=.012) { sx=dl; state.ui.snapGuides={x:sx,y:sy}; }
      if (e.altKey) {
        sx=Math.round(sx*200)/200; sy=Math.round(sy*200)/200;
      }
    }
    var moveX=sx-origin.x, moveY=sy-origin.y;
    var distance=Math.hypot(moveX,moveY);
    var maxMove=movementReach(k);
    if(distance>maxMove){
      sx=origin.x+moveX*maxMove/distance;
      sy=origin.y+moveY*maxMove/distance;
    }
    sx=Math.max(0,Math.min(1,sx));
    sy=Math.max(0,Math.min(1,sy));
    var selectedKey=k+':'+state.ui.dragIndex;
    if(state.ui.selection[selectedKey]){
      var dx=sx-p.x,dy=sy-p.y;
      var activeList=dragArrayOf(k);
      if(activeList){
        activeList.forEach(function(q,i){
          if(state.ui.selection[k+':'+i]){
            q.x=Math.max(0,Math.min(1,q.x+dx));
            q.y=Math.max(0,Math.min(1,q.y+dy));
            syncVisualPlayer(k,i,q);
          }
        });
      }
      render();return;
    }
    p.x=sx; p.y=sy;
    syncVisualPlayer(k,state.ui.dragIndex,p);
  }
  render();
}

function onDragUp() {
  if (state.ui.drag) {
    var shouldSnapshot=true;
    if(state.ui.drag==='player'){
      var movedList=dragArrayOf(state.ui.dragTeam);
      var movedPlayer=movedList&&movedList[state.ui.dragIndex];
      var origin=state.ui.dragOrigin;
      var moved=!!(movedPlayer&&origin&&Math.hypot(movedPlayer.x-origin.x,movedPlayer.y-origin.y)>1e-6);
      if(moved){
        state.turn.apLeft=Math.max(0,state.turn.apLeft-1);
        addActionLog(state.ui.dragTeam.toUpperCase()+' moved '+movedPlayer.role);
      }
      else shouldSnapshot=false;
    }
    if (state.ui.drag==='ball') {
      var nearest=null, nd=999;
      ['home','away'].forEach(function(k){
        if (!teamVisible(k)) return;
        playersOf(k).forEach(function(p,i){
          var d=Math.hypot(state.ball.x-p.x,state.ball.y-p.y);
          if(d<nd){nd=d;nearest={k:k,i:i,p:p};}
        });
      });
      if(nearest && nd<=.015){ state.ball.x=nearest.p.x; state.ball.y=nearest.p.y; state[nearest.k].carrier=nearest.i; }
    }
    if(state.ui.drag==='ball') setTimeout(function(){state.ui.trail=[];render();},400);
    state.ui.drag = null;
    state.ui.dragLineType = null;
    state.ui.dragOrigin=null;
    if(shouldSnapshot)pushSnap();
  }
  detachMove();
  render();
}

function onBoxMove(e) {
  var c=canvasCoords(e);state.ui.boxSelect.x2=toRX(c.x);state.ui.boxSelect.y2=toRY(c.y);render();
}
function onBoxUp() {
  var b=state.ui.boxSelect;if(b){
    var x1=Math.min(b.x1,b.x2),x2=Math.max(b.x1,b.x2),y1=Math.min(b.y1,b.y2),y2=Math.max(b.y1,b.y2);
    ['home','away'].forEach(function(k){if(teamVisible(k)){playersOf(k).forEach(function(p,i){if(p.x>=x1&&p.x<=x2&&p.y>=y1&&p.y<=y2)state.ui.selection[k+':'+i]=true;});}});
  }
  detachMove();state.ui.boxSelect=null;render();
}

function applyPressingPressure(team,targetX,targetY) {
  var opponent=team==='home'?'away':'home';
  var players=dragArrayOf(opponent);
  if(!players||!teamVisible(opponent))return null;
  var target={x:targetX,y:targetY},nearestIndex=-1,nearestDistance=0.14;
  players.forEach(function(player,index){
    var distance=Math.hypot(player.x-target.x,player.y-target.y);
    if(distance<nearestDistance){nearestDistance=distance;nearestIndex=index;}
  });
  if(nearestIndex<0||nearestDistance===0)return null;
  var player=players[nearestIndex],step=Math.min(0.025,nearestDistance);
  player.x=Math.max(0,Math.min(1,player.x+(target.x-player.x)*step/nearestDistance));
  player.y=Math.max(0,Math.min(1,player.y+(target.y-player.y)*step/nearestDistance));
  syncVisualPlayer(opponent,nearestIndex,player);
  return {team:opponent,index:nearestIndex};
}

function ballCarrierPlayer(team) {
  var index=state[team].carrier;
  var players=playersOf(team);
  return typeof index==='number'&&players[index]?{index:index,player:players[index]}:null;
}

function distanceToSegment(point,start,end) {
  var dx=end.x-start.x,dy=end.y-start.y;
  var lengthSquared=dx*dx+dy*dy;
  var t=lengthSquared?((point.x-start.x)*dx+(point.y-start.y)*dy)/lengthSquared:0;
  t=Math.max(0,Math.min(1,t));
  var x=start.x+t*dx,y=start.y+t*dy;
  return {distance:Math.hypot(point.x-x,point.y-y),t:t,point:{x:x,y:y}};
}

function resetToKickoff() {
  ['home','away'].forEach(function(team){
    var t=state[team];
    t.phase='BASE';
    t.morph=0;
    t.carrier=null;
    if(t.base)loadInto(team,'BASE',t.base);
  });
  state.ball={x:0.5,y:0.5};
  state.ui.ballVisible=true;
  state.ui.passMode=null;
  state.ui.passAnim=null;
  state.ui.visual={};
  $('passModeBtn').classList.remove('active');
  syncUI();
}

function shootAction(isAI) {
  if(state.matchOver)return false;
  var team=state.turn.activeTeam;
  var carrier=ballCarrierPlayer(team);
  if(!carrier){
    showToast('warning','No ball carrier',team.toUpperCase()+' must have the ball to shoot.');
    return false;
  }
  var player=carrier.player;
  var inRange=team==='home'?player.x>0.72:player.x<0.28;
  if(!inRange){
    showToast('warning','Out of shooting range',team==='home'?'Move beyond x = 0.72 to shoot.':'Move beyond x = 0.28 to shoot.');
    return false;
  }
  if(!canSpendActionPoint('shoot',isAI))return false;
  var opponent=team==='home'?'away':'home';
  var defenders=playersOf(opponent);
  var goalkeeper=null;
  defenders.forEach(function(defender){
    if(defender.role==='GK')goalkeeper=defender;
  });
  var targetY=goalkeeper?(goalkeeper.y<0.5?0.58:0.42):0.5;
  var start={x:player.x,y:player.y};
  var goal={x:team==='home'?0.995:0.005,y:targetY};
  var contacts=[];
  defenders.forEach(function(defender,index){
    var radius=defender.role==='GK'?0.045:0.022;
    var hit=distanceToSegment({x:defender.x,y:defender.y},start,goal);
    if(hit.t>0.02&&hit.distance<=radius)contacts.push({index:index,player:defender,t:hit.t,point:hit.point,keeper:defender.role==='GK'});
  });
  contacts.sort(function(a,b){return a.t-b.t;});
  var contact=contacts.length?contacts[0]:null;
  state.turn.apLeft=Math.max(0,state.turn.apLeft-1);
  ['home','away'].forEach(function(k){state[k].carrier=null;});
  if(contact){
    state.ball={x:contact.player.x,y:contact.player.y};
    state[opponent].carrier=contact.index;
    var result=contact.keeper?'saved by the goalkeeper':'blocked by a defender';
    showToast('info','Shot '+(contact.keeper?'saved':'blocked'),opponent.toUpperCase()+' keeps possession.');
    addActionLog(team.toUpperCase()+' shot '+result);
  }else{
    state.score[team]++;
    addActionLog(team.toUpperCase()+' scored');
    resetToKickoff();
    showToast('success','GOAL!',team.toUpperCase()+' score. '+state.score.home+' – '+state.score.away);
  }
  pushSnap();
  render();
  return true;
}

function onDrawMove(e) {
  if (!state.ui.drawing) return;
  var c = canvasCoords(e);
  state.ui.drawing.x2 = Math.min(1, Math.max(0, toRX(c.x)));
  state.ui.drawing.y2 = Math.min(1, Math.max(0, toRY(c.y)));
  render();
}

function onDrawUp() {
  if (state.ui.drawing) {
    var d = state.ui.drawing;
    if (Math.hypot(d.x2 - d.x1, d.y2 - d.y1) > 0.02) {
      if(canSpendActionPoint('draw a line')){
        var line = makeLine(d.x1, d.y1, d.x2, d.y2);
        if (d.tool === 'press') {
          line.team=state.turn.activeTeam;
          state.ui.pressing.push(line);
          var pressured=applyPressingPressure(state.turn.activeTeam,d.x2,d.y2);
          addActionLog(state.turn.activeTeam.toUpperCase()+' applied a pressing trigger'+(pressured?' near '+pressured.team.toUpperCase():''));
        } else {
          line.team=state.turn.activeTeam;
          state.ui.passing.push(line);
          addActionLog(state.turn.activeTeam.toUpperCase()+' drew a passing line');
        }
        state.turn.apLeft=Math.max(0,state.turn.apLeft-1);
        pushSnap();
      }
    }
    state.ui.drawing = null;
  }
  detachMove();
  render();
}

canvas.addEventListener('mousemove', function (e) {
  if (state.ui.drag) return;
  if (state.ui.tool) { canvas.style.cursor = ''; return; }
  var c = canvasCoords(e);
  var h = hitTestHandle(c.x, c.y);
  var hit = hitTest(c.x,c.y);
  state.ui.hover=h||hit;
  canvas.style.cursor = h ? 'pointer' : (hit ? 'grab' : '');
  render();
});
canvas.addEventListener('mouseleave', function(){ state.ui.hover=null; render(); });

// ================= FORMATIONS =================
function loadInto(k, phase, name) {
  var resolved = resolveFormation(name, k);
  if (!resolved) return false;
  state[k].pos[phase] = resolved;
  return true;
}

function setBase(k, name) {
  var t = state[k];
  t.base = name || null;
  if (name) loadInto(k, 'BASE', name);
  else t.pos.BASE = [];
  pushSnap();
  ensureVisual(k); tweenPlayers(k, REDUCED_MOTION?0:380);
  syncUI();
  render();
}

function setPhaseForm(k, phase, name) {
  var t = state[k];
  if (phase === 'IP') t.ip = name || null;
  else if (phase === 'OOP') t.oop = name || null;
  else if (phase === 'TRANS') t.trans = name || null;

  if (name) loadInto(k, phase, name);
  else t.pos[phase] = [];

  pushSnap();
  ensureVisual(k); tweenPlayers(k, REDUCED_MOTION?0:380);
  syncUI();
  render();
}

function setPhase(k, phase) {
  var t = state[k];
  if (t.phase === phase && (phase !== 'IP' || t.morph === 0) && (phase !== 'OOP' || t.morph === 100)) return;
  t.phase = phase;
  state.ui.playback[k]=null;
  state.ui.breathe[k]={on:false};
  if (phase === 'IP') t.morph = 0;
  else if (phase === 'OOP') t.morph = 100;
  pushSnap();
  ensureVisual(k);
  tweenPlayers(k, REDUCED_MOTION?0:380);
  syncUI();
  render();
}

function setMorph(k, v) {
  var t = state[k];
  t.morph = v;
  if (v <= 0) { t.morph = 0; t.phase = 'IP'; }
  else if (v >= 100) { t.morph = 100; t.phase = 'OOP'; }
  else t.phase = 'MORPH';
  state.ui.playback[k]=null;
  state.ui.breathe[k]={on:false};
  ensureVisual(k);
  tweenPlayers(k, REDUCED_MOTION?0:120);
  syncUI();
  render();
}

function resetPhase() {
  ['home', 'away'].forEach(function (k) {
    var t = state[k];
    if (t.phase === 'BASE') {
      if (t.base) loadInto(k, 'BASE', t.base);
    } else if (t.phase === 'TRANS') {
      if (t.trans) loadInto(k, 'TRANS', t.trans);
    } else if (t.phase === 'IP') {
      if (t.ip) loadInto(k, 'IP', t.ip);
      else if (t.base) loadInto(k, 'BASE', t.base);
    } else if (t.phase === 'OOP') {
      if (t.oop) loadInto(k, 'OOP', t.oop);
      else if (t.base) loadInto(k, 'BASE', t.base);
    }
  });
  pushSnap();
  render();
}

function mirrorPhase() {
  ['home', 'away'].forEach(function (k) {
    var arr = dragArrayOf(k);
    if (!arr) return;
    arr.forEach(function (p) { p.y = 1 - p.y; });
  });
  pushSnap();
  render();
}

function setMatchup(mode) {
  if (mode === 'home') {
    state.home.phase = 'IP'; state.home.morph = 0;
    state.away.phase = 'OOP'; state.away.morph = 100;
  } else {
    state.home.phase = 'OOP'; state.home.morph = 100;
    state.away.phase = 'IP'; state.away.morph = 0;
  }
  syncUI();
  render();
}

function resetAll() {
  if(state.ui.passAnim&&state.ui.passAnim.onComplete)state.ui.passAnim.onComplete(null,true);
  aiRunning=false;
  aiRunId++;
  state.home = makeTeam();
  state.away = makeTeam();
  state.ball = { x: 0.5, y: 0.5 };
  state.score={home:0,away:0};
  state.mode='2p';
  state.matchLength=10;
  state.matchOver=false;
  state.actionLog=[];
  state.turn = JSON.parse(JSON.stringify(DEFAULT_TURN));
  state.ui.pressing = [];
  state.ui.passing = [];
  state.ui.tool = null;
  state.ui.ballVisible = true;
  state.ui.homeVis = true;
  state.ui.awayVis = true;
  state.ui.defLine = false;
  state.ui.selection={}; state.ui.playback={home:null,away:null}; state.ui.flipped=false;
  state.ui.breathe={home:{on:false},away:{on:false}};
  state.ui.trail=[]; state.ui.passAnim=null; state.ui.passMode=null;
  state.ui.zoneOverlay='off'; state.ui.roleBadges=true; state.ui.miniMap=true;
  state.ui.defLineX={home:.25,away:.75};
  snaps = [];
  snapIdx = -1;
  canvas.classList.remove('drawing');
  syncUI();
  render();
}

// ================= HISTORY =================
function snapshot() {
  return JSON.parse(JSON.stringify({
    home: state.home,
    away: state.away,
    ball: state.ball,
    score: state.score,
    mode: state.mode,
    matchLength: state.matchLength,
    matchOver: state.matchOver,
    actionLog: state.actionLog,
    turn: state.turn,
    pressing: state.ui.pressing,
    passing: state.ui.passing,
    ui: {
      flipped:state.ui.flipped,
      zoneOverlay:state.ui.zoneOverlay,
      defLineX:state.ui.defLineX,
      roleBadges:state.ui.roleBadges,
      miniMap:state.ui.miniMap
    }
  }));
}

function pushSnap() {
  var s = snapshot();
  snaps = snaps.slice(0, snapIdx + 1);
  snaps.push(s);
  if (snaps.length > SNAP_LIMIT) snaps.shift();
  snapIdx = snaps.length - 1;
  syncUI();
}

function applySnap(s) {
  state.home = JSON.parse(JSON.stringify(s.home));
  state.away = JSON.parse(JSON.stringify(s.away));
  state.ball = s.ball ? JSON.parse(JSON.stringify(s.ball)) : { x: 0.5, y: 0.5 };
  state.score=s.score?JSON.parse(JSON.stringify(s.score)):{home:0,away:0};
  state.mode=s.mode==='ai'?'ai':'2p';
  state.matchLength=typeof s.matchLength==='number'?s.matchLength:10;
  state.matchOver=!!s.matchOver;
  state.actionLog=Array.isArray(s.actionLog)?s.actionLog.slice(0,6):[];
  state.turn = s.turn ? JSON.parse(JSON.stringify(s.turn)) : JSON.parse(JSON.stringify(DEFAULT_TURN));
  state.ui.pressing = JSON.parse(JSON.stringify(s.pressing || []));
  state.ui.passing = JSON.parse(JSON.stringify(s.passing || []));
  if (s.ui) {
    if (typeof s.ui.flipped==='boolean') state.ui.flipped=s.ui.flipped;
    if (s.ui.zoneOverlay) state.ui.zoneOverlay=s.ui.zoneOverlay;
    if (s.ui.defLineX) state.ui.defLineX=s.ui.defLineX;
    if (typeof s.ui.roleBadges==='boolean') state.ui.roleBadges=s.ui.roleBadges;
    if (typeof s.ui.miniMap==='boolean') state.ui.miniMap=s.ui.miniMap;
  }
  syncUI();
  render();
}

function undo() {
  if (snapIdx <= 0) return;
  snapIdx--;
  applySnap(snaps[snapIdx]);
  syncUI();
}

function redo() {
  if (snapIdx >= snaps.length - 1) return;
  snapIdx++;
  applySnap(snaps[snapIdx]);
  syncUI();
}

// ================= STORAGE =================
var STORAGE_KEYS=['tacticalPitchPro_v8','tacticalPitchPro_v7','tacticalPitchPro_v6'];
var STORAGE_KEY=STORAGE_KEYS[0];

function saveState() {
  try {
    var data = {
      home: state.home,
      away: state.away,
      ball: state.ball,
      turn: state.turn,
      score: state.score,
      mode: state.mode,
      matchLength: state.matchLength,
      matchOver: state.matchOver,
      actionLog: state.actionLog,
      pressing: state.ui.pressing,
      passing: state.ui.passing,
      homeVis: state.ui.homeVis,
      awayVis: state.ui.awayVis,
      flipped: state.ui.flipped,
      zoneOverlay: state.ui.zoneOverlay,
      defLineX: state.ui.defLineX,
      roleBadges: state.ui.roleBadges,
      miniMap: state.ui.miniMap,
      savedAt: new Date().toISOString()
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    showToast('success','Saved','Your tactical setup has been saved in this browser.');
  } catch (err) {
    showToast('error','Save failed',err.message);
  }
}

function loadState() {
  try {
    var raw=null, sourceKey=null;
    for(var sk=0;sk<STORAGE_KEYS.length;sk++){raw=localStorage.getItem(STORAGE_KEYS[sk]);if(raw){sourceKey=STORAGE_KEYS[sk];break;}}
    if (!raw) {
      showToast('warning','Nothing to load','No saved state found in this browser yet.');
      return;
    }
    var d = JSON.parse(raw);
    if(state.ui.passAnim&&state.ui.passAnim.onComplete)state.ui.passAnim.onComplete(null,true);
    state.ui.passAnim=null;
    aiRunning=false;
    aiRunId++;
    state.ui.playback={home:null,away:null};
    state.ui.breathe={home:{on:false},away:{on:false}};
    if (d.home) state.home = d.home;
    if (d.away) state.away = d.away;
    // Make sure all four phase arrays exist after load
    ['home', 'away'].forEach(function (k) {
      var t = state[k];
      if (!t.pos) t.pos = {};
      if (!t.pos.BASE)  t.pos.BASE = [];
      if (!t.pos.IP)    t.pos.IP = [];
      if (!t.pos.OOP)   t.pos.OOP = [];
      if (!t.pos.TRANS) t.pos.TRANS = [];
      if (!t.phase) t.phase = 'BASE';
    });
    if (d.ball) state.ball = d.ball;
    else state.ball = { x: 0.5, y: 0.5 };
    var savedTurn=d.turn||{};
    var apMax=typeof savedTurn.apMax==='number'&&isFinite(savedTurn.apMax)&&savedTurn.apMax>0?Math.floor(savedTurn.apMax):4;
    state.turn={
      activeTeam:savedTurn.activeTeam==='away'?'away':'home',
      turnNumber:typeof savedTurn.turnNumber==='number'&&isFinite(savedTurn.turnNumber)&&savedTurn.turnNumber>0?Math.floor(savedTurn.turnNumber):1,
      apMax:apMax,
      apLeft:typeof savedTurn.apLeft==='number'&&isFinite(savedTurn.apLeft)?Math.max(0,Math.min(apMax,Math.floor(savedTurn.apLeft))):apMax
    };
    state.score=d.score&&typeof d.score.home==='number'&&typeof d.score.away==='number'?d.score:{home:0,away:0};
    state.mode=d.mode==='ai'?'ai':'2p';
    state.matchLength=d.matchLength===0||d.matchLength===10||d.matchLength===20?d.matchLength:10;
    state.matchOver=!!d.matchOver;
    state.actionLog=Array.isArray(d.actionLog)?d.actionLog.filter(function(message){return typeof message==='string';}).slice(0,6):[];
    state.ui.pressing = d.pressing || [];
    state.ui.passing = d.passing || [];
    if (typeof d.homeVis === 'boolean') state.ui.homeVis = d.homeVis;
    if (typeof d.awayVis === 'boolean') state.ui.awayVis = d.awayVis;
    if (typeof d.flipped==='boolean') state.ui.flipped=d.flipped;
    if (d.zoneOverlay) state.ui.zoneOverlay=d.zoneOverlay;
    else state.ui.zoneOverlay=typeof d.zones==='boolean'&&d.zones?'thirds':'off';
    if (d.defLineX) state.ui.defLineX=d.defLineX;
    if (typeof d.roleBadges==='boolean') state.ui.roleBadges=d.roleBadges;
    if (typeof d.miniMap==='boolean') state.ui.miniMap=d.miniMap;
    state.ui.pressing.forEach(function(l){if(!l.endStyle)l.endStyle='arrow';});
    state.ui.passing.forEach(function(l){if(!l.endStyle)l.endStyle='arrow';});
    ['home','away'].forEach(function(k){if(typeof state[k].carrier!=='number')state[k].carrier=null;});
    syncUI();
    render();
    showToast(sourceKey===STORAGE_KEY?'success':'warning','Loaded','Saved setup restored'+(sourceKey!==STORAGE_KEY?' and migrated to v8':'')+'.');
    if(state.mode==='ai'&&state.turn.activeTeam==='away'&&!state.matchOver)runAITurn();
  } catch (err) {
    showToast('error','Load failed',err.message);
  }
}

// ================= UI =================
function fillDatalist(id, arr) {
  var dl = $(id);
  if (!dl) return;
  var html = '';
  arr.forEach(function (f) {
    html += '<option value="' + f + '"></option>';
  });
  dl.innerHTML = html;
}

function populateDatalists() {
  fillDatalist('baseList', BASES);
  fillDatalist('ipList', IPSHAPES.concat(BASES));
  fillDatalist('oopList', BASES.concat(IPSHAPES));
  fillDatalist('transList', BASES.concat(IPSHAPES));
}

function syncUI() {
  ['home', 'away'].forEach(function (k) {
    var t = state[k];
    document.querySelectorAll('.phase-btn[data-team="' + k + '"]').forEach(function (btn) {
      var p = btn.getAttribute('data-phase');
      var active = false;
      if (p === 'BASE')  active = (t.phase === 'BASE');
      else if (p === 'IP')   active = (t.phase === 'IP' || (t.phase === 'MORPH' && t.morph < 50));
      else if (p === 'OOP')  active = (t.phase === 'OOP' || (t.phase === 'MORPH' && t.morph >= 50));
      else if (p === 'TRANS') active = (t.phase === 'TRANS');
      btn.classList.toggle('active', active);
    });
    var slider = $(k + 'Morph');
    slider.value = t.morph;
    slider.disabled = (t.phase === 'BASE' || t.phase === 'TRANS');
    $(k+'MorphPlay').textContent=state.ui.playback[k]?'⏸':'▶';

    var baseInput  = $(k + 'BaseInput');
    var ipInput    = $(k + 'IPInput');
    var oopInput   = $(k + 'OOPInput');
    var transInput = $(k + 'TransInput');

    if (document.activeElement !== baseInput)  baseInput.value  = t.base  || '';
    if (document.activeElement !== ipInput)    ipInput.value    = t.ip    || '';
    if (document.activeElement !== oopInput)   oopInput.value   = t.oop   || '';
    if (document.activeElement !== transInput) transInput.value = t.trans || '';

    baseInput.classList.toggle('invalid',  !!t.base  && !isValidFormationName(t.base));
    ipInput.classList.toggle('invalid',    !!t.ip    && !isValidFormationName(t.ip));
    oopInput.classList.toggle('invalid',   !!t.oop   && !isValidFormationName(t.oop));
    transInput.classList.toggle('invalid', !!t.trans && !isValidFormationName(t.trans));
  });

  $('homeVisBtn').classList.toggle('off', !state.ui.homeVis);
  $('awayVisBtn').classList.toggle('off', !state.ui.awayVis);
  $('homeVisBtn').title = state.ui.homeVis ? 'Hide Home team on pitch' : 'Show Home team on pitch';
  $('awayVisBtn').title = state.ui.awayVis ? 'Hide Away team on pitch' : 'Show Away team on pitch';

  $('defLineBtn').classList.toggle('active', state.ui.defLine);
  document.querySelectorAll('.zone-option').forEach(function(b){b.classList.toggle('active',b.getAttribute('data-zone')===state.ui.zoneOverlay);});
  $('roleBadgeBtn').classList.toggle('active',state.ui.roleBadges);
  $('miniMapBtn').classList.toggle('active',state.ui.miniMap);
  $('flipBtn').classList.toggle('active',state.ui.flipped);
  $('drawPressingBtn').classList.toggle('active', state.ui.tool === 'press');
  $('drawPassingBtn').classList.toggle('active', state.ui.tool === 'pass');
  $('removeBallBtn').textContent = state.ui.ballVisible ? '✕ Hide' : '◉ Show';
  $('undoBtn').disabled = snapIdx <= 0;
  $('redoBtn').disabled = snapIdx >= snaps.length - 1;
}

// ================= FORM INPUT WIRING =================
function wireFormationInput(teamKey, phase, inputId, arrowId) {
  var input = $(inputId);
  var arrow = $(arrowId);

  function storedValue() {
    var t = state[teamKey];
    if (phase === 'BASE')  return t.base  || '';
    if (phase === 'IP')    return t.ip    || '';
    if (phase === 'OOP')   return t.oop   || '';
    return t.trans || '';
  }

  function commit() {
    var raw = input.value.trim();
    if (!raw) {
      if (phase === 'BASE') setBase(teamKey, '');
      else setPhaseForm(teamKey, phase, '');
      return;
    }
    if (!isValidFormationName(raw)) {
      input.classList.add('invalid');
      showToast('error','Invalid formation','Could not read "'+raw+'". Use a code like 4-3-3 or 3-2-5.');
      return;
    }
    input.classList.remove('invalid');
    if (phase === 'BASE') setBase(teamKey, raw);
    else setPhaseForm(teamKey, phase, raw);
  }

  input.addEventListener('input', function () {
    var raw=input.value.trim(), hint=$('formHint');
    if(!raw){hint.style.display='none';input.classList.remove('invalid');return;}
    if(isValidFormationName(raw)){hint.style.display='none';input.classList.remove('invalid');input.classList.add('valid-flash');setTimeout(function(){input.classList.remove('valid-flash');},150);return;}
    var nums=raw.replace(/[\s_–—]+/g,'').split('-').filter(function(v){return /^\d+$/.test(v);});
    var sum=nums.reduce(function(n,v){return n+parseInt(v,10)},0);
    var reason=!/^[0-9–—_-]+$/.test(raw)?'not a formation code':(sum?' has '+sum+' outfielders, needs 10':'needs 10 outfielders');
    hint.textContent=raw+' → '+reason;
    var r=input.getBoundingClientRect();
    hint.style.left=Math.max(8,Math.min(window.innerWidth-228,r.left))+'px';
    hint.style.top=(r.bottom+3)+'px';hint.style.display='block';input.classList.add('invalid');
  });

  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      commit();
      input.blur();
    } else if (e.key === 'Escape') {
      input.value = storedValue();
      input.classList.remove('invalid');
      input.blur();
    }
  });

  input.addEventListener('blur', function () {
    if (input.value.trim() !== storedValue()) commit();
    else input.classList.remove('invalid');
  });

  input.addEventListener('change', function () {
    var raw = input.value.trim();
    if (raw && isValidFormationName(raw)) {
      if (phase === 'BASE') setBase(teamKey, raw);
      else setPhaseForm(teamKey, phase, raw);
    }
  });

  arrow.addEventListener('click', function () {
    input.focus();
    if (typeof input.showPicker === 'function') {
      try { input.showPicker(); } catch (e) { /* ignore */ }
    }
  });
}

// ================= WIRING =================
function wire() {
  $('endTurnBtn').addEventListener('click',endTurn);
  $('shootBtn').addEventListener('click',function(){shootAction(false);});
  $('modeToggleBtn').addEventListener('click',toggleMode);
  $('newMatchBtn').addEventListener('click',newMatch);
  $('matchLength').addEventListener('change',function(e){setMatchLength(e.target.value);});
  document.querySelectorAll('.phase-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      setPhase(btn.getAttribute('data-team'), btn.getAttribute('data-phase'));
    });
  });

  $('homeVisBtn').addEventListener('click', function () {
    state.ui.homeVis = !state.ui.homeVis;
    syncUI(); render();
  });
  $('awayVisBtn').addEventListener('click', function () {
    state.ui.awayVis = !state.ui.awayVis;
    syncUI(); render();
  });

  $('homeMorph').addEventListener('input', function (e) { setMorph('home', parseInt(e.target.value, 10)); });
  $('awayMorph').addEventListener('input', function (e) { setMorph('away', parseInt(e.target.value, 10)); });

  wireFormationInput('home', 'BASE', 'homeBaseInput', 'homeBaseArrow');
  wireFormationInput('home', 'IP', 'homeIPInput', 'homeIPArrow');
  wireFormationInput('home', 'OOP', 'homeOOPInput', 'homeOOPArrow');
  wireFormationInput('home', 'TRANS', 'homeTransInput', 'homeTransArrow');
  wireFormationInput('away', 'BASE', 'awayBaseInput', 'awayBaseArrow');
  wireFormationInput('away', 'IP', 'awayIPInput', 'awayIPArrow');
  wireFormationInput('away', 'OOP', 'awayOOPInput', 'awayOOPArrow');
  wireFormationInput('away', 'TRANS', 'awayTransInput', 'awayTransArrow');

  $('mirrorBtn').addEventListener('click', mirrorPhase);
  $('resetPhaseBtn').addEventListener('click', resetPhase);
  var resetConfirmUntil=0;
  $('resetAllBtn').addEventListener('click', function () {
    var now=Date.now();
    if(now<resetConfirmUntil){resetAll();resetConfirmUntil=0;$('resetAllBtn').classList.remove('warn');}
    else {resetConfirmUntil=now+3000;$('resetAllBtn').classList.add('warn');showToast('warning','Confirm reset','Click Reset All again within 3 seconds.');setTimeout(function(){if(Date.now()>=resetConfirmUntil)$('resetAllBtn').classList.remove('warn');},3000);}
  });

  $('undoBtn').addEventListener('click', undo);
  $('redoBtn').addEventListener('click', redo);

  $('saveBtn').addEventListener('click', saveState);
  $('loadBtn').addEventListener('click', loadState);

  document.querySelectorAll('.zone-option').forEach(function(btn){
    btn.addEventListener('click',function(){
      state.ui.zoneOverlay=btn.getAttribute('data-zone'); syncUI(); render();
    });
  });
  $('defLineBtn').addEventListener('click', function () {
    state.ui.defLine = !state.ui.defLine;
    syncUI(); render();
  });
  $('roleBadgeBtn').addEventListener('click',function(){state.ui.roleBadges=!state.ui.roleBadges;syncUI();render();});
  $('miniMapBtn').addEventListener('click',function(){state.ui.miniMap=!state.ui.miniMap;syncUI();render();});
  $('flipBtn').addEventListener('click',function(){state.ui.flipped=!state.ui.flipped;syncUI();render();});

  ['home','away'].forEach(function(k){
    $(k+'MorphPlay').addEventListener('click',function(){
      if(state[k].phase==='BASE'||state[k].phase==='TRANS')return;
      state.ui.playback[k]=state.ui.playback[k]?null:{start:performance.now()};
      $(k+'MorphPlay').textContent=state.ui.playback[k]?'⏸':'▶';
      if(state.ui.playback[k])startRaf();
      syncUI();render();
    });
  });

  $('matchupHomeBtn').addEventListener('click', function () { setMatchup('home'); });
  $('matchupAwayBtn').addEventListener('click', function () { setMatchup('away'); });

  $('drawPressingBtn').addEventListener('click', function () {
    state.ui.tool = (state.ui.tool === 'press') ? null : 'press';
    canvas.classList.toggle('drawing', !!state.ui.tool);
    canvas.style.cursor = '';
    syncUI(); render();
  });
  $('drawPassingBtn').addEventListener('click', function () {
    state.ui.tool = (state.ui.tool === 'pass') ? null : 'pass';
    canvas.classList.toggle('drawing', !!state.ui.tool);
    canvas.style.cursor = '';
    syncUI(); render();
  });
  $('passModeBtn').addEventListener('click',function(){
    state.ui.passMode=state.ui.passMode?null:{source:null,target:null};
    $('passModeBtn').classList.toggle('active',!!state.ui.passMode);
  });
  $('clearDrawingsBtn').addEventListener('click', function () {
    state.ui.pressing = [];
    state.ui.passing = [];
    pushSnap();
    render();
  });

  $('centerBallBtn').addEventListener('click', function () {
    state.ball = { x: 0.5, y: 0.5 };
    state.ui.ballVisible = true;
    pushSnap();
    syncUI(); render();
  });
  $('removeBallBtn').addEventListener('click', function () {
    state.ui.ballVisible = !state.ui.ballVisible;
    if(!state.ui.ballVisible) state.ui.trail=[];
    syncUI(); render();
  });

  canvas.addEventListener('mousedown', onDown);
  canvas.addEventListener('touchstart', onDown, { passive: false });

  document.querySelectorAll('[data-tip], [title]').forEach(function(el){
    el.setAttribute('aria-label',el.getAttribute('data-tip')||el.title||el.textContent);
    el.addEventListener('mouseenter',function(){showTooltip(el);});
    el.addEventListener('mouseleave',hideTooltip);
    el.addEventListener('focus',function(){showTooltip(el);});
    el.addEventListener('blur',hideTooltip);
  });

  function openQuick(){ $('quickOverlay').classList.add('show'); }
  function closeQuick(){ $('quickOverlay').classList.remove('show'); localStorage.setItem('tacticalPitchPro_onboarded_v1','true'); }
  $('helpBtn').addEventListener('click',openQuick);
  $('quickGotIt').addEventListener('click',closeQuick);
  $('quickOverlay').addEventListener('click',function(e){if(e.target===this)closeQuick();});
  $('shortcutHelpBtn').addEventListener('click',function(){closeQuick();showToast('info','Keyboard shortcuts','U undo · R redo · S save · L load · 1-4 Home phases · Shift+1-4 Away · C ball center · H hide ball · Esc cancel');});

  canvas.addEventListener('contextmenu',function(e){
    e.preventDefault();
    var c=canvasCoords(e), hit=hitTest(c.x,c.y), hh=hitTestHandle(c.x,c.y);
    var menu=$('contextMenu');
    var items=[];
    if(hit&&hit.kind==='player') items=[
      ['Set as ball carrier',function(){state.ball.x=visualX(hit.team,hit.index,playersOf(hit.team)[hit.index].x);state.ball.y=visualY(hit.team,hit.index,playersOf(hit.team)[hit.index].y);state[hit.team].carrier=hit.index;pushSnap();render();}],
      ['Mirror y',function(){var arr=dragArrayOf(hit.team);if(arr&&arr[hit.index]){arr[hit.index].y=1-arr[hit.index].y;pushSnap();render();}}],
      ['Duplicate',function(){var arr=dragArrayOf(hit.team);if(arr){var p=arr[hit.index];if(p){arr.push({x:Math.min(1,p.x+.03),y:Math.min(1,p.y+.03),role:p.role});pushSnap();render();}}}],
      ['Delete',function(){var arr=dragArrayOf(hit.team);if(arr){arr.splice(hit.index,1);state[hit.team].carrier=null;pushSnap();render();}}]
    ];
    else if(hit&&hit.kind==='ball') items=[['Center ball',function(){state.ball={x:.5,y:.5};pushSnap();render();}],['Hide ball',function(){state.ui.ballVisible=false;syncUI();render();}]];
    else if(hh) items=[['Delete line',function(){state.ui[hh.lineType].splice(hh.index,1);pushSnap();render();}],['Reset curve',function(){var l=state.ui[hh.lineType][hh.index];l.cx=(l.x1+l.x2)/2;l.cy=(l.y1+l.y2)/2;pushSnap();render();}]];
    else items=[['Clear selection',function(){state.ui.selection={};render();}],['Reset phase',resetPhase],['Toggle zones',function(){state.ui.zoneOverlay=state.ui.zoneOverlay==='off'?'thirds':'off';syncUI();render();}],['Toggle defensive line',function(){state.ui.defLine=!state.ui.defLine;syncUI();render();}]];
    menu.innerHTML='';
    items.forEach(function(a){var b=document.createElement('button');b.textContent=a[0];b.addEventListener('click',function(){menu.style.display='none';a[1]();});menu.appendChild(b);});
    menu.style.display='block';
    var mr=menu.getBoundingClientRect();
    menu.style.left=Math.max(8,Math.min(window.innerWidth-mr.width-8,e.clientX))+'px';
    menu.style.top=Math.max(8,Math.min(window.innerHeight-mr.height-8,e.clientY))+'px';
  });
  document.addEventListener('click',function(e){if(!e.target.closest||!e.target.closest('#contextMenu'))$('contextMenu').style.display='none';});

  window.addEventListener('keydown',function(e){
    var tag=document.activeElement&&document.activeElement.tagName;
    if(!e.ctrlKey&&!e.metaKey&&tag!=='INPUT'&&tag!=='TEXTAREA'&&e.key.toLowerCase()==='v'){
      var h=state.ui.hover;
      state.ui.laneDown=true;
      state.ui.laneSource=h&&h.kind==='player'?h:null;
      render();
    }
  });
  window.addEventListener('keyup',function(e){
    if(e.key.toLowerCase()==='v'){state.ui.laneDown=false;state.ui.laneSource=null;render();}
  });
  window.addEventListener('keydown',function(e){
    var tag=document.activeElement&&document.activeElement.tagName;
    var typing=tag==='INPUT'||tag==='TEXTAREA';
    if(e.key==='Escape'){state.ui.tool=null;state.ui.selection={};$('contextMenu').style.display='none';if($('quickOverlay').classList.contains('show'))closeQuick();syncUI();render();return;}
    if(typing)return;
    var mod=e.ctrlKey||e.metaKey;
    if(mod&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?redo():undo();}
    else if(mod&&e.key.toLowerCase()==='y'){e.preventDefault();redo();}
    else if(mod&&e.key.toLowerCase()==='s'){e.preventDefault();saveState();}
    else if(mod&&e.key.toLowerCase()==='o'){e.preventDefault();loadState();}
    else if(e.key.toLowerCase()==='u')undo();
    else if(e.key.toLowerCase()==='r')redo();
    else if(e.key.toLowerCase()==='s')saveState();
    else if(e.key.toLowerCase()==='l')loadState();
    else if(e.key==='C'||e.key==='c'){state.ball={x:.5,y:.5};state.ui.ballVisible=true;pushSnap();syncUI();render();}
    else if(e.key==='H'||e.key==='h'){state.ui.ballVisible=!state.ui.ballVisible;syncUI();render();}
    else if(e.key==='Z'||e.key==='z'){state.ui.zoneOverlay=state.ui.zoneOverlay==='off'?'thirds':'off';syncUI();render();}
    else if(e.key==='D'||e.key==='d'){state.ui.defLine=!state.ui.defLine;syncUI();render();}
    else if(e.key==='M'||e.key==='m')mirrorPhase();
    else if(e.key==='?'||e.shiftKey&&e.key==='/' )openQuick();
    else if(['1','2','3','4'].indexOf(e.key)>=0){
      var phases=['BASE','IP','OOP','TRANS'];var idx=parseInt(e.key,10)-1;
      if(idx>=0) setPhase(e.shiftKey?'away':'home',phases[idx]);
    }
  });
}

// ================= INIT =================
function init() {
  populateDatalists();
  wire();
  syncUI();
  render();
  pushSnap();
  if(!localStorage.getItem('tacticalPitchPro_onboarded_v1')) $('quickOverlay').classList.add('show');
}

init();

})();
