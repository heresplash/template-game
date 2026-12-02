var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

// no-table:./windows-L5zkdMzl.js
var require_windows_L5zkdMzl = __commonJS({
  "no-table:./windows-L5zkdMzl.js"() {
    throw new Error("The UI plugin leaves gamepad_standardizer's bundled controller tables out: keep configureDB on its default (fetch).");
  }
});

// no-table:./macos-CU3Es3BL.js
var require_macos_CU3Es3BL = __commonJS({
  "no-table:./macos-CU3Es3BL.js"() {
    throw new Error("The UI plugin leaves gamepad_standardizer's bundled controller tables out: keep configureDB on its default (fetch).");
  }
});

// no-table:./linux-CCiG65YN.js
var require_linux_CCiG65YN = __commonJS({
  "no-table:./linux-CCiG65YN.js"() {
    throw new Error("The UI plugin leaves gamepad_standardizer's bundled controller tables out: keep configureDB on its default (fetch).");
  }
});

// no-table:./android-DewRsbg4.js
var require_android_DewRsbg4 = __commonJS({
  "no-table:./android-DewRsbg4.js"() {
    throw new Error("The UI plugin leaves gamepad_standardizer's bundled controller tables out: keep configureDB on its default (fetch).");
  }
});

// no-table:./ios-C7BkBa-O.js
var require_ios_C7BkBa_O = __commonJS({
  "no-table:./ios-C7BkBa-O.js"() {
    throw new Error("The UI plugin leaves gamepad_standardizer's bundled controller tables out: keep configureDB on its default (fetch).");
  }
});

// src/pixi/Ui.ts
import { Container as Container2, Graphics, Rectangle } from "pixi.js";
import { Behaviour } from "pixi-heresplash";

// src/core/types.ts
var DIRS = ["up", "down", "left", "right"];
var NO_INPUT = { ui_tap: [], ui_pressing: [], ui_repeat: [] };
var tapped = (input2, button) => input2.ui_tap.includes(button);
function direction(input2) {
  for (const dir of DIRS) if (input2.ui_tap.includes(dir) || input2.ui_repeat.includes(dir)) return dir;
  return null;
}
var horizontal = (dir) => dir === "left" || dir === "right";
var forward = (dir) => dir === "down" || dir === "right";

// src/core/node.ts
var centre = (r) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });
function gap(a, b4, axis) {
  const [a0, a1, b0, b1] = axis === "x" ? [a.x, a.x + a.w, b4.x, b4.x + b4.w] : [a.y, a.y + a.h, b4.y, b4.y + b4.h];
  return Math.max(0, b0 - a1, a0 - b1);
}
function spatialScore(from, to, dir) {
  const a = centre(from);
  const b4 = centre(to);
  const along = horizontal(dir) ? b4.x - a.x : b4.y - a.y;
  const ahead = forward(dir) ? along : -along;
  if (ahead <= 0.5) return null;
  const aside = gap(from, to, horizontal(dir) ? "y" : "x");
  const offCentre = Math.abs(horizontal(dir) ? b4.y - a.y : b4.x - a.x);
  if (aside > 0 && offCentre > ahead * 2) return null;
  return ahead + aside * 3 + offCentre * 0.01;
}
function nearest(list2, from, axis) {
  if (!from) return void 0;
  const at = centre(from)[axis];
  let best;
  let bestD = Infinity;
  for (const node of list2) {
    const box = node.box();
    if (!box) continue;
    const d2 = Math.abs(centre(box)[axis] - at);
    if (d2 < bestD) [best, bestD] = [node, d2];
  }
  return best;
}
function topLeft(list2) {
  let best;
  let bestBox = null;
  for (const node of list2) {
    const box = node.box();
    if (!box) continue;
    const above = bestBox && box.y + box.h / 2 < bestBox.y;
    const sameRow = bestBox && Math.abs(box.y - bestBox.y) < Math.min(box.h, bestBox.h) / 2;
    if (!bestBox || above || sameRow && box.x < bestBox.x) [best, bestBox] = [node, box];
  }
  return best;
}
var UiNode = class {
  constructor() {
    __publicField(this, "name", "");
    __publicField(this, "parent", null);
    /** where the host draws it, in a space shared by the whole scope */
    __publicField(this, "rect", null);
    __publicField(this, "off", false);
    __publicField(this, "listeners", /* @__PURE__ */ new Map());
  }
  on(event, listener) {
    let of = this.listeners.get(event);
    if (!of) this.listeners.set(event, of = /* @__PURE__ */ new Set());
    of.add(listener);
    return () => void of.delete(listener);
  }
  emit(event, value) {
    for (const listener of [...this.listeners.get(event) ?? []]) listener(value);
  }
  get disabled() {
    return this.off;
  }
  set disabled(off) {
    if (this.off === off) return;
    this.off = off;
    this.emit("state");
    this.scope?.host?.treeChanged();
  }
  get scope() {
    for (let node = this; node; node = node.parent) if (node instanceof UiScope) return node;
    return null;
  }
  /** in a scope, and every group above shows it (not on a tab page that is away) */
  get live() {
    let node = this;
    while (!(node instanceof UiScope)) {
      if (!node.parent?.shown().includes(node)) return false;
      node = node.parent;
    }
    return true;
  }
  box() {
    return this.rect?.() ?? null;
  }
  detach() {
    this.parent?.remove(this);
  }
};
var UiControl = class extends UiNode {
  constructor() {
    super(...arguments);
    __publicField(this, "hasFocus", false);
    __publicField(this, "isDown", false);
  }
  get focused() {
    return this.hasFocus;
  }
  get pressed() {
    return this.isDown;
  }
  /** every input is this control's alone right now (an open drop-down, a text being typed) */
  get modal() {
    return false;
  }
  /** leave the modal state: the cursor is going elsewhere */
  release() {
  }
  /** a direction this control uses itself, so the cursor cannot leave that way */
  keeps(_dir) {
    return this.modal;
  }
  /** a direction the cursor can NEVER leave by (`keeps` may be for now only: a view not yet at its end) */
  blocks(dir) {
    return this.keeps(dir);
  }
  focusable() {
    return !this.disabled;
  }
  enter() {
    return this.focusable() ? this : null;
  }
  /** one frame with the cursor here; true = the input was used, nothing above sees it */
  handle(_input, frame) {
    this.setPressed(frame.held);
    return false;
  }
  /** a pointer click */
  activate() {
  }
  /** called by the root only */
  setFocused(on) {
    if (this.hasFocus === on) return;
    this.hasFocus = on;
    if (!on) this.isDown = false;
    this.emit("state");
    this.emit(on ? "focus" : "blur");
  }
  setPressed(on) {
    if (this.isDown === on) return;
    this.isDown = on;
    this.emit("state");
  }
};
var UiScroll = class {
  constructor(view, content) {
    this.view = view;
    this.content = content;
    __publicField(this, "x", 0);
    __publicField(this, "y", 0);
    /** the reader moved the view: the cursor does not pull it back until it really moves */
    __publicField(this, "byReader", false);
  }
};
var UiGroup = class extends UiNode {
  constructor() {
    super(...arguments);
    __publicField(this, "children", []);
    __publicField(this, "layout", "column");
    /** grid only */
    __publicField(this, "columns", 1);
    /** the cursor leaving one end comes back at the other */
    __publicField(this, "loop", false);
    /** "one" = exactly one toggle inside is on (radio buttons, a tab bar, a button group) */
    __publicField(this, "pick", "none");
    /** the child the cursor was in last */
    __publicField(this, "cursor", null);
    __publicField(this, "scroll", null);
  }
  add(node, at = this.children.length) {
    node.parent?.remove(node);
    node.parent = this;
    this.children.splice(at, 0, node);
    this.scope?.host?.treeChanged();
    return node;
  }
  remove(node) {
    const at = this.children.indexOf(node);
    if (at < 0) return;
    const host = this.scope?.host;
    this.children.splice(at, 1);
    node.parent = null;
    if (this.cursor === node) this.cursor = null;
    host?.treeChanged();
  }
  order(compare) {
    this.children.sort(compare);
  }
  /** the children the cursor can be in now */
  shown() {
    return this.children;
  }
  focusable() {
    return !this.disabled && this.shown().some((child) => child.focusable());
  }
  /** the checked toggle, as an index of `children` (-1 = none) */
  get picked() {
    return this.children.findIndex((child) => child instanceof UiToggle && child.checked);
  }
  /** input a control inside did not use; `from` = the child it came up through */
  handle(_input, _from) {
    return false;
  }
  /** the sibling the cursor moves to from `child` going `dir`; null = not in this group */
  neighbour(child, dir) {
    const list2 = this.shown();
    const at = list2.indexOf(child);
    if (at < 0) return null;
    const add = forward(dir) ? 1 : -1;
    if (this.layout === "free") {
      const from = child.box();
      return from ? this.spatial(list2, child, from, dir) : this.walk(list2, at, add, 0, list2.length);
    }
    if (this.layout === "grid") {
      const cols = Math.max(1, this.columns);
      const row = Math.floor(at / cols) * cols;
      if (horizontal(dir)) return this.walk(list2, at, add, row, Math.min(row + cols, list2.length));
      for (let i2 = at + add * cols; i2 >= 0 && i2 < list2.length; i2 += add * cols) if (list2[i2].focusable()) return list2[i2];
      const lastRow = Math.floor((list2.length - 1) / cols) * cols;
      return add > 0 && row < lastRow && at + cols >= list2.length ? this.walk(list2, list2.length, -1, lastRow, list2.length) : null;
    }
    return horizontal(dir) === (this.layout === "row") ? this.walk(list2, at, add, 0, list2.length) : null;
  }
  /** from index `at`, step by `add` inside [lo, hi) to the next child the cursor can rest in */
  walk(list2, at, add, lo, hi) {
    const span = hi - lo;
    for (let i2 = at + add, tries = 0; tries < span; i2 += add, tries++) {
      if (i2 < lo || i2 >= hi) {
        if (!this.loop) return null;
        i2 = lo + ((i2 - lo) % span + span) % span;
      }
      if (i2 === at) return null;
      if (list2[i2].focusable()) return list2[i2];
    }
    return null;
  }
  spatial(list2, child, from, dir) {
    let best = null;
    let bestScore = Infinity;
    for (const node of list2) {
      const box = node === child ? null : node.box();
      if (!box || !node.focusable()) continue;
      const score = spatialScore(from, box, dir);
      if (score !== null && score < bestScore) [best, bestScore] = [node, score];
    }
    return best;
  }
  enter(dir, from) {
    if (this.disabled) return null;
    const list2 = this.shown().filter((child) => child.focusable());
    if (!list2.length) return null;
    const kept = this.pick === "one" ? this.children[this.picked] : this.cursor;
    const last = kept && list2.includes(kept) ? kept : void 0;
    let pick;
    if (dir === null) pick = last ?? (this.layout === "free" ? topLeft(list2) : void 0);
    else if (this.layout === "free") pick = (from && this.closest(list2, from)) ?? last;
    else if (this.layout === "grid") {
      const all = this.shown();
      const cols = Math.max(1, this.columns);
      const lastRow = Math.floor((all.length - 1) / cols);
      const edge = list2.filter((child) => {
        const i2 = all.indexOf(child);
        if (horizontal(dir)) return forward(dir) ? i2 % cols === 0 : i2 % cols === cols - 1 || i2 === all.length - 1;
        return Math.floor(i2 / cols) === (forward(dir) ? 0 : lastRow);
      });
      const side = edge.length ? edge : list2;
      pick = (last && side.includes(last) ? last : void 0) ?? nearest(side, from, horizontal(dir) ? "y" : "x") ?? side[0];
    } else if (horizontal(dir) === (this.layout === "row")) pick = forward(dir) ? list2[0] : list2[list2.length - 1];
    else pick = last ?? nearest(list2, from, this.layout === "row" ? "x" : "y");
    return (pick ?? list2[0]).enter(dir, from);
  }
  closest(list2, from) {
    const a = centre(from);
    let best;
    let bestD = Infinity;
    for (const node of list2) {
      const box = node.box();
      if (!box) continue;
      const b4 = centre(box);
      const d2 = Math.hypot(b4.x - a.x, b4.y - a.y);
      if (d2 < bestD) [best, bestD] = [node, d2];
    }
    return best;
  }
  /** does the content not fit the view */
  get scrollable() {
    const view = this.scroll?.view();
    const content = this.scroll?.content();
    return !!view && !!content && (content.w > view.w + 0.5 || content.h > view.h + 0.5);
  }
  /** move the view; true = it moved */
  scrollBy(dx, dy, byReader = false) {
    const s2 = this.scroll;
    const view = s2?.view();
    const content = s2?.content();
    if (!s2 || !view || !content) return false;
    const x4 = Math.min(Math.max(0, s2.x + dx), Math.max(0, content.w - view.w));
    const y3 = Math.min(Math.max(0, s2.y + dy), Math.max(0, content.h - view.h));
    if (byReader) s2.byReader = true;
    if (x4 === s2.x && y3 === s2.y) return false;
    s2.x = x4;
    s2.y = y3;
    this.emit("scroll", { x: x4, y: y3 });
    return true;
  }
  /** bring a node inside into the view (the cursor moved onto it) */
  reveal(node) {
    const view = this.scroll?.view();
    const box = node.box();
    if (!this.scroll || !view || !box) return;
    this.scroll.byReader = false;
    const out = (lo, size, viewLo, viewSize) => lo < viewLo ? lo - viewLo : Math.max(0, Math.min(lo - viewLo, lo + size - viewLo - viewSize));
    this.scrollBy(out(box.x, box.w, view.x, view.w), out(box.y, box.h, view.y, view.h));
  }
};
var UiTabs = class extends UiGroup {
  constructor() {
    super(...arguments);
    __publicField(this, "at", 0);
    __publicField(this, "loop", true);
  }
  get index() {
    return this.at;
  }
  select(index) {
    const n = this.children.length;
    if (!n) return;
    const to = this.loop ? (index % n + n) % n : Math.min(Math.max(0, index), n - 1);
    if (to === this.at) return;
    this.at = to;
    this.emit("change", to);
    this.scope?.host?.treeChanged();
  }
  shown() {
    const page = this.children[this.at];
    return page ? [page] : [];
  }
  neighbour() {
    return null;
  }
  handle(input2) {
    const turn = (tapped(input2, "nextTab") ? 1 : 0) - (tapped(input2, "prevTab") ? 1 : 0);
    if (!turn) return false;
    this.select(this.at + turn);
    return true;
  }
};
var UiPager = class extends UiGroup {
  constructor() {
    super(...arguments);
    __publicField(this, "pages", 1);
    __publicField(this, "at", 0);
    __publicField(this, "loop", true);
  }
  get index() {
    return this.at;
  }
  select(index) {
    const n = Math.max(1, this.pages);
    const to = this.loop ? (index % n + n) % n : Math.min(Math.max(0, index), n - 1);
    if (to === this.at) return;
    this.at = to;
    this.emit("state");
    this.emit("change", to);
  }
  handle(input2) {
    const turn = (tapped(input2, "nextTab") ? 1 : 0) - (tapped(input2, "prevTab") ? 1 : 0);
    if (!turn) return false;
    this.select(this.at + turn);
    return true;
  }
};
var UiScope = class extends UiGroup {
  constructor() {
    super(...arguments);
    __publicField(this, "host", null);
    /** cancel / escape closes it */
    __publicField(this, "closeOnCancel", false);
    /** a pointer press on nothing of it closes it */
    __publicField(this, "closeOnOutside", false);
    /** the game underneath keeps its input while this is on top (a HUD); false = a menu */
    __publicField(this, "gameInput", false);
  }
  get active() {
    return this.host?.top === this;
  }
  close() {
    this.host?.close(this);
  }
  handle(input2) {
    if (!this.closeOnCancel || !(tapped(input2, "cancel") || tapped(input2, "escape"))) return false;
    this.emit("cancel");
    this.close();
    return true;
  }
};
var UiToggle = class _UiToggle extends UiControl {
  constructor() {
    super(...arguments);
    __publicField(this, "isOn", false);
  }
  get checked() {
    return this.isOn;
  }
  set checked(on) {
    this.set(on);
  }
  set(on) {
    if (this.isOn === on) return;
    const group = this.parent?.pick === "one" ? this.parent : null;
    this.isOn = on;
    this.emit("state");
    this.emit("change", on);
    if (!group || !on) return;
    for (const other of group.children) if (other !== this && other instanceof _UiToggle) other.set(false);
    group.emit("change", group.children.indexOf(this));
  }
  handle(input2, frame) {
    super.handle(input2, frame);
    if (!tapped(input2, "confirm")) return false;
    this.activate();
    return true;
  }
  activate() {
    this.set(this.parent?.pick === "one" ? true : !this.isOn);
  }
};
function linkTabs(bar, tabs) {
  const toggles = () => bar.children.filter((child) => child instanceof UiToggle);
  toggles()[tabs.index]?.set(true);
  bar.on("change", (index) => tabs.select(toggles().indexOf(bar.children[index])));
  tabs.on("change", (index) => toggles()[index]?.set(true));
}

// src/core/audit.ts
function unreachable(root) {
  const top = root.top;
  if (!top || root.focus?.modal) return [];
  const controls = [];
  const groups = [];
  const collect = (node) => {
    if (node instanceof UiControl) controls.push(node);
    else if (node instanceof UiGroup) {
      groups.push(node);
      node.children.forEach(collect);
    }
  };
  collect(top);
  const tabs = groups.filter((group) => group instanceof UiTabs);
  const saved = { focus: root.focus, cursors: groups.map((group) => group.cursor), pages: tabs.map((t) => t.index), views: groups.map((group) => group.scroll && { ...group.scroll }) };
  const quiet = (run) => {
    const emits = [...groups, ...controls].map((node) => [node, node.emit]);
    for (const [node] of emits) node.emit = () => {
    };
    try {
      return run();
    } finally {
      for (const [node, emit] of emits) node.emit = emit;
    }
  };
  const seen = /* @__PURE__ */ new Set();
  const visited = /* @__PURE__ */ new Set();
  const key = () => `${controls.indexOf(root.focus)}|${tabs.map((t) => t.index).join(",")}`;
  const restore = (focus, pages) => {
    tabs.forEach((t, i2) => t.select(pages[i2]));
    root.setFocus(focus);
  };
  const touched = root.touched;
  root.touched = true;
  quiet(() => {
    root.treeChanged();
    const queue = [{ focus: root.focus, pages: tabs.map((t) => t.index) }];
    while (queue.length) {
      const state = queue.pop();
      restore(state.focus, state.pages);
      if (visited.has(key())) continue;
      visited.add(key());
      if (root.focus) seen.add(root.focus);
      const moves = [
        ...DIRS.map((dir) => () => void (root.focus?.blocks(dir) || root.move(dir))),
        ...tabs.filter((t) => t.live).flatMap((t) => [() => t.select(t.index + 1), () => t.select(t.index - 1)])
      ];
      for (const move of moves) {
        restore(state.focus, state.pages);
        move();
        root.treeChanged();
        if (!visited.has(key())) queue.push({ focus: root.focus, pages: tabs.map((t) => t.index) });
      }
    }
    tabs.forEach((t, i2) => t.select(saved.pages[i2]));
    root.setFocus(saved.focus);
    groups.forEach((group, i2) => {
      group.cursor = saved.cursors[i2];
      const view = saved.views[i2];
      if (group.scroll && view) Object.assign(group.scroll, { x: view.x, y: view.y, byReader: view.byReader });
    });
  });
  root.touched = touched;
  return controls.filter((control) => !control.disabled && !seen.has(control));
}

// src/core/controls.ts
var UiButton = class extends UiControl {
  handle(input2, frame) {
    super.handle(input2, frame);
    if (!tapped(input2, "confirm")) return false;
    this.emit("press");
    return true;
  }
  activate() {
    this.emit("press");
  }
};
var UiHoldButton = class extends UiControl {
  constructor() {
    super(...arguments);
    __publicField(this, "seconds", 1);
    __publicField(this, "filled", 0);
    /** let go since it last fired */
    __publicField(this, "armed", true);
  }
  /** 0..1 while it fills */
  get progress() {
    return this.filled;
  }
  handle(input2, frame) {
    super.handle(input2, frame);
    const before = this.filled;
    if (!frame.held) {
      this.filled = 0;
      this.armed = true;
    } else if (this.armed) {
      this.filled = Math.min(1, this.filled + frame.dt / (this.seconds * 1e3));
      if (this.filled >= 1) {
        this.filled = 0;
        this.armed = false;
        this.emit("press");
      }
    }
    if (this.filled !== before) this.emit("state");
    return frame.held || tapped(input2, "confirm");
  }
  setFocused(on) {
    if (!on) this.filled = 0;
    super.setFocused(on);
  }
};
var UiSlider = class extends UiControl {
  constructor() {
    super(...arguments);
    __publicField(this, "min", 0);
    __publicField(this, "max", 1);
    __publicField(this, "step", 0.1);
    __publicField(this, "at", 0);
  }
  get value() {
    return this.at;
  }
  set value(value) {
    const snapped = this.step > 0 ? this.min + Math.round((value - this.min) / this.step) * this.step : value;
    const to = Math.min(this.max, Math.max(this.min, Number(snapped.toFixed(6))));
    if (to === this.at) return;
    this.at = to;
    this.emit("state");
    this.emit("change", to);
  }
  /** 0..1 along the track */
  get ratio() {
    return this.max > this.min ? (this.at - this.min) / (this.max - this.min) : 0;
  }
  set ratio(ratio) {
    this.value = this.min + ratio * (this.max - this.min);
  }
  handle(input2, frame) {
    super.handle(input2, frame);
    const dir = direction(input2);
    if (!dir || !this.keeps(dir)) return false;
    this.value = this.at + (dir === "right" ? this.step : -this.step);
    return true;
  }
  keeps(dir) {
    return horizontal(dir);
  }
};
var UiSelector = class extends UiControl {
  constructor() {
    super(...arguments);
    __publicField(this, "loop", true);
    __publicField(this, "list", []);
    __publicField(this, "at", 0);
  }
  get options() {
    return this.list;
  }
  /** the chosen option stays chosen when the new list still has it */
  set options(options) {
    const kept = options.indexOf(this.value);
    this.list = options;
    if (kept >= 0) this.at = kept;
    else {
      this.at = 0;
      this.emit("change", this.value);
    }
    this.emit("state");
  }
  get index() {
    return this.at;
  }
  set index(index) {
    const n = this.list.length;
    if (!n) return;
    const to = this.loop ? (index % n + n) % n : Math.min(Math.max(0, index), n - 1);
    if (to === this.at) return;
    this.at = to;
    this.emit("state");
    this.emit("change", this.value);
  }
  get value() {
    return this.list[this.at] ?? "";
  }
  set value(value) {
    const at = this.list.indexOf(value);
    if (at >= 0) this.index = at;
  }
  handle(input2, frame) {
    super.handle(input2, frame);
    const dir = direction(input2);
    if (dir && this.keeps(dir)) this.index = this.at + (dir === "right" ? 1 : -1);
    else if (tapped(input2, "confirm")) this.index = this.at + 1;
    else return false;
    return true;
  }
  activate() {
    this.index = this.at + 1;
  }
  keeps(dir) {
    return horizontal(dir);
  }
};
var UiDropdown = class extends UiControl {
  constructor() {
    super(...arguments);
    __publicField(this, "list", []);
    __publicField(this, "at", 0);
    __publicField(this, "isOpen", false);
    __publicField(this, "lit", 0);
  }
  get options() {
    return this.list;
  }
  set options(options) {
    const kept = options.indexOf(this.value);
    this.list = options;
    this.isOpen = false;
    if (kept >= 0) this.at = kept;
    else {
      this.at = 0;
      this.emit("change", this.value);
    }
    this.emit("state");
  }
  get index() {
    return this.at;
  }
  get value() {
    return this.list[this.at] ?? "";
  }
  set value(value) {
    const at = this.list.indexOf(value);
    if (at >= 0) this.choose(at);
  }
  get open() {
    return this.isOpen;
  }
  /** the option the cursor is on while open */
  get highlight() {
    return this.lit;
  }
  get modal() {
    return this.isOpen;
  }
  release() {
    this.setOpen(false);
  }
  setOpen(open) {
    if (this.isOpen === open || open && !this.list.length) return;
    this.isOpen = open;
    this.lit = this.at;
    this.emit("state");
    this.emit(open ? "open" : "close");
  }
  /** the pointer is over option `index` */
  point(index) {
    if (!this.isOpen || index === this.lit || index < 0 || index >= this.list.length) return;
    this.lit = index;
    this.emit("state");
  }
  /** take option `index` and close */
  choose(index) {
    if (index < 0 || index >= this.list.length) return;
    const changed = index !== this.at;
    this.at = index;
    if (changed) this.emit("change", this.value);
    if (this.isOpen) this.setOpen(false);
    else if (changed) this.emit("state");
  }
  handle(input2, frame) {
    super.handle(input2, frame);
    if (!this.isOpen) {
      if (!tapped(input2, "confirm")) return false;
      this.setOpen(true);
      return true;
    }
    const dir = direction(input2);
    if (dir === "up" || dir === "down") this.point((this.lit + (dir === "down" ? 1 : this.list.length - 1)) % this.list.length);
    else if (tapped(input2, "confirm")) this.choose(this.lit);
    else if (tapped(input2, "cancel") || tapped(input2, "escape")) this.setOpen(false);
    return true;
  }
  activate() {
    this.setOpen(!this.isOpen);
  }
};
var UiTextField = class extends UiControl {
  constructor() {
    super(...arguments);
    __publicField(this, "maxLength", 64);
    __publicField(this, "text", "");
    __publicField(this, "before", "");
    __publicField(this, "typing", false);
  }
  get value() {
    return this.text;
  }
  set value(value) {
    const to = value.slice(0, this.maxLength);
    if (to === this.text) return;
    this.text = to;
    this.emit("state");
    this.emit("change", to);
  }
  get editing() {
    return this.typing;
  }
  get modal() {
    return this.typing;
  }
  release() {
    this.commit();
  }
  edit() {
    if (this.typing || this.disabled) return;
    this.typing = true;
    this.before = this.text;
    this.emit("state");
    this.emit("edit");
  }
  /** what the host's text box holds now */
  type(value) {
    if (this.typing) this.value = value;
  }
  commit() {
    if (!this.end()) return;
    this.emit("commit", this.text);
  }
  cancel() {
    if (!this.end()) return;
    this.value = this.before;
    this.emit("cancel", this.text);
  }
  end() {
    if (!this.typing) return false;
    this.typing = false;
    this.emit("state");
    this.emit("end");
    return true;
  }
  handle(input2, frame) {
    super.handle(input2, frame);
    if (!this.typing) {
      if (!tapped(input2, "confirm")) return false;
      this.edit();
      return true;
    }
    if (tapped(input2, "confirm")) this.commit();
    else if (tapped(input2, "cancel") || tapped(input2, "escape")) this.cancel();
    return true;
  }
  activate() {
    this.edit();
  }
};
var UiCapture = class extends UiControl {
  constructor() {
    super(...arguments);
    __publicField(this, "text", "");
    __publicField(this, "waiting", false);
  }
  get value() {
    return this.text;
  }
  set value(value) {
    if (value === this.text) return;
    this.text = value;
    this.emit("state");
  }
  get listening() {
    return this.waiting;
  }
  get modal() {
    return this.waiting;
  }
  release() {
    this.stop();
  }
  listen() {
    if (this.waiting || this.disabled) return;
    this.waiting = true;
    this.emit("state");
    this.emit("listen");
  }
  resolve(value) {
    if (!this.waiting) return;
    this.waiting = false;
    this.text = value;
    this.emit("state");
    this.emit("change", value);
  }
  stop() {
    if (!this.waiting) return;
    this.waiting = false;
    this.emit("state");
    this.emit("stop");
  }
  handle(input2, frame) {
    super.handle(input2, frame);
    if (this.waiting) return true;
    if (!tapped(input2, "confirm")) return false;
    this.listen();
    return true;
  }
  activate() {
    this.listen();
  }
};
var UiViewer = class extends UiControl {
  constructor() {
    super(...arguments);
    /** layout px one press of up / down moves */
    __publicField(this, "step", 60);
    __publicField(this, "view", () => null);
    __publicField(this, "content", () => null);
    __publicField(this, "at", 0);
  }
  /** how far down the view is, layout px */
  get offset() {
    return this.at;
  }
  get limit() {
    const view = this.view();
    const content = this.content();
    return view && content ? Math.max(0, content.h - view.h) : 0;
  }
  /** 0..1 down the content */
  get ratio() {
    const limit = this.limit;
    return limit ? this.at / limit : 0;
  }
  /** true = it moved */
  scrollBy(dy) {
    const to = Math.min(this.limit, Math.max(0, this.at + dy));
    if (to === this.at) return false;
    this.at = to;
    this.emit("state");
    this.emit("scroll", to);
    return true;
  }
  keeps(dir) {
    return dir === "up" && this.at > 0 || dir === "down" && this.at < this.limit;
  }
  blocks() {
    return false;
  }
  handle(input2, frame) {
    super.handle(input2, frame);
    const dir = direction(input2);
    if (!dir || !this.keeps(dir)) return false;
    this.scrollBy(dir === "down" ? this.step : -this.step);
    return true;
  }
};

// src/core/root.ts
var UiRoot = class {
  constructor() {
    __publicField(this, "scopes", []);
    /** layout px a full push of the scroll stick moves the view per millisecond */
    __publicField(this, "scrollSpeed", 1.08);
    __publicField(this, "cursor", null);
    /** the player has pressed or pointed: until then the cursor is re-seated (reading order) whenever the screen changes */
    __publicField(this, "touched", false);
    __publicField(this, "pointerOn", null);
    __publicField(this, "listeners", /* @__PURE__ */ new Map());
  }
  on(event, listener) {
    let of = this.listeners.get(event);
    if (!of) this.listeners.set(event, of = /* @__PURE__ */ new Set());
    of.add(listener);
    return () => void of.delete(listener);
  }
  emit(event, value) {
    for (const listener of [...this.listeners.get(event) ?? []]) listener(value);
  }
  get top() {
    return this.scopes[this.scopes.length - 1] ?? null;
  }
  get focus() {
    return this.cursor;
  }
  /** false while a menu is on top: the game should not act on this frame's input */
  get wantsGameInput() {
    return this.top?.gameInput ?? true;
  }
  /** is `node` in the scope that takes input now */
  accepts(node) {
    return node.scope === this.top && node.live;
  }
  open(scope) {
    if (this.scopes.includes(scope)) return;
    const under = this.top;
    scope.host = this;
    this.scopes.push(scope);
    under?.emit("state");
    scope.emit("state");
    scope.emit("open");
    this.emit("scopes");
    this.treeChanged();
  }
  close(scope) {
    const at = this.scopes.indexOf(scope);
    if (at < 0) return;
    this.scopes.splice(at, 1);
    this.treeChanged();
    scope.host = null;
    scope.emit("state");
    scope.emit("close");
    this.top?.emit("state");
    this.emit("scopes");
  }
  treeChanged() {
    if (!this.touched && this.top) {
      const clear = (group) => {
        group.cursor = null;
        for (const child of group.children) if ("children" in child) clear(child);
      };
      clear(this.top);
      this.setFocus(this.top.enter(null, null));
      return;
    }
    const at = this.cursor;
    if (at && this.accepts(at) && at.focusable()) return;
    this.setFocus(this.top?.enter(null, null) ?? null);
  }
  /** `reveal` false = the pointer put it there: it is in view already, and a view the reader scrolled stays put */
  setFocus(control, reveal = true) {
    const from = this.cursor;
    if (from === control) return;
    if (control && !(this.accepts(control) && control.focusable())) return;
    if (from?.modal) from.release();
    this.cursor = control;
    from?.setFocused(false);
    if (this.pointerOn !== control) this.pointerOn = null;
    if (control) {
      for (let child = control, group = control.parent; group; child = group, group = group.parent) {
        group.cursor = child;
        if (reveal) group.reveal(control);
      }
      control.setFocused(true);
    }
    this.emit("focus", control);
  }
  /** the control the cursor would move to going `dir` */
  next(dir) {
    const from = this.cursor;
    if (!from) return this.top?.enter(null, null) ?? null;
    const box = from.box();
    for (let child = from, group = from.parent; group; child = group, group = group.parent) {
      const to = group.neighbour(child, dir)?.enter(dir, box);
      if (to) return to;
    }
    return null;
  }
  move(dir) {
    const to = this.next(dir);
    if (!to || to === this.cursor) return false;
    this.setFocus(to);
    return true;
  }
  /** one frame: `input` from the menu channel, `dt` in milliseconds */
  update(input2, dt = 1e3 / 60) {
    this.treeChanged();
    if (input2.ui_tap.length || input2.ui_repeat.length) this.touched = true;
    const at = this.cursor;
    let used = false;
    if (at) {
      used = at.handle(input2, { dt, held: input2.ui_pressing.includes("confirm") || this.pointerOn === at });
      for (let child = at, group = at.parent; group && !used; child = group, group = group.parent) used = group.handle(input2, child);
    } else {
      const top = this.top;
      if (top) used = top.handle(input2, top);
    }
    const dir = used ? null : direction(input2);
    if (dir) used = this.move(dir);
    if (!used && tapped(input2, "escape")) this.emit("escape");
    const push = input2.ui_scroll;
    if (!push || !(push.x || push.y)) return;
    if (this.cursor instanceof UiViewer) this.cursor.scrollBy(push.y * this.scrollSpeed * dt);
    else this.scrollTarget()?.scrollBy(push.x * this.scrollSpeed * dt, push.y * this.scrollSpeed * dt, true);
  }
  /** the innermost view around the cursor whose content does not fit; with no cursor, the first in the top scope */
  scrollTarget() {
    for (let group = this.cursor?.parent ?? null; group; group = group.parent) if (group.scrollable) return group;
    if (this.cursor || !this.top) return null;
    const find = (group) => {
      if (group.scrollable) return group;
      for (const child of group.shown()) {
        const inside = "children" in child ? find(child) : null;
        if (inside) return inside;
      }
      return null;
    };
    return find(this.top);
  }
  /** the pointer is over `control` (null = over none) */
  pointerMove(control) {
    if (control) this.touched = true;
    if (control && !this.cursor?.modal) this.setFocus(control, false);
  }
  /** a press on `control` (null = on nothing of the top scope); false = not taken */
  pointerDown(control) {
    this.touched = true;
    if (!control || !this.accepts(control) || !control.focusable()) {
      if (this.cursor?.modal) this.cursor.release();
      else if (this.top?.closeOnOutside) this.top.close();
      return false;
    }
    this.setFocus(control, false);
    this.pointerOn = control;
    return true;
  }
  /** the press ends over `control`; on the control it began on, that is a click */
  pointerUp(control) {
    const began = this.pointerOn;
    this.pointerOn = null;
    if (began && began === control && this.cursor === began) began.activate();
  }
};

// src/pixi/data.ts
var PLUGIN = "ui";

// src/pixi/htmlView.ts
var HtmlView = class {
  constructor(viewer, host, source, frameHeight, color) {
    __publicField(this, "el");
    __publicField(this, "inner");
    __publicField(this, "offs");
    const doc = host.ownerDocument;
    const el = this.el = doc.createElement("div");
    Object.assign(el.style, { position: "absolute", overflow: "hidden", pointerEvents: "none", userSelect: "none", color, font: "15px/1.5 system-ui, sans-serif" });
    if (source.trim().startsWith("<")) {
      this.inner = doc.createElement("div");
      this.inner.innerHTML = source;
    } else {
      const frame = doc.createElement("iframe");
      frame.src = source;
      frame.tabIndex = -1;
      Object.assign(frame.style, { border: "0", width: "100%", height: `${frameHeight}px`, display: "block" });
      this.inner = frame;
    }
    el.appendChild(this.inner);
    host.appendChild(el);
    viewer.view = () => ({ w: el.clientWidth, h: el.clientHeight });
    viewer.content = () => ({ w: this.inner.scrollWidth, h: this.inner.offsetHeight });
    this.offs = [viewer.on("scroll", (y3) => this.inner.style.transform = `translateY(${-y3}px)`)];
  }
  place(box) {
    const s2 = this.el.style;
    s2.display = box ? "" : "none";
    if (!box) return;
    s2.left = `${box.x}px`;
    s2.top = `${box.y}px`;
    s2.width = `${box.w}px`;
    s2.height = `${box.h}px`;
  }
  destroy() {
    for (const off of this.offs) off();
    this.el.remove();
  }
};

// ../../hocti_projects/domgameonline/packages/gamepad_fonts/dist/gamepad_fonts.mjs
var e = {
  unitsPerEm: 1e3,
  description: "Neutral controller-button slots mapped to a shared Private-Use codepoint. Every font fills the SAME codepoint with its own artwork, so switching system == switching font-family.",
  slots: {
    a: "E000",
    b: "E001",
    x: "E002",
    y: "E003",
    lb: "E004",
    rb: "E005",
    lt: "E006",
    rt: "E007",
    back: "E008",
    start: "E009",
    ls: "E00A",
    rs: "E00B",
    up: "E00C",
    down: "E00D",
    left: "E00E",
    right: "E00F",
    guide: "E010",
    upleft: "E011",
    upright: "E012",
    downleft: "E013",
    downright: "E014",
    touch: "E015",
    share: "E01A",
    l4: "E016",
    r4: "E017",
    l5: "E018",
    r5: "E019"
  }
};
var o = {
  Escape: "\uE100",
  F1: "\uE101",
  F2: "\uE102",
  F3: "\uE103",
  F4: "\uE104",
  F5: "\uE105",
  F6: "\uE106",
  F7: "\uE107",
  F8: "\uE108",
  F9: "\uE109",
  F10: "\uE10A",
  F11: "\uE10B",
  F12: "\uE10C",
  PrintScreen: "\uE10D",
  ScrollLock: "\uE10E",
  Pause: "\uE10F",
  Backquote: "\uE110",
  Digit1: "\uE111",
  Digit2: "\uE112",
  Digit3: "\uE113",
  Digit4: "\uE114",
  Digit5: "\uE115",
  Digit6: "\uE116",
  Digit7: "\uE117",
  Digit8: "\uE118",
  Digit9: "\uE119",
  Digit0: "\uE11A",
  Minus: "\uE11B",
  Equal: "\uE11C",
  Backspace: "\uE11D",
  Tab: "\uE11E",
  KeyQ: "\uE11F",
  KeyW: "\uE120",
  KeyE: "\uE121",
  KeyR: "\uE122",
  KeyT: "\uE123",
  KeyY: "\uE124",
  KeyU: "\uE125",
  KeyI: "\uE126",
  KeyO: "\uE127",
  KeyP: "\uE128",
  BracketLeft: "\uE129",
  BracketRight: "\uE12A",
  Backslash: "\uE12B",
  CapsLock: "\uE12C",
  KeyA: "\uE12D",
  KeyS: "\uE12E",
  KeyD: "\uE12F",
  KeyF: "\uE130",
  KeyG: "\uE131",
  KeyH: "\uE132",
  KeyJ: "\uE133",
  KeyK: "\uE134",
  KeyL: "\uE135",
  Semicolon: "\uE136",
  Quote: "\uE137",
  Enter: "\uE138",
  ShiftLeft: "\uE139",
  KeyZ: "\uE13A",
  KeyX: "\uE13B",
  KeyC: "\uE13C",
  KeyV: "\uE13D",
  KeyB: "\uE13E",
  KeyN: "\uE13F",
  KeyM: "\uE140",
  Comma: "\uE141",
  Period: "\uE142",
  Slash: "\uE143",
  ShiftRight: "\uE144",
  ControlLeft: "\uE145",
  MetaLeft: "\uE146",
  AltLeft: "\uE147",
  Space: "\uE148",
  AltRight: "\uE149",
  MetaRight: "\uE14A",
  ContextMenu: "\uE14B",
  ControlRight: "\uE14C",
  Insert: "\uE14D",
  Delete: "\uE14E",
  Home: "\uE14F",
  End: "\uE150",
  PageUp: "\uE151",
  PageDown: "\uE152",
  ArrowUp: "\uE153",
  ArrowLeft: "\uE154",
  ArrowDown: "\uE155",
  ArrowRight: "\uE156",
  NumLock: "\uE157",
  NumpadDivide: "\uE158",
  NumpadMultiply: "\uE159",
  NumpadSubtract: "\uE15A",
  Numpad7: "\uE15B",
  Numpad8: "\uE15C",
  Numpad9: "\uE15D",
  NumpadAdd: "\uE15E",
  Numpad4: "\uE15F",
  Numpad5: "\uE160",
  Numpad6: "\uE161",
  Numpad1: "\uE162",
  Numpad2: "\uE163",
  Numpad3: "\uE164",
  Numpad0: "\uE165",
  NumpadDecimal: "\uE166",
  NumpadEnter: "\uE167"
};
var l = {
  dpad: "\uE200",
  dpad_up: "\uE201",
  dpad_upright: "\uE202",
  dpad_right: "\uE203",
  dpad_downright: "\uE204",
  dpad_down: "\uE205",
  dpad_downleft: "\uE206",
  dpad_left: "\uE207",
  dpad_upleft: "\uE208",
  dpad_up2: "\uE209",
  dpad_down2: "\uE20A",
  dpad_left2: "\uE20B",
  dpad_right2: "\uE20C",
  lstick: "\uE20D",
  lstick_up: "\uE20E",
  lstick_upright: "\uE20F",
  lstick_right: "\uE210",
  lstick_downright: "\uE211",
  lstick_down: "\uE212",
  lstick_downleft: "\uE213",
  lstick_left: "\uE214",
  lstick_upleft: "\uE215",
  lstick_up2: "\uE216",
  lstick_down2: "\uE217",
  lstick_left2: "\uE218",
  lstick_right2: "\uE219",
  rstick: "\uE21A",
  rstick_up: "\uE21B",
  rstick_upright: "\uE21C",
  rstick_right: "\uE21D",
  rstick_downright: "\uE21E",
  rstick_down: "\uE21F",
  rstick_downleft: "\uE220",
  rstick_left: "\uE221",
  rstick_upleft: "\uE222",
  rstick_up2: "\uE223",
  rstick_down2: "\uE224",
  rstick_left2: "\uE225",
  rstick_right2: "\uE226",
  lstick_press: "\uE227",
  rstick_press: "\uE228",
  dpad_lr: "\uE229",
  dpad_ud: "\uE22A",
  dpad_all: "\uE22B",
  lstick_lr: "\uE22C",
  lstick_ud: "\uE22D",
  lstick_all: "\uE22E",
  rstick_lr: "\uE22F",
  rstick_ud: "\uE230",
  rstick_all: "\uE231"
};
var f = {
  left: "\uE300",
  right: "\uE301",
  middle: "\uE302",
  prev: "\uE303",
  next: "\uE304",
  wheelUp: "\uE305",
  wheelDown: "\uE306",
  wheelLeft: "\uE307",
  wheelRight: "\uE308"
};
var p = Object.keys(o);
var h = Object.keys(l);
var C = Object.keys(f);
var T = Object.keys(e.slots);
var E = Object.fromEntries(Object.entries(e.slots).map(([e6, t]) => [e6, String.fromCodePoint(parseInt(t, 16))]));

// ../../hocti_projects/domgameonline/libs/gamepad_standardizer/dist/gamepadStandardizer.mjs
var le = [
  "dpup",
  "dpdown",
  "dpleft",
  "dpright"
];
var p2 = [
  "a",
  "b",
  "x",
  "y",
  "leftshoulder",
  "rightshoulder",
  "lefttrigger",
  "righttrigger",
  "back",
  "start",
  "leftstick",
  "rightstick",
  "dpup",
  "dpdown",
  "dpleft",
  "dpright",
  "guide"
];
var m2 = {
  9: 0,
  "-7": 1,
  "-3": 2,
  "-5": 3,
  1: 4,
  "-1": 6,
  5: 8,
  7: 9,
  3: 12
};
var ue = /* @__PURE__ */ (function(e6) {
  return e6.up = "up", e6.down = "down", e6.left = "left", e6.right = "right", e6;
})({});
var g2 = [
  0,
  225,
  180,
  135,
  270,
  0,
  90,
  315,
  0,
  45
];
var _ = Math.tan(Math.PI / 8);
function v(e6, t) {
  let { x: n, y: r } = e6, i2 = Math.sqrt(n * n + r * r), a = i2 < t ? 0 : Math.atan2(r, n);
  a < 0 && (a = Math.PI * 2 + a), a = (a + Math.PI / 2) % (Math.PI * 2);
  let o2 = Math.min(Math.max(0, (i2 - t) / (1 - t)), 1), s2 = Math.round(a / Math.PI * 180), c = r < -_, l2 = r > _, u = n < -_, d2 = n > _;
  return {
    up: c,
    down: l2,
    left: u,
    right: d2,
    numpad: x2({
      up: c,
      down: l2,
      left: u,
      right: d2
    }),
    radian: y(a),
    degree: s2,
    distance: y(o2),
    x: Math.abs(n) < t ? 0 : y((Math.abs(n) - t) / (1 - t) * (n > 0 ? 1 : -1)),
    y: Math.abs(r) < t ? 0 : y((Math.abs(r) - t) / (1 - t) * (r > 0 ? 1 : -1)),
    type: "analog"
  };
}
var y = (e6) => Math.round(e6 * 1e6) / 1e6;
function b2(e6) {
  let t = x2(e6);
  return {
    ...e6,
    x: e6.left ? -1 : +!!e6.right,
    y: e6.up ? -1 : +!!e6.down,
    numpad: t,
    distance: t === 5 ? 0 : 1,
    degree: g2[t],
    radian: y(g2[t] / 180 * Math.PI),
    type: "dpad"
  };
}
function x2(e6) {
  return 5 + (e6.up ? 3 : e6.down ? -3 : 0) + (e6.left ? -1 : +!!e6.right);
}
var pe = /^([^a-z0-9]{0,1})([a-z]{1})([\d.]{1,3})([^a-z0-9]{0,1})$/;
function C2(e6) {
  let t = [], n = [], r = [], i2 = [], a = [], o2;
  for (let s2 in e6) {
    if (s2 === "platform") continue;
    let c = e6[s2].match(pe);
    if (!c || c.length < 5) continue;
    let [, l2, u, , d2] = c, f3 = parseInt(c[3]);
    if (u === "b") {
      t[f3] = s2;
      let e7 = p2.indexOf(s2);
      e7 !== -1 && e7 !== f3 && (a[f3] = e7);
    } else if (u === "a") l2 == "" ? n[f3] = s2 : l2 !== "" && (l2 == "+" ? r[f3] = s2 : i2[f3] = s2);
    else if (u === "h") {
      o2 || (o2 = {
        up: 0,
        down: 0,
        left: 0,
        right: 0
      });
      let [e7, t2] = c[3].split(".");
      t2 && s2.substring(0, 2) === "dp" && (o2[s2.substring(2)] = parseInt(t2));
    }
  }
  return {
    standard: false,
    buttonNames: t,
    keyMapping: a,
    hatDpad: o2,
    analogNames: n,
    analogPlusNames: r,
    analogMinusNames: i2
  };
}
function w(e6, t) {
  if (e6.startsWith("#")) return null;
  let n = e6.split(","), r = n[0];
  if (r.length !== 32) return null;
  let i2 = r.substring(10, 12) + r.substring(8, 10), a = r.substring(18, 20) + r.substring(16, 18), o2 = n[1], s2 = {};
  for (let e7 = 2, t2 = n.length - 1; e7 < t2; e7++) {
    let [t3, r2] = n[e7].split(":");
    s2[t3] = r2;
  }
  return t && s2.platform !== t ? null : {
    name: o2,
    guid: r,
    vendor: i2,
    product: a,
    ...C2(s2)
  };
}
function T2(e6, t) {
  let n = [];
  for (let r of e6.split("\n")) {
    let e7 = w(r, t);
    e7 && n.push(e7);
  }
  return n;
}
var me = "https://raw.githubusercontent.com/gabomdq/SDL_GameControllerDB/master/gamecontrollerdb.txt";
var he = "gamepad_standardizer:sdldb:v1";
var E2 = { mode: "fetch" };
var D2;
var O2;
function A2() {
  let e6 = typeof navigator < "u" ? navigator : void 0;
  if (!e6) return "";
  let t = e6.userAgent ?? "", n = e6.userAgentData?.platform ?? e6.platform ?? "";
  return [
    "Macintosh",
    "MacIntel",
    "MacPPC",
    "Mac68K",
    "macOS"
  ].indexOf(n) === -1 ? [
    "iPhone",
    "iPad",
    "iPod"
  ].indexOf(n) === -1 ? [
    "Win32",
    "Win64",
    "Windows",
    "WinCE"
  ].indexOf(n) === -1 ? /Android/.test(t) ? "Android" : /Linux/.test(n) ? "Linux" : "" : "Windows" : "iOS" : "Mac OS X";
}
var j = {
  Windows: () => Promise.resolve().then(() => __toESM(require_windows_L5zkdMzl(), 1)),
  "Mac OS X": () => Promise.resolve().then(() => __toESM(require_macos_CU3Es3BL(), 1)),
  Linux: () => Promise.resolve().then(() => __toESM(require_linux_CCiG65YN(), 1)),
  Android: () => Promise.resolve().then(() => __toESM(require_android_DewRsbg4(), 1)),
  iOS: () => Promise.resolve().then(() => __toESM(require_ios_C7BkBa_O(), 1))
};
async function ge() {
  let e6 = A2();
  if (E2.mode === "custom") return T2(E2.text, e6 || void 0);
  if (E2.mode === "bundled") return (await (j[e6] ?? j.Windows)()).default;
  let t = E2.cacheKey === false ? null : E2.cacheKey ?? he;
  if (t) try {
    let n2 = localStorage.getItem(t);
    if (n2) return T2(n2, e6 || void 0);
  } catch {
  }
  let n = await (await fetch(E2.url ?? me)).text();
  if (t) try {
    localStorage.setItem(t, n);
  } catch {
  }
  return T2(n, e6 || void 0);
}
async function M() {
  return D2 || (O2 || (O2 = ge().then((e6) => D2 = e6)), O2);
}
var N = [{
  vendorName: "Sony",
  vendor: "054c",
  system: "playstation"
}, {
  vendorName: "Nintendo",
  vendor: "057e",
  system: "switch"
}];
function P(e6) {
  N.push(e6);
}
var xe = /* @__PURE__ */ new Set([
  "vendor",
  "product",
  "name",
  "platform",
  "font",
  "defaultSwapAB"
]);
var Se = "db/local_override.txt";
function Ce() {
  return import.meta.url || (typeof document < "u" ? document.currentScript : null)?.src || void 0;
}
function we() {
  let e6 = Ce();
  try {
    return e6 ? new URL(Se, e6).href : "./db/local_override.txt";
  } catch {
    return "./db/local_override.txt";
  }
}
var z = we();
function Te(e6, t) {
  let n = e6.trim();
  if (n === "" || n.startsWith("#")) return null;
  let r = {};
  for (let e7 of n.split(",")) {
    let t2 = e7.indexOf(":");
    if (t2 < 0) continue;
    let n2 = e7.slice(0, t2).trim();
    n2 !== "" && (r[n2] = e7.slice(t2 + 1).trim());
  }
  let i2 = r.vendor, a = r.product;
  if (!i2 || !a || r.platform && r.platform !== t) return null;
  let o2 = {};
  for (let e7 in r) xe.has(e7) || (o2[e7] = r[e7]);
  let s2 = r.font;
  return (s2 === "xbox" || s2 === "playstation" || s2 === "switch") && P({
    vendor: i2,
    product: a,
    productName: r.name,
    system: s2
  }), {
    name: r.name ?? "",
    vendor: i2,
    product: a,
    platform: r.platform,
    defaultSwapAB: r.defaultSwapAB === "true",
    ...C2(o2)
  };
}
function B(e6, t) {
  let n = [];
  for (let r of e6.split("\n")) {
    let e7 = Te(r, t);
    e7 && n.push(e7);
  }
  return n;
}
var V = [{ url: z }];
var H;
var U;
async function Ae(e6, t) {
  if ("text" in e6) return B(e6.text, t);
  try {
    let n = await fetch(e6.url);
    if (!n.ok) throw Error(`HTTP ${n.status}`);
    return B(await n.text(), t);
  } catch (t2) {
    return console.warn(`[gamepad_standardizer] could not load overrides from ${e6.url}:`, t2), [];
  }
}
async function je() {
  let e6 = A2();
  return Promise.all(V.map((t) => Ae(t, e6)));
}
async function G() {
  return H || (U || (U = je().then((e6) => H = e6)), U);
}
async function K(e6, t) {
  if (!e6 || !t) return;
  let n = await G();
  for (let r = n.length - 1; r >= 0; r--) {
    let i2 = n[r].find((n2) => n2.vendor === e6 && n2.product === t);
    if (i2) return i2;
  }
}
var q = A2();
var J = [];
var Y = [];
var Le = "057e";
function X(e6, t) {
  return e6 === Le;
}
function Z(e6) {
  let t = /^(.*?) \(/, n = /Vendor: ([\w]+)/, r = /Product: ([\w]+)/, i2 = e6.match(/^([\w]{1,4})-([\w]{1,4})-(.*?)$/);
  if (i2?.length == 4) return {
    name: i2[3],
    vendor: i2[1].padStart(4, "0"),
    product: i2[2].padStart(4, "0")
  };
  let a = e6.match(t), o2 = e6.match(n), s2 = e6.match(r);
  return {
    name: a ? a[1] : "",
    vendor: o2 ? o2[1] : "",
    product: s2 ? s2[1] : ""
  };
}
async function ze(e6) {
  let t = {
    ...Z(e6.id),
    standard: e6.mapping === "standard",
    buttonNames: p2,
    analogNames: [
      "leftx",
      "lefty",
      "rightx",
      "righty"
    ]
  }, n = {
    id: e6.id,
    buttons: e6.buttons.length,
    axes: e6.axes.length,
    index: e6.index,
    mapping: e6.mapping
  };
  if (e6.mapping !== "standard") {
    if (t.vendor !== "" && t.product !== "") {
      let e7 = await K(t.vendor, t.product);
      if (e7) return {
        ...e7,
        originInfo: n
      };
      let r3 = J.length ? [...await M(), ...J] : await M();
      for (let e8 of Y) if (e8.vendor === t.vendor && e8.product === t.product) return {
        ...e8,
        originInfo: n
      };
      for (let e8 of r3) if (e8.vendor === t.vendor && e8.product === t.product) {
        if (q != "Windows") {
          let t2 = [
            "leftx",
            "lefty",
            "rightx",
            "righty"
          ], r4 = [], i3 = [], a = [...p2], o2 = [
            0,
            1,
            2,
            3,
            4,
            5,
            6,
            7,
            8,
            9,
            10,
            11,
            12,
            13,
            14,
            15,
            16
          ];
          return {
            ...e8,
            buttonNames: a,
            keyMapping: o2,
            analogNames: t2,
            analogPlusNames: r4,
            analogMinusNames: i3,
            originInfo: n
          };
        }
        return {
          ...e8,
          originInfo: n
        };
      }
    }
    let r2 = [], i2 = [];
    for (let t2 = 0; t2 < e6.buttons.length; t2++) r2[t2] = "button" + (1 + t2);
    for (let t2 = 0; t2 < e6.axes.length; t2++) i2[t2] = "axes" + (1 + t2);
    return {
      ...t,
      analogNames: i2,
      buttonNames: r2,
      defaultSwapAB: X(t.vendor, t.product),
      originInfo: n
    };
  }
  let r = {
    ...t,
    originInfo: n
  };
  if (r.buttonNames.length < e6.buttons.length) for (let t2 = r.buttonNames.length; t2 < e6.buttons.length; t2++) r.buttonNames[t2] = "button" + t2;
  return r;
}
var Q = /^([+|-])?(left|right)(x|y|trigger)$/;
function $(e6, t, n, r) {
  return {
    leftAnalog: n ? v(n, e6) : null,
    rightAnalog: r ? v(r, e6) : null,
    dpad: t ? b2(t) : null
  };
}
function Be(e6) {
  if (e6.originInfo.mapping == "standard") return {
    dpad: e6.originInfo.buttons >= 15,
    leftAnalog: e6.originInfo.axes >= 2,
    rightAnalog: e6.originInfo.axes >= 4
  };
  let t = /* @__PURE__ */ new Set();
  e6.hatDpad && t.add("dpad");
  for (let n = 0; n < e6.originInfo.buttons; n++) if (e6.buttonNames[n]) {
    if (e6.buttonNames[n].substring(0, 2) === "dp") t.add("dpad");
    else {
      let r = e6.buttonNames[n].match(Q);
      if (r) {
        let [, e7, n2, i2] = r;
        t.add(n2);
      }
    }
  }
  for (let n = 0; n < e6.originInfo.axes; n++) {
    let r = "";
    if (e6.analogNames[n] != null) r = e6.analogNames[n];
    else if (e6.analogPlusNames && e6.analogPlusNames[n]) r = e6.analogPlusNames[n];
    else if (e6.analogMinusNames && e6.analogMinusNames[n]) r = e6.analogMinusNames[n];
    else continue;
    if (r.substring(0, 2) === "dp") t.add("dpad");
    else {
      let e7 = r.match(Q);
      if (e7) {
        let [, n2, r2, i2] = e7;
        t.add(r2);
      }
    }
  }
  return {
    dpad: t.has("dpad"),
    leftAnalog: t.has("left"),
    rightAnalog: t.has("right")
  };
}
function Ve(e6, t, n = 0.15) {
  if (e6.mapping == "standard") return $(n, e6.buttons.length >= 16 ? {
    up: e6.buttons[12].pressed,
    down: e6.buttons[13].pressed,
    left: e6.buttons[14].pressed,
    right: e6.buttons[15].pressed
  } : void 0, e6.axes.length >= 2 ? {
    x: e6.axes[0],
    y: e6.axes[1]
  } : void 0, e6.axes.length >= 4 ? {
    x: e6.axes[2],
    y: e6.axes[3]
  } : void 0);
  let r = {
    up: false,
    down: false,
    left: false,
    right: false
  }, i2 = {
    left: {
      x: 0,
      y: 0
    },
    right: {
      x: 0,
      y: 0
    }
  }, a = /* @__PURE__ */ new Set();
  for (let n2 = 0; n2 < e6.buttons.length; n2++) if (t.buttonNames[n2]) {
    if (t.buttonNames[n2].substring(0, 2) === "dp") a.add("dpad"), e6.buttons[n2].pressed && (r[t.buttonNames[n2].substring(2)] = true);
    else {
      let r2 = t.buttonNames[n2].match(Q);
      if (r2) {
        let [, t2, o2, s2] = r2;
        a.add(o2);
        let c = e6.buttons[n2].pressed ? t2 === "-" ? -1 : +(t2 === "+") : t2 === "-" ? -e6.buttons[n2].value : e6.buttons[n2].value, l2 = i2[o2];
        l2[s2] = Math.max(-1, Math.min(1, l2[s2] + c));
      }
    }
  }
  for (let o2 = 0; o2 < e6.axes.length; o2++) {
    let s2 = 0, c = "";
    if (t.analogNames[o2] != null) s2 = 0, c = t.analogNames[o2];
    else if (t.analogPlusNames && t.analogPlusNames[o2] && e6.axes[o2] > 0) s2 = 1, c = t.analogPlusNames[o2];
    else if (t.analogMinusNames && t.analogMinusNames[o2] && e6.axes[o2] < 0) s2 = -1, c = t.analogMinusNames[o2];
    else {
      if (t.hatDpad) {
        a.add("dpad");
        let n2 = Math.round(e6.axes[o2] * 7);
        if (Math.abs(e6.axes[o2] * 7 - n2) < 1e-6 && m2[n2.toString()]) {
          let e7 = m2[n2.toString()];
          for (let n3 in r) r[n3] = (e7 & t.hatDpad[n3]) > 0;
        }
      }
      continue;
    }
    if (c.substring(0, 2) === "dp") a.add("dpad"), Math.abs(e6.axes[o2]) > n && (s2 === 0 || e6.axes[o2] > 0 && s2 === 1 || e6.axes[o2] < 0 && s2 === -1) && (r[c.substring(2)] = true);
    else {
      let t2 = c.match(Q);
      if (t2) {
        let [, n2, r2, s3] = t2;
        a.add(r2), (s3 == "x" || s3 == "y") && (i2[r2][s3] = e6.axes[o2]);
      }
    }
  }
  return $(n, a.has("dpad") ? r : void 0, a.has("left") ? i2.left : void 0, a.has("right") ? i2.right : void 0);
}
function Ue(e6, t, n = false) {
  let r = [];
  for (let i2 = 0; i2 < e6.buttons.length; i2++) if (e6.mapping === "standard") {
    if (!t.buttonNames[i2]) {
      r[i2] = null;
      continue;
    }
    if (n && i2 >= 12 && i2 <= 15) {
      r[i2] = null;
      continue;
    }
    r[i2] = e6.buttons[i2].pressed;
  } else {
    let a = t.keyMapping?.[i2] ?? i2;
    if (!t.buttonNames[i2]) {
      if (t.buttonNames[5] == "rightshoulder" && t.buttonNames[8] == "back" && (i2 == 6 && t.analogNames.indexOf("lefttrigger") >= 0 || i2 == 7 && t.analogNames.indexOf("righttrigger") >= 0)) {
        r[i2] = e6.buttons[i2].pressed;
        continue;
      }
      r[a] = null;
      continue;
    }
    if (n) {
      if (t.buttonNames[i2].substring(0, 2) === "dp") {
        r[a] = null;
        continue;
      }
      if (t.buttonNames[i2].match(Q)) {
        r[a] = null;
        continue;
      }
    }
    r[a] = e6.buttons[i2].pressed;
  }
  return r;
}
function Ge(e6) {
  let t = [];
  for (let n = 0; n < e6.buttonNames.length; n++) if (e6.buttonNames[n]) {
    let r = e6.keyMapping?.[n] ?? n;
    t[r] = e6.buttonNames[n];
  } else e6.buttonNames[5] == "rightshoulder" && e6.buttonNames[8] == "back" && (n == 6 && e6.analogNames.indexOf("lefttrigger") >= 0 && (t[6] = "lefttrigger"), n == 7 && e6.analogNames.indexOf("righttrigger") >= 0 && (t[7] = "righttrigger"));
  return t;
}

// ../../hocti_projects/domgameonline/libs/controlwrap/dist/controlwrap.mjs
var d = Object.create;
var f2 = Object.defineProperty;
var p3 = Object.getOwnPropertyDescriptor;
var m3 = Object.getOwnPropertyNames;
var h2 = Object.getPrototypeOf;
var ee = Object.prototype.hasOwnProperty;
var te = (e6, t) => () => (t || (e6((t = { exports: {} }).exports, t), e6 = null), t.exports);
var ne = (e6, t, n, r) => {
  if (t && typeof t == "object" || typeof t == "function") for (var i2 = m3(t), a = 0, o2 = i2.length, s2; a < o2; a++) s2 = i2[a], !ee.call(e6, s2) && s2 !== n && f2(e6, s2, {
    get: ((e7) => t[e7]).bind(null, s2),
    enumerable: !(r = p3(t, s2)) || r.enumerable
  });
  return e6;
};
var g3 = /* @__PURE__ */ ((e6, t, n) => (n = e6 == null ? {} : d(h2(e6)), ne(t || !e6 || !e6.__esModule || !ee.call(e6, "default") ? f2(n, "default", {
  value: e6,
  enumerable: true
}) : n, e6)))((/* @__PURE__ */ te(((e6, t) => {
  var n = Object.prototype.hasOwnProperty, r = "~";
  function i2() {
  }
  Object.create && (i2.prototype = /* @__PURE__ */ Object.create(null), new i2().__proto__ || (r = false));
  function a(e7, t2, n2) {
    this.fn = e7, this.context = t2, this.once = n2 || false;
  }
  function o2(e7, t2, n2, i3, o3) {
    if (typeof n2 != "function") throw TypeError("The listener must be a function");
    var s3 = new a(n2, i3 || e7, o3), c2 = r ? r + t2 : t2;
    return e7._events[c2] ? e7._events[c2].fn ? e7._events[c2] = [e7._events[c2], s3] : e7._events[c2].push(s3) : (e7._events[c2] = s3, e7._eventsCount++), e7;
  }
  function s2(e7, t2) {
    --e7._eventsCount === 0 ? e7._events = new i2() : delete e7._events[t2];
  }
  function c() {
    this._events = new i2(), this._eventsCount = 0;
  }
  c.prototype.eventNames = function() {
    var e7 = [], t2, i3;
    if (this._eventsCount === 0) return e7;
    for (i3 in t2 = this._events) n.call(t2, i3) && e7.push(r ? i3.slice(1) : i3);
    return Object.getOwnPropertySymbols ? e7.concat(Object.getOwnPropertySymbols(t2)) : e7;
  }, c.prototype.listeners = function(e7) {
    var t2 = r ? r + e7 : e7, n2 = this._events[t2];
    if (!n2) return [];
    if (n2.fn) return [n2.fn];
    for (var i3 = 0, a2 = n2.length, o3 = Array(a2); i3 < a2; i3++) o3[i3] = n2[i3].fn;
    return o3;
  }, c.prototype.listenerCount = function(e7) {
    var t2 = r ? r + e7 : e7, n2 = this._events[t2];
    return n2 ? n2.fn ? 1 : n2.length : 0;
  }, c.prototype.emit = function(e7, t2, n2, i3, a2, o3) {
    var s3 = r ? r + e7 : e7;
    if (!this._events[s3]) return false;
    var c2 = this._events[s3], l2 = arguments.length, u, d2;
    if (c2.fn) {
      switch (c2.once && this.removeListener(e7, c2.fn, void 0, true), l2) {
        case 1:
          return c2.fn.call(c2.context), true;
        case 2:
          return c2.fn.call(c2.context, t2), true;
        case 3:
          return c2.fn.call(c2.context, t2, n2), true;
        case 4:
          return c2.fn.call(c2.context, t2, n2, i3), true;
        case 5:
          return c2.fn.call(c2.context, t2, n2, i3, a2), true;
        case 6:
          return c2.fn.call(c2.context, t2, n2, i3, a2, o3), true;
      }
      for (d2 = 1, u = Array(l2 - 1); d2 < l2; d2++) u[d2 - 1] = arguments[d2];
      c2.fn.apply(c2.context, u);
    } else {
      var f3 = c2.length, p4;
      for (d2 = 0; d2 < f3; d2++) switch (c2[d2].once && this.removeListener(e7, c2[d2].fn, void 0, true), l2) {
        case 1:
          c2[d2].fn.call(c2[d2].context);
          break;
        case 2:
          c2[d2].fn.call(c2[d2].context, t2);
          break;
        case 3:
          c2[d2].fn.call(c2[d2].context, t2, n2);
          break;
        case 4:
          c2[d2].fn.call(c2[d2].context, t2, n2, i3);
          break;
        default:
          if (!u) for (p4 = 1, u = Array(l2 - 1); p4 < l2; p4++) u[p4 - 1] = arguments[p4];
          c2[d2].fn.apply(c2[d2].context, u);
      }
    }
    return true;
  }, c.prototype.on = function(e7, t2, n2) {
    return o2(this, e7, t2, n2, false);
  }, c.prototype.once = function(e7, t2, n2) {
    return o2(this, e7, t2, n2, true);
  }, c.prototype.removeListener = function(e7, t2, n2, i3) {
    var a2 = r ? r + e7 : e7;
    if (!this._events[a2]) return this;
    if (!t2) return s2(this, a2), this;
    var o3 = this._events[a2];
    if (o3.fn) o3.fn === t2 && (!i3 || o3.once) && (!n2 || o3.context === n2) && s2(this, a2);
    else {
      for (var c2 = 0, l2 = [], u = o3.length; c2 < u; c2++) (o3[c2].fn !== t2 || i3 && !o3[c2].once || n2 && o3[c2].context !== n2) && l2.push(o3[c2]);
      l2.length ? this._events[a2] = l2.length === 1 ? l2[0] : l2 : s2(this, a2);
    }
    return this;
  }, c.prototype.removeAllListeners = function(e7) {
    var t2;
    return e7 ? (t2 = r ? r + e7 : e7, this._events[t2] && s2(this, t2)) : (this._events = new i2(), this._eventsCount = 0), this;
  }, c.prototype.off = c.prototype.removeListener, c.prototype.addListener = c.prototype.on, c.prefixed = r, c.EventEmitter = c, t !== void 0 && (t.exports = c);
})))(), 1);
var _2 = {
  ...ue,
  confirm: "confirm",
  escape: "escape"
};
var v2 = /* @__PURE__ */ (function(e6) {
  return e6.cancel = "cancel", e6.info = "info", e6.prevTab = "prevTab", e6.nextTab = "nextTab", e6;
})({});
var y2 = {
  ..._2,
  ...v2
};
var b3 = /* @__PURE__ */ (function(e6) {
  return e6.single = "single", e6.multi = "multi", e6;
})({});
var x3 = /* @__PURE__ */ (function(e6) {
  return e6.system = "system", e6.KEYBOARD = "keyboard", e6.GAMEPAD = "gamepad", e6.VIRTUAL = "virtual", e6;
})({});
var S2 = /* @__PURE__ */ (function(e6) {
  return e6.system = "system", e6.ui = "ui", e6.player = "player", e6.mouse = "mouse", e6;
})({});
function C3(e6) {
  e6.preventDefault != null && e6.preventDefault(), e6.stopPropagation != null && e6.stopPropagation();
}
function w2(e6, t) {
  return Object.values(t).includes(e6);
}
function re(e6, t) {
  for (let [n, r] of Object.entries(e6)) if (r === t) return n;
}
function T3(e6) {
  return JSON.parse(JSON.stringify(e6));
}
function E3(e6) {
  return e6.press && e6.pressFrame >= 60 && (e6.pressFrame - 60) % 10 == 0;
}
function D3(e6) {
  return e6 ? e6.press && e6.just || !e6.press && e6.tap : false;
}
function O3(e6, t) {
  let n = e6.press || t.press, r = e6.double || t.double;
  return {
    press: n,
    just: !(e6.press && !e6.just || t.press && !t.just) && (e6.just || t.just),
    double: r,
    tap: !(e6.press && !e6.just || t.press && !t.just) && (e6.tap || t.tap),
    pressFrame: e6.pressFrame || t.pressFrame
  };
}
var k = 30;
var A3 = class {
  constructor() {
    this.lastPress = false, this.Press = false, this.currFrameHistory = [], this.pressFrame = 0, this.forcedDouble = false, this.mixFrameHistory = [[]], this.currFrameHistory = [false];
  }
  flush() {
    let e6 = false;
    this.currFrameHistory.length >= 3 && (e6 = this.Press ? this.currFrameHistory.toString().indexOf("true,false,true") >= 0 : this.currFrameHistory.toString().indexOf("false,true,false") >= 0);
    let t = false;
    if (this.currFrameHistory.length >= 4 && (t = this.currFrameHistory.toString().indexOf("false,true,false,true") >= 0), !t) {
      this.mixFrameHistory.length > k && this.mixFrameHistory.shift(), this.mixFrameHistory.push(this.currFrameHistory);
      let e7 = [];
      for (let t2 = 0, n2 = Math.min(k, this.mixFrameHistory.length); t2 < n2; t2++) if (this.mixFrameHistory[t2].length > 1) for (let n3 = 0; n3 < this.mixFrameHistory[t2].length; n3++) this.mixFrameHistory[t2][n3] != e7[e7.length - 1] && e7.push(this.mixFrameHistory[t2][n3]);
      t = e7.toString().indexOf("false,true,false,true") >= 0;
    }
    this.forcedDouble && (this.forcedDouble = false, t = true), this.Press ? this.pressFrame < 999 && this.pressFrame++ : this.pressFrame !== 0 && (this.pressFrame = 0);
    let n = {
      press: this.Press,
      just: this.Press != this.lastPress,
      double: t,
      tap: e6,
      pressFrame: this.pressFrame
    };
    return t && (this.mixFrameHistory = []), this.currFrameHistory = [this.Press], this.lastPress = this.Press, n;
  }
  press() {
    this.Press = true, this.currFrameHistory[this.currFrameHistory.length - 1] !== true && this.currFrameHistory.push(true);
  }
  release() {
    this.Press = false, this.currFrameHistory[this.currFrameHistory.length - 1] !== false && this.currFrameHistory.push(false);
  }
  forceDouble() {
    this.forcedDouble = true;
  }
};
var j2 = /* @__PURE__ */ (function(e6) {
  return e6[e6.none = 0] = "none", e6[e6.anyKey = 1] = "anyKey", e6[e6.ControllerIndexFromKeys = 2] = "ControllerIndexFromKeys", e6[e6.raw = 3] = "raw", e6;
})({});
var M2 = class extends g3.default {
  constructor(...e6) {
    super(...e6), this.currentMapping = {}, this.listenMode = 0, this.listenKeys = [];
  }
  listenControllerIndexFromKeys(e6 = []) {
    return this.listenMode = 2, this.listenKeys = e6, this.removeAllListeners("cancelListen"), this.removeAllListeners("listenControllerIndexFromKeys"), new Promise((e7, t) => {
      this.addListener("cancelListen", (e8) => {
        this.listenMode = 0, this.removeAllListeners("cancelListen"), this.removeAllListeners("listenControllerIndexFromKeys"), t(e8);
      }), this.addListener("listenControllerIndexFromKeys", (t2) => {
        this.listenMode = 0, this.removeAllListeners("cancelListen"), this.removeAllListeners("listenControllerIndexFromKeys"), e7(t2);
      });
    });
  }
  cancelListen(e6) {
    this.listenMode = 0, this.emit("cancelListen", e6);
  }
  getAllMapping(e6) {
    return this.currentMapping[e6] ? T3(this.currentMapping[e6]) : this.currentMapping[e6];
  }
  setAllMapping(e6, t) {
    for (let n in t) if (typeof t[n] == "string") {
      if (!this.checkMapping(e6, n, t[n])) throw Error(`mapping error: ${e6} ${n} ${t[n]}`);
    } else for (let r of t[n]) if (!this.checkMapping(e6, n, r)) throw Error(`mapping error: ${e6} ${n} ${r}`);
    this.currentMapping[e6] = T3(t);
  }
  setMapping(e6, t, n) {
    return this.checkMapping(e6, t, n) ? (this.currentMapping[e6][t] = n, true) : false;
  }
  getMappableKeys(e6 = 0) {
    let t = [...this.requirement.button], n = [];
    if (this.requirement.optional && (n = [...n, ...this.requirement.optional]), this.requirement.ui_button) {
      if (this.requirement.ui_pair) for (let e7 = 0; e7 < this.requirement.ui_button.length; e7++) {
        let n2 = this.requirement.ui_button[e7];
        this.requirement.ui_pair[n2] || t.push(n2);
      }
      else t = [...t, ...this.requirement.ui_button];
    }
    if (this.requirement.ui_optional) {
      if (this.requirement.ui_pair) for (let e7 = 0; e7 < this.requirement.ui_optional.length; e7++) {
        let t2 = this.requirement.ui_optional[e7];
        t2 && !this.requirement.ui_pair[t2] && n.push(t2);
      }
      else n = [...n, ...this.requirement.ui_optional];
    }
    return {
      buttons: t,
      optional: n
    };
  }
  vibration(e6, t, n, r) {
  }
};
var N2 = false;
function P2(...e6) {
  N2 && console.log("[controlwrap]", ...e6);
}
var F = 1e3;
var I = 2e3;
var L = {
  up: "ArrowUp",
  down: "ArrowDown",
  left: "ArrowLeft",
  right: "ArrowRight",
  confirm: "Enter",
  cancel: "Backspace",
  nextTab: "Tab"
};
var R = {
  escape: "Escape",
  info: "CapsLock"
};
var z2 = {
  ...L,
  ...R
};
var B2 = { info: ["Backquote"] };
function V2(e6) {
  let t = [];
  for (let n in e6) t.push(e6[n], ...B2[n] ?? []);
  return t;
}
var H2 = /* @__PURE__ */ (function(e6) {
  return e6.xbox = "xbox", e6.sony = "sony", e6.nintendo = "nintendo", e6.unknown = "unknown", e6.keyboard = "keyboard", e6;
})({});
var ue2 = class {
  getName() {
    return this.info?.name ?? "";
  }
  getVendor() {
    return this.info?.vendor ?? "";
  }
  getProduct() {
    return this.info?.product ?? "";
  }
  isStandard() {
    return this.info?.standard ?? false;
  }
  getButtonNames() {
    return this.btn_names;
  }
  getDirectionAvailable() {
    return this.directionAvailable ? this.directionAvailable : {
      dpad: false,
      leftAnalog: false,
      rightAnalog: false
    };
  }
  constructor(e6) {
    this.btn_names = [], this.buttons = {}, this.directionButton = {
      up: new A3(),
      down: new A3(),
      left: new A3(),
      right: new A3()
    }, this.analogThreshold = 0.15, this.swapAB = false, this.layout = H2.xbox, this.unchangeCache = {}, this.heldThroughRelease = /* @__PURE__ */ new Set(), this.wasForceReleased = false, this.lastGamepad = e6, ze(e6).then((e7) => {
      this.info = e7, this.btn_names = Ge(this.info), this.directionAvailable = Be(this.info), this.swapAB = this.info.defaultSwapAB ?? false;
      for (let e8 in this.btn_names) this.btn_names[e8] && le.indexOf(this.btn_names[e8]) < 0 && (this.buttons[this.btn_names[e8]] = new A3());
      this.layout = e7.standard ? H2.xbox : H2.unknown, e7.vendor && (e7.vendor == "054c" ? this.layout = H2.sony : e7.vendor == "057e" && (this.layout = H2.nintendo));
    });
  }
  neutralDirection() {
    let e6 = this.getDirectionAvailable(), t = {
      x: 0,
      y: 0
    };
    return {
      dpad: e6.dpad ? b2({
        up: false,
        down: false,
        left: false,
        right: false
      }) : null,
      leftAnalog: e6.leftAnalog ? v(t, this.analogThreshold) : null,
      rightAnalog: e6.rightAnalog ? v(t, this.analogThreshold) : null
    };
  }
  holdBlock(e6, t, n) {
    return n && t && this.heldThroughRelease.add(e6), this.heldThroughRelease.has(e6) ? (t || this.heldThroughRelease.delete(e6), false) : t;
  }
  flush(e6, t = false, n = false) {
    if (!this.info) return {
      button: {},
      directionButton: {
        up: {
          press: false,
          just: false,
          double: false,
          tap: false,
          pressFrame: 0
        },
        down: {
          press: false,
          just: false,
          double: false,
          tap: false,
          pressFrame: 0
        },
        left: {
          press: false,
          just: false,
          double: false,
          tap: false,
          pressFrame: 0
        },
        right: {
          press: false,
          just: false,
          double: false,
          tap: false,
          pressFrame: 0
        }
      },
      direction: {
        dpad: null,
        leftAnalog: null,
        rightAnalog: null
      }
    };
    let r = {
      direction: n ? this.neutralDirection() : Ve(e6, this.info, this.analogThreshold),
      button: {},
      directionButton: {}
    }, i2 = this.wasForceReleased && !n;
    this.wasForceReleased = n;
    let a = n ? [] : Ue(e6, this.info, true);
    for (let e7 in this.btn_names) if (this.btn_names[e7] && this.buttons[this.btn_names[e7]]) {
      let n2 = this.holdBlock(this.btn_names[e7], a[e7] === true, i2), o2 = this.unchangeCache[e7] ?? 0;
      if (this.unchangeCache[e7] = n2 ? this.unchangeCache[e7] ? this.unchangeCache[e7] + 1 : 1 : 0, t) {
        r.button[this.btn_names[e7]] = {
          press: n2,
          just: n2 && o2 == 0,
          double: false,
          tap: false,
          pressFrame: this.unchangeCache[e7]
        };
        continue;
      }
      n2 ? this.buttons[this.btn_names[e7]].press() : this.buttons[this.btn_names[e7]].release(), r.button[this.btn_names[e7]] = this.buttons[this.btn_names[e7]].flush();
    }
    for (let e7 in this.directionButton) {
      let n2 = e7, a2 = false;
      (r.direction.dpad && r.direction.dpad[n2] || r.direction.leftAnalog && r.direction.leftAnalog[n2]) && (a2 = true), a2 = this.holdBlock(n2, a2, i2);
      let o2 = this.unchangeCache[n2] ?? 0;
      if (this.unchangeCache[n2] = a2 ? this.unchangeCache[n2] ? this.unchangeCache[n2] + 1 : 1 : 0, t) {
        r.directionButton[n2] = {
          press: a2,
          just: a2 && o2 == 0,
          double: false,
          tap: false,
          pressFrame: this.unchangeCache[n2]
        };
        continue;
      }
      a2 ? this.directionButton[n2].press() : this.directionButton[n2].release(), r.directionButton[n2] = this.directionButton[n2].flush();
    }
    return r;
  }
  vibration(e6 = 500, t = 1, n = 0) {
    if (this.lastGamepad.vibrationActuator) return this.lastGamepad.vibrationActuator.playEffect("dual-rumble", {
      duration: e6,
      weakMagnitude: n,
      strongMagnitude: t
    });
    if (this.lastGamepad.hapticActuators) {
      let r;
      P2(this.lastGamepad, this.lastGamepad.hapticActuators);
      for (let i2 of this.lastGamepad.hapticActuators) r = i2.playEffect("dual-rumble", {
        duration: e6,
        weakMagnitude: n,
        strongMagnitude: t
      });
      return r || void 0;
    }
  }
};
var de = 4;
var fe = [
  "F1",
  "F2",
  "F3",
  "F4",
  "F5",
  "F6",
  "F7",
  "F8",
  "F9",
  "F10",
  "F11",
  "F12"
];
var pe2 = [
  "Escape",
  "MetaLeft",
  "MetaRight",
  "PrintScreen",
  "NumLock"
];
var me2 = [
  "Escape",
  "MetaLeft",
  "MetaRight",
  "Tab",
  ...fe
];
var he2 = [...pe2, ...fe];
var ge2 = (e6) => e6.code ? e6.code : e6.location ? `${e6.key}-${e6.location}` : e6.key;
var U2 = class e2 extends M2 {
  constructor(...e6) {
    super(...e6), this.downKey = /* @__PURE__ */ new Set(), this.downKey2 = /* @__PURE__ */ new Set(), this.buttons = {}, this.inited = false, this.preserveNavKeys = true, this.singleUserUI = true, this.kbEventToKey = ge2, this._boundKeyDown = this.onKeyDown.bind(this), this._boundKeyUp = this.onKeyUp.bind(this), this._boundBlur = this.onBlur.bind(this), this.totalKeyboard = 0, this.unchangeCache = {}, this.defaultMapping = {};
  }
  static getInstance() {
    return e2.instance || (e2.instance = new e2()), e2.instance;
  }
  static isSupported() {
    return "onkeydown" in window;
  }
  get allowNonStructedSystemKey() {
    return !this.preserveNavKeys;
  }
  set allowNonStructedSystemKey(e6) {
    this.preserveNavKeys = !e6;
  }
  get downKeyArray() {
    return Array.from(this.downKey2);
  }
  init() {
    this.inited || (this.inited = true, window.addEventListener("keydown", this._boundKeyDown), window.addEventListener("keyup", this._boundKeyUp), window.addEventListener("blur", this._boundBlur), this.totalKeyboard = 1);
  }
  dispose() {
    this.inited && (this.inited = (window.removeEventListener("keydown", this._boundKeyDown), window.removeEventListener("keyup", this._boundKeyUp), window.removeEventListener("blur", this._boundBlur), false));
  }
  onKeyDown(e6) {
    let t = this.kbEventToKey(e6);
    if (t && !e6.repeat) {
      if ((this.customStopEventFn ? this.customStopEventFn(e6) : me2.indexOf(t) >= 0) && C3(e6), this.listenDown(t)) return;
      this.downKey.add(t), this.downKey2.add(t), this.buttons[t] || (this.buttons[t] = new A3()), this.buttons[t].press();
    }
  }
  onKeyUp(e6) {
    let t = this.kbEventToKey(e6);
    t && (this.downKey.delete(t), this.downKey2.delete(t), this.buttons[t] || (this.buttons[t] = new A3()), this.buttons[t].release());
  }
  onBlur(e6) {
    for (let e7 in this.buttons) this.buttons[e7].release();
    this.downKey.clear(), this.downKey2.clear();
  }
  importRequirement(e6) {
    if (e6.ui_button && e6.ui_button.indexOf("escape") >= 0) throw Error("not allow set escape");
    this.requirement = T3(e6);
  }
  count() {
    return this.totalKeyboard;
  }
  getIndexs() {
    let e6 = [];
    for (let t = 0; t < this.totalKeyboard; t++) e6.push(t);
    return e6;
  }
  getName(e6) {
    return this.totalKeyboard === 1 ? "Keyboard" : `Keyboard ${e6 + 1}`;
  }
  getInput(e6, t) {
    let n = {}, i2 = [], a = [], o2 = [], s2 = {
      up: false,
      down: false,
      left: false,
      right: false
    }, c = {}, u = false, d2 = false, f3 = false, p4 = "";
    for (let l2 in this.currentMapping[e6]) {
      let m5 = this.currentMapping[e6][l2], h3 = {
        press: false,
        just: false,
        double: false,
        tap: false,
        pressFrame: 0
      };
      if (typeof m5 == "string") t[m5] && (h3 = t[m5]);
      else for (let e7 = 0; e7 < m5.length; e7++) t[m5[e7]] && (h3 = O3(h3, t[m5[e7]]));
      if (l2 === "double") {
        u = h3.press, d2 = h3.just;
        continue;
      }
      if (w2(l2, ue)) {
        s2[l2] = h3 !== void 0 && (h3.press || h3.tap), c[l2] = h3, (h3.press && h3.just || h3.tap) && (p4 = l2), h3.press && a.push(l2), E3(h3) && o2.push(l2), f3 || (f3 = h3.double);
        continue;
      }
      if (this.requirement.button.indexOf(l2) >= 0 || this.requirement.optional && this.requirement.optional.indexOf(l2) >= 0) {
        n[l2] = h3;
        let e7 = re(this.requirement.ui_pair, l2);
        e7 && ((h3.press && h3.just || h3.tap) && i2.push(e7), h3.press && a.push(e7), E3(h3) && o2.push(e7));
      } else h3 && (this.requirement.ui_button && this.requirement.ui_button.indexOf(l2) >= 0 || this.requirement.ui_optional && this.requirement.ui_optional.indexOf(l2) >= 0) && ((h3.press && h3.just || h3.tap) && i2.push(l2), h3.press && a.push(l2), E3(h3) && o2.push(l2));
    }
    let m4 = b2(s2);
    if (delete m4.radian, delete m4.degree, delete m4.distance, delete m4.type, m4.numpad % 2 == 0 && p4 != "" && i2.push(p4), u) {
      if (m4.numpad !== 5) {
        for (let e7 in c) !c[e7].double && (c[e7].just || d2) && c[e7].press && (c[e7].double = true);
        f3 = true;
      }
      for (let e7 in n) (n[e7].tap || n[e7].just && n[e7].press) && (n[e7].double = true);
    }
    return {
      source: x3.KEYBOARD,
      sourceIndex: e6,
      ui_tap: i2,
      ui_pressing: a,
      ui_repeat: o2,
      mixedDpad: m4,
      doublePressDirection: f3,
      directionButton: c,
      button: n
    };
  }
  getSystemInput(e6) {
    let t = {}, n = this.preserveNavKeys || this.singleUserUI ? z2 : R;
    for (let r2 in n) {
      let i3 = e6[n[r2]];
      for (let t2 of B2[r2] ?? []) {
        let n2 = e6[t2];
        n2 && (i3 = i3 ? O3(i3, n2) : n2);
      }
      t[r2] = i3;
    }
    let r = [], i2 = [], a = [];
    for (let e7 in t) t[e7] && (D3(t[e7]) && r.push(e7), t[e7].press && i2.push(e7), E3(t[e7]) && a.push(e7));
    return {
      source: x3.system,
      ui_tap: r,
      ui_pressing: i2,
      ui_repeat: a
    };
  }
  flushAll() {
    let e6 = {};
    for (let t2 in this.buttons) e6[t2] = this.buttons[t2].flush();
    let t = {};
    t[F] = this.getSystemInput(e6);
    for (let n = 0; n < this.totalKeyboard; n++) t[n] = this.getInput(n, e6);
    return this.downKey.clear(), t;
  }
  flushUI() {
    let e6 = {};
    for (let t2 in this.buttons) {
      let n = this.downKey.has(t2), r = this.unchangeCache[t2] ?? 0;
      this.unchangeCache[t2] = n ? this.unchangeCache[t2] ? this.unchangeCache[t2] + 1 : 1 : 0, e6[t2] = {
        press: n,
        just: n && r == 0,
        double: false,
        tap: false,
        pressFrame: this.unchangeCache[t2]
      };
    }
    let t = {};
    t[F] = this.getSystemInput(e6);
    for (let n = 0; n < this.totalKeyboard; n++) {
      let { source: r, sourceIndex: i2, ui_tap: a, ui_pressing: o2, ui_repeat: s2 } = this.getInput(n, e6);
      t[n] = {
        source: r,
        sourceIndex: i2,
        ui_tap: a,
        ui_pressing: o2,
        ui_repeat: s2
      };
    }
    return t;
  }
  listenControllerIndexFromKeys(e6 = []) {
    let t = [...e6];
    for (let n in this.requirement.ui_pair) e6.indexOf(n) >= 0 && t.push(this.requirement.ui_pair[n]);
    return super.listenControllerIndexFromKeys(t);
  }
  listenDown(e6) {
    if (e6 === "Escape") {
      if (this.emit("escape"), this.listenMode !== j2.none) return this.cancelListen("escape"), true;
    } else if (this.listenMode === j2.ControllerIndexFromKeys) {
      for (let t = 0; t < this.totalKeyboard; t++) for (let n in this.currentMapping[t]) if (this.currentMapping[t][n] === e6 && (this.listenKeys.length === 0 || this.listenKeys.indexOf(n) >= 0)) return this.listenMode = j2.none, this.emit("listenControllerIndexFromKeys", t), true;
    } else if (this.listenMode === j2.anyKey && he2.indexOf(e6) === -1) return this.listenMode = j2.none, this.emit("listenKeyFromControllerIndex", e6), true;
    return false;
  }
  listenKeyFromControllerIndex() {
    return this.listenMode = j2.anyKey, this.removeAllListeners("cancelListen"), this.removeAllListeners("listenKeyFromControllerIndex"), new Promise((e6, t) => {
      this.addListener("cancelListen", (e7) => {
        this.listenMode = j2.none, this.removeAllListeners("cancelListen"), this.removeAllListeners("listenKeyFromControllerIndex"), t(e7);
      }), this.addListener("listenKeyFromControllerIndex", (t2) => {
        this.listenMode = j2.none, this.removeAllListeners("cancelListen"), this.removeAllListeners("listenKeyFromControllerIndex"), e6(t2);
      });
    });
  }
  resetDefault(e6) {
    return this.defaultMapping[e6] && (this.currentMapping[e6] = T3(this.defaultMapping[e6])), this.defaultMapping[e6];
  }
  setDefaultMapping(e6) {
    this.setDefaultKeyboardMapping(0, e6);
  }
  setDefaultKeyboardMapping(e6, t) {
    this.defaultMapping[e6] = T3(t), this.currentMapping[e6] || this.setAllMapping(e6, t);
  }
  checkMapping(e6, t, n) {
    if (pe2.indexOf(n) !== -1 || t === "escape") return false;
    let r = this.preserveNavKeys ? z2 : R;
    return !(V2(r).includes(n) && (r[t] !== n || e6 != 0));
  }
  checkNotRepeat(e6, t, n) {
    for (let r = 0; r < this.totalKeyboard; r++) for (let i2 in this.currentMapping[r]) if (this.currentMapping[r][i2] === n && (e6 != r || t != i2)) return false;
    return true;
  }
  getMappableKeys(e6 = 0) {
    let t = super.getMappableKeys(e6);
    return t.buttons = [
      "up",
      "down",
      "left",
      "right",
      ...t.buttons
    ], t;
  }
  renewSystemButtonLayout(e6) {
    return {
      name: this.getName(e6),
      layout: H2.keyboard,
      mapping: {
        ...this.getAllMapping(e6),
        ...this.getPairMapping(e6),
        escape: "escape"
      }
    };
  }
  getPairMapping(e6) {
    let t = {};
    for (let n in this.requirement.ui_pair) {
      let r = this.requirement.ui_pair[n];
      t[n] = this.currentMapping[e6][r];
    }
    return t;
  }
  setPlayerCountFromKeyboard(e6) {
    if (!this.inited) throw Error("not inited");
    if (!this.requirement || !this.requirement) throw Error("requirement not set");
    if (e6 < 1) throw Error("totalKeyboard must >=1");
    if (e6 > de) throw Error(`totalKeyboard must <=${de}`);
    let t = this.totalKeyboard;
    if (this.totalKeyboard = e6, t > e6) for (let n = e6; n < t; n++) this.emit("remove", n);
    else for (let n = t; n < e6; n++) this.emit("add", n);
    for (let t2 = 0; t2 < e6; t2++) this.currentMapping[t2] || (this.currentMapping[t2] = {}, Object.keys(ue).forEach((e7, n) => {
      this.currentMapping[t2][e7] = "";
    }), this.requirement.button.forEach((e7, n) => {
      this.currentMapping[t2][e7] = "";
    }), this.requirement.optional && this.requirement.optional.forEach((e7, n) => {
      this.currentMapping[t2][e7] = "";
    }), this.requirement.ui_button && this.requirement.ui_button.forEach((e7, n) => {
      this.currentMapping[t2][e7] = "";
    }), this.requirement.ui_optional && this.requirement.ui_optional.forEach((e7, n) => {
      this.currentMapping[t2][e7] = "";
    }), this.resetDefault(t2));
  }
};
function W(e6, t = false) {
  return e6 == "a" ? t ? "cancel" : "confirm" : e6 == "b" ? t ? "confirm" : "cancel" : e6 == "start" ? "escape" : e6 == "back" ? "info" : e6 == "leftshoulder" ? "prevTab" : e6 == "rightshoulder" ? "nextTab" : "";
}
function G2(e6, t = false) {
  return e6 == "confirm" ? t ? "b" : "a" : e6 == "cancel" ? t ? "a" : "b" : e6 == "escape" ? "start" : e6 == "info" ? "back" : e6 == "prevTab" ? "leftshoulder" : e6 == "nextTab" ? "rightshoulder" : "";
}
function _e() {
  return typeof document > "u" || !(typeof document.hasFocus == "function" && !document.hasFocus() || document.visibilityState === "hidden");
}
var ve = ["start", ...le];
function ye(e6) {
  if (!(!e6 || e6.x === 0 && e6.y === 0)) return {
    x: e6.x,
    y: e6.y
  };
}
var K2 = class e3 extends M2 {
  constructor(...e6) {
    super(...e6), this.inited = false, this.gamePads = [], this.ignoreWhenWindowInactive = true, this._boundAddGP = this.addGP.bind(this), this._boundRemoveGP = this.removeGP.bind(this), this._boundSystemEscape = this.systemEscape.bind(this), this.listenRawType = {
      axes: false,
      button: false
    }, this.listeningIndex = 0, this.defaultStandardMapping = {};
  }
  static getInstance() {
    return e3.instance || (e3.instance = new e3()), e3.instance;
  }
  static isSupported() {
    return "getGamepads" in navigator || "onconnectedgamepad" in window;
  }
  get suppressed() {
    return this.ignoreWhenWindowInactive && !_e();
  }
  count() {
    let e6 = 0, t = navigator.getGamepads();
    for (let n = 0, r = t.length; n < r; n++) t[n] && t[n]?.connected && e6++;
    return e6;
  }
  getIndexs() {
    let e6 = [], t = navigator.getGamepads();
    for (let n = 0, r = t.length; n < r; n++) t[n] && t[n]?.connected && e6.push(n);
    return e6;
  }
  init() {
    this.inited || (this.inited = true, window.addEventListener("gamepadconnected", this._boundAddGP), window.addEventListener("gamepaddisconnected", this._boundRemoveGP), U2.getInstance().addListener("escape", this._boundSystemEscape));
  }
  dispose() {
    this.inited && (this.inited = (window.removeEventListener("gamepadconnected", this._boundAddGP), window.removeEventListener("gamepaddisconnected", this._boundRemoveGP), U2.getInstance().removeListener("escape", this._boundSystemEscape), false));
  }
  getGamepadExtra(e6) {
    if (this.gamePads[e6]) return this.gamePads[e6];
  }
  getName(e6) {
    if (this.gamePads[e6]) {
      let t = this.gamePads[e6].getName();
      for (let n = 0; n < this.gamePads.length; n++) if (n !== e6 && this.gamePads[n] && this.gamePads[n].getName() === t) return t + " " + (e6 + 1);
      return t;
    }
    return "";
  }
  addGP(e6) {
    this.gamePads[e6.gamepad.index] = new ue2(e6.gamepad), this.resetDefault(e6.gamepad.index), performance.now() > 5e3 && this.gamePads[e6.gamepad.index].vibration(100, 1, 1), this.emit("add");
  }
  removeGP(e6) {
    this.gamePads[e6.gamepad.index] = void 0, this.listenMode != j2.none && this.listeningIndex == e6.gamepad.index && this.cancelListen("unplug"), this.emit("remove");
  }
  flushAll() {
    return this.flushInner(false);
  }
  flushUI() {
    return this.flushInner(true);
  }
  flushInner(e6 = false) {
    let t = {}, n = navigator.getGamepads(), r = this.suppressed;
    for (let i2 = 0, a = n.length; i2 < a; i2++) {
      let a2 = n[i2];
      if (this.gamePads[i2] === void 0 || !a2) continue;
      let o2 = this.gamePads[i2].flush(a2, e6, r);
      if (r) {
        t[i2] = this.processInput(i2, o2, e6);
        continue;
      }
      this.listenMode === j2.raw && this.listeningIndex === i2 ? this.processRaw(n[i2]) : this.listenMode !== j2.none && this.listenDown(i2, o2), t[i2] = this.processInput(i2, o2, e6);
    }
    return t;
  }
  renewSystemButtonLayout(e6) {
    let t = { ...this.currentMapping[e6] };
    for (let n in y2) w2(n, ue) || (t[n] = G2(n, this.gamePads[e6].swapAB));
    return {
      name: this.gamePads[e6].getName(),
      layout: this.gamePads[e6].layout,
      mapping: t
    };
  }
  processInput(e6, t, n = false) {
    let r = false, i2 = false, a = {}, o2 = [], s2 = [], c = [];
    for (let n2 in t.button) {
      let r2 = W(n2, this.gamePads[e6].swapAB);
      r2 != "" && (D3(t.button[n2]) && o2.push(r2), t.button[n2].press && s2.push(r2), E3(t.button[n2]) && c.push(r2));
    }
    for (let e7 in t.directionButton) D3(t.directionButton[e7]) && o2.push(e7), t.directionButton[e7].press && s2.push(e7), E3(t.directionButton[e7]) && c.push(e7), r || (r = t.directionButton[e7].double);
    let u = ye(t.direction?.rightAnalog);
    if (n) return {
      source: x3.GAMEPAD,
      sourceIndex: e6,
      ui_tap: o2,
      ui_pressing: s2,
      ui_repeat: c,
      ui_scroll: u
    };
    let d2 = b2({
      up: t.directionButton.up.press,
      down: t.directionButton.down.press,
      left: t.directionButton.left.press,
      right: t.directionButton.right.press
    });
    delete d2.type, delete d2.radian, delete d2.degree, delete d2.distance;
    for (let n2 in this.currentMapping[e6]) {
      let o3 = typeof this.currentMapping[e6][n2] == "string" ? [this.currentMapping[e6][n2]] : this.currentMapping[e6][n2];
      for (let e7 of o3) if (t.button[e7]) {
        if (n2 === "double") {
          t.button[e7].press && d2.numpad != 5 && (r = true, i2 = t.button[e7].just);
          continue;
        }
        a[n2] = a[n2] ? O3(a[n2], t.button[e7]) : t.button[e7];
      }
    }
    if (r) for (let e7 in t.directionButton) (t.directionButton[e7].just && t.directionButton[e7].press || i2 && t.directionButton[e7].press) && (t.directionButton[e7].double = true);
    let f3 = {
      source: x3.GAMEPAD,
      sourceIndex: e6,
      ui_tap: o2,
      ui_pressing: s2,
      ui_repeat: c,
      ui_scroll: u,
      mixedDpad: d2,
      doublePressDirection: r,
      directionButton: t.directionButton,
      button: a
    };
    return this.requirement.direction.dpad && (f3.dpad = t.direction.dpad), this.requirement.direction.analog >= 1 && (f3.analog = t.direction.leftAnalog), this.requirement.direction.analog >= 2 && (f3.analog_right = t.direction.rightAnalog), f3;
  }
  saveAllRelaseGPState(e6) {
    this.listenRawGamepad = {
      axes: [...this.gamePads[e6].lastGamepad.axes],
      buttons: [...this.gamePads[e6].lastGamepad.buttons]
    };
  }
  listenRaw(e6 = 0, t = true, n = false) {
    return !this.gamePads[e6] || !this.gamePads[e6].lastGamepad.connected ? Promise.reject(`no gamepad at ${e6}`) : !t && !n ? Promise.reject("all false") : !t && n && this.gamePads[e6].lastGamepad.axes.length === 0 ? Promise.reject("not axes") : t && this.gamePads[e6].lastGamepad.buttons.length < 2 ? Promise.reject("at least 2 buttons") : (this.listenRawType = {
      axes: n,
      button: t
    }, this.listenMode = j2.raw, this.listeningIndex = e6, this.removeAllListeners("cancelListen"), this.removeAllListeners("listenRaw"), new Promise((e7, t2) => {
      this.addListener("cancelListen", (e8) => {
        this.listenMode = j2.none, this.removeAllListeners("cancelListen"), this.removeAllListeners("listenRaw"), t2(e8);
      }), this.addListener("listenRaw", (t3) => {
        this.listenMode = j2.none, this.removeAllListeners("cancelListen"), this.removeAllListeners("listenRaw"), e7(t3);
      });
    }));
  }
  processRaw(e6) {
    this.listenRawType.axes && e6.axes.forEach((e7, t) => {
      let n = this.listenRawGamepad.axes[t], r = Math.round(e7 * 7), i2 = Math.round(n * 7);
      if ((i2 == 9 || i2 == 0 && r != 0) && Math.abs(e7 * 7 - r) < 1e-6 && Math.abs(n * 7 - i2) < 1e-6) {
        if (r != 9 && r != i2) {
          this.emit("listenRaw", {
            index: this.listeningIndex,
            type: "hat",
            axes_index: t,
            HNum: r
          });
          return;
        }
        return;
      }
      if (Math.abs(Math.abs(n) - Math.abs(e7)) > 0.75) {
        let r2 = e7 > n ? "+" : "-";
        this.emit("listenRaw", {
          index: this.listeningIndex,
          type: "axes",
          axes_index: t,
          Operation: r2
        });
        return;
      }
    }), this.listenRawType.button && e6.buttons.forEach((e7, t) => {
      if (e7.pressed) {
        this.emit("listenRaw", {
          index: this.listeningIndex,
          type: "button",
          button_index: t
        });
        return;
      }
    });
  }
  listenDown(e6, t) {
    if (this.listenMode === j2.anyKey && e6 === this.listeningIndex) {
      if (D3(t.button.start)) {
        this.cancelListen("start");
        return;
      }
      if (this.listenMode === j2.anyKey) {
        for (let e7 in t.button) if (!(ve.indexOf(e7) >= 0) && D3(t.button[e7])) {
          this.listenMode = j2.none, this.emit("listenKeyFromControllerIndex", e7);
          return;
        }
      }
      return;
    }
    if (this.listenMode === j2.ControllerIndexFromKeys) {
      for (let n in t.button) {
        if (this.listenKeys.length === 0) {
          this.listenMode = j2.none, this.emit("listenControllerIndexFromKeys", e6);
          return;
        }
        for (let r in this.currentMapping[e6]) if (this.listenKeys.indexOf(r) >= 0 && this.currentMapping[e6][r] === n && D3(t.button[n])) {
          this.listenMode = j2.none, this.emit("listenControllerIndexFromKeys", e6);
          return;
        }
        for (let n2 in y2) {
          let r = G2(n2, this.gamePads[e6].swapAB);
          if (this.listenKeys.indexOf(n2) >= 0 && (D3(t.button[r]) || D3(t.directionButton[n2]))) {
            this.listenMode = j2.none, this.emit("listenControllerIndexFromKeys", e6);
            return;
          }
        }
        for (let n2 in t.button) if (this.listenKeys.indexOf(n2) >= 0 && D3(t.button[n2])) {
          this.listenMode = j2.none, this.emit("listenControllerIndexFromKeys", e6);
          return;
        }
      }
      return;
    }
  }
  listenKeyFromControllerIndex(e6) {
    return this.listenMode = j2.anyKey, this.listeningIndex = e6, this.removeAllListeners("cancelListen"), this.removeAllListeners("listenKeyFromControllerIndex"), new Promise((e7, t) => {
      this.addListener("cancelListen", (e8) => {
        this.listenMode = j2.none, this.removeAllListeners("cancelListen"), this.removeAllListeners("listenKeyFromControllerIndex"), t(e8);
      }), this.addListener("listenKeyFromControllerIndex", (t2) => {
        this.listenMode = j2.none, this.removeAllListeners("cancelListen"), this.removeAllListeners("listenKeyFromControllerIndex"), e7(t2);
      });
    });
  }
  systemEscape() {
    this.listenMode !== j2.none && this.cancelListen("escape");
  }
  importRequirement(e6) {
    if (this.requirement = T3(e6), this.requirement.ui_button) for (let e7 in this.requirement.ui_button) this.requirement.ui_button[e7] in y2 && delete this.requirement.ui_button[e7];
    if (this.requirement.ui_optional) for (let e7 in this.requirement.ui_optional) this.requirement.ui_optional[e7] in y2 && delete this.requirement.ui_optional[e7];
    this.requirement.ui_pair && (this.requirement.ui_pair = {});
  }
  resetDefault(e6) {
    return this.defaultStandardMapping && (this.currentMapping[e6] = T3(this.defaultStandardMapping)), this.defaultStandardMapping;
  }
  setDefaultMapping(e6) {
    this.defaultStandardMapping = T3(e6);
  }
  checkMapping(e6, t, n) {
    return !(ve.indexOf(t) >= 0);
  }
  checkNotRepeat(e6, t, n) {
    for (let r in this.currentMapping[e6]) if (this.currentMapping[e6][r] === n && t != r) return false;
    return true;
  }
  vibration(e6, t = 300, n = 1, r = 1) {
    this.gamePads[e6] && this.gamePads[e6].vibration(t, n, r);
  }
};
var q2 = [
  "a",
  "b",
  "x",
  "y",
  "leftshoulder",
  "rightshoulder",
  "lefttrigger",
  "righttrigger",
  "back",
  "start"
];
var be = [
  "start",
  "up",
  "down",
  "left",
  "right"
];
var J2 = class e4 extends M2 {
  constructor(...e6) {
    super(...e6), this.analogThreshold = 0.15, this.pads = [], this.listeningIndex = 0, this.defaultMapping = {};
  }
  static getInstance() {
    return e4.instance || (e4.instance = new e4()), e4.instance;
  }
  static isSupported() {
    return true;
  }
  init() {
  }
  connect(e6 = 0) {
    if (this.pads[e6]) return;
    let t = {};
    for (let e7 of q2) t[e7] = new A3();
    this.pads[e6] = {
      buttons: t,
      directionButtons: {
        up: new A3(),
        down: new A3(),
        left: new A3(),
        right: new A3()
      },
      dpadState: {
        up: false,
        down: false,
        left: false,
        right: false
      },
      analogXY: {
        x: 0,
        y: 0
      },
      commands: [],
      vectors: {}
    }, this.resetDefault(e6), this.emit("add", e6);
  }
  disconnect(e6 = 0) {
    this.pads[e6] && (this.pads[e6] = void 0, this.emit("remove", e6));
  }
  count() {
    let e6 = 0;
    for (let t of this.pads) t && e6++;
    return e6;
  }
  getIndexs() {
    let e6 = [];
    for (let t = 0; t < this.pads.length; t++) this.pads[t] && e6.push(t);
    return e6;
  }
  getName(e6) {
    return e6 === 0 ? "Virtual Pad" : `Virtual Pad ${e6 + 1}`;
  }
  setButton(e6, t, n = 0) {
    let r = this.pads[n];
    r && (t ? r.buttons[e6].press() : r.buttons[e6].release());
  }
  setDirection(e6, t, n = 0) {
    let r = this.pads[n];
    r && (r.analogXY = {
      x: e6,
      y: t
    });
  }
  setDpad(e6, t, n = 0) {
    let r = this.pads[n];
    r && (r.dpadState[e6] = t);
  }
  doubleDpad(e6, t = 0) {
    let n = this.pads[t];
    n && n.directionButtons[e6].forceDouble();
  }
  doubleButton(e6, t = 0) {
    let n = this.pads[t];
    n && n.buttons[e6].forceDouble();
  }
  pushCommand(e6, t = 0) {
    let n = this.pads[t];
    n && n.commands.push(e6);
  }
  setVectorCommand(e6, t, n, r = 0) {
    let i2 = this.pads[r];
    if (!i2) return;
    let a = i2.vectors[e6] ?? {
      x: 0,
      y: 0
    };
    a.x += t, a.y += n, i2.vectors[e6] = a;
  }
  drainCommands(e6) {
    let t = e6.commands;
    e6.commands = [];
    for (let n in e6.vectors) {
      let r = e6.vectors[n], i2 = Math.round(r.x), a = Math.round(r.y);
      (i2 !== 0 || a !== 0) && (t.push(`${n}:${i2},${a}`), r.x -= i2, r.y -= a);
    }
    return t;
  }
  releaseAll(e6 = 0) {
    let t = this.pads[e6];
    if (t) {
      for (let e7 of q2) t.buttons[e7].release();
      t.dpadState = {
        up: false,
        down: false,
        left: false,
        right: false
      }, t.analogXY = {
        x: 0,
        y: 0
      }, t.commands = [], t.vectors = {};
    }
  }
  flushAll() {
    return this.flushInner(false);
  }
  flushUI() {
    return this.flushInner(true);
  }
  flushInner(e6) {
    let t = {};
    for (let n = 0; n < this.pads.length; n++) this.pads[n] && (t[n] = this.processInput(n, e6));
    return t;
  }
  processInput(e6, t) {
    let n = this.pads[e6], r = {};
    for (let e7 of q2) r[e7] = n.buttons[e7].flush();
    let a = v(n.analogXY, this.analogThreshold), o2 = {};
    for (let e7 of [
      "up",
      "down",
      "left",
      "right"
    ]) n.dpadState[e7] || a[e7] ? n.directionButtons[e7].press() : n.directionButtons[e7].release(), o2[e7] = n.directionButtons[e7].flush();
    let s2 = [], c = [], u = [];
    for (let e7 of q2) {
      let t2 = W(e7, false);
      t2 !== "" && (D3(r[e7]) && s2.push(t2), r[e7].press && c.push(t2), E3(r[e7]) && u.push(t2));
    }
    for (let e7 in o2) {
      let t2 = o2[e7];
      D3(t2) && s2.push(e7), t2.press && c.push(e7), E3(t2) && u.push(e7);
    }
    this.listenMode !== j2.none && this.listenDown(e6, r, o2);
    let d2 = this.drainCommands(n);
    if (t) return {
      source: x3.VIRTUAL,
      sourceIndex: e6,
      ui_tap: s2,
      ui_pressing: c,
      ui_repeat: u
    };
    let f3 = b2({
      up: o2.up.press,
      down: o2.down.press,
      left: o2.left.press,
      right: o2.right.press
    });
    delete f3.type, delete f3.radian, delete f3.degree, delete f3.distance;
    let p4 = {};
    for (let t2 in this.currentMapping[e6]) {
      let n2 = typeof this.currentMapping[e6][t2] == "string" ? [this.currentMapping[e6][t2]] : this.currentMapping[e6][t2];
      for (let e7 of n2) r[e7] && t2 !== "double" && (p4[t2] = p4[t2] ? O3(p4[t2], r[e7]) : r[e7]);
    }
    let m4 = {
      source: x3.VIRTUAL,
      sourceIndex: e6,
      ui_tap: s2,
      ui_pressing: c,
      ui_repeat: u,
      mixedDpad: f3,
      directionButton: o2,
      button: p4
    };
    return this.requirement?.direction.dpad && (m4.dpad = b2(n.dpadState)), this.requirement && this.requirement.direction.analog >= 1 && (m4.analog = a), d2.length > 0 && (m4.command = d2), m4;
  }
  listenDown(e6, t, n) {
    if (this.listenMode === j2.anyKey && e6 === this.listeningIndex) {
      for (let e7 of q2) if (!(be.indexOf(e7) >= 0) && D3(t[e7])) {
        this.listenMode = j2.none, this.emit("listenKeyFromControllerIndex", e7);
        return;
      }
    } else if (this.listenMode === j2.ControllerIndexFromKeys) {
      for (let n2 of q2) if (D3(t[n2]) && (this.listenKeys.length === 0 || this.listenKeys.indexOf(n2) >= 0)) {
        this.listenMode = j2.none, this.emit("listenControllerIndexFromKeys", e6);
        return;
      }
    }
  }
  listenKeyFromControllerIndex(e6) {
    return this.listenMode = j2.anyKey, this.listeningIndex = e6, this.removeAllListeners("cancelListen"), this.removeAllListeners("listenKeyFromControllerIndex"), new Promise((e7, t) => {
      this.addListener("cancelListen", (e8) => {
        this.listenMode = j2.none, this.removeAllListeners("cancelListen"), this.removeAllListeners("listenKeyFromControllerIndex"), t(e8);
      }), this.addListener("listenKeyFromControllerIndex", (t2) => {
        this.listenMode = j2.none, this.removeAllListeners("cancelListen"), this.removeAllListeners("listenKeyFromControllerIndex"), e7(t2);
      });
    });
  }
  importRequirement(e6) {
    this.requirement = T3(e6);
  }
  setDefaultMapping(e6) {
    this.defaultMapping = T3(e6);
  }
  resetDefault(e6) {
    return this.currentMapping[e6] = T3(this.defaultMapping), this.defaultMapping;
  }
  checkMapping(e6, t, n) {
    return be.indexOf(t) >= 0 ? false : q2.indexOf(n) >= 0;
  }
  checkNotRepeat(e6, t, n) {
    for (let r in this.currentMapping[e6]) if (this.currentMapping[e6][r] === n && t !== r) return false;
    return true;
  }
  renewSystemButtonLayout(e6) {
    let t = { ...this.currentMapping[e6] };
    for (let e7 of [
      "confirm",
      "cancel",
      "escape",
      "info",
      "prevTab",
      "nextTab"
    ]) {
      let n = G2(e7, false);
      n && (t[e7] = n);
    }
    return {
      name: this.getName(e6),
      layout: H2.unknown,
      mapping: t
    };
  }
};
function xe2(e6, t = false) {
  if (e6.ui_tap.length > 0) return true;
  if (t) return false;
  for (let t2 in e6.button) if (e6.button[t2].just) return true;
  for (let t2 in e6.directionButton) if (e6.directionButton[t2].just) return true;
  return false;
}
var Y2 = [
  "left",
  "right",
  "middle",
  "prev",
  "next"
];
var X2 = class e5 extends g3.default {
  constructor(...e6) {
    super(...e6), this.lastxy = {
      x: 0,
      y: 0
    }, this.latestxy = {
      x: 0,
      y: 0
    }, this.delta = 0, this.lastPress = [
      false,
      false,
      false,
      false,
      false
    ], this.buttons = {}, this.inited = false, this._boundMEvent = this.mEvent.bind(this), this._boundOnBlur = this.onBlur.bind(this), this._boundWEvent = this.wEvent.bind(this), this._boundRightClick = this.onRightClick.bind(this), this.listenXY = false, this.blockRightClick = false, this.blockPrevNext = false, this.blockMiddle = false;
  }
  static getInstance() {
    return e5.instance || (e5.instance = new e5()), e5.instance;
  }
  static isSupported() {
    return "onkeydown" in window;
  }
  init() {
    if (!this.inited) {
      this.inited = true, window.addEventListener("mousemove", this._boundMEvent), window.addEventListener("mousedown", this._boundMEvent), window.addEventListener("mouseup", this._boundMEvent), window.addEventListener("blur", this._boundOnBlur), window.addEventListener("wheel", this._boundWEvent), document.oncontextmenu = this._boundRightClick;
      for (let e6 = 0; e6 < 5; e6++) this.buttons[Y2[e6]] = new A3();
    }
  }
  dispose() {
    this.inited && (this.inited = (window.removeEventListener("mousemove", this._boundMEvent), window.removeEventListener("mousedown", this._boundMEvent), window.removeEventListener("mouseup", this._boundMEvent), window.removeEventListener("blur", this._boundOnBlur), window.removeEventListener("wheel", this._boundWEvent), document.oncontextmenu === this._boundRightClick && (document.oncontextmenu = null), false));
  }
  wEvent(e6) {
    e6.deltaY != 0 && (this.delta = e6.deltaY > 0 ? 1 : -1);
  }
  mEvent(e6) {
    if (e6.type === "mousemove") {
      this.latestxy.x = e6.clientX, this.latestxy.y = e6.clientY;
      return;
    }
    if (e6.type === "mousedown" || e6.type === "mouseup") {
      let t = [
        false,
        false,
        false,
        false,
        false
      ], n = e6.buttons.toString(2);
      for (let e7 = 0; e7 < n.length; e7++) n[e7] === "1" && (t[n.length - e7 - 1] = true);
      for (let e7 = 0; e7 < 5; e7++) t[e7] != this.lastPress[e7] && (this.lastPress[e7] = t[e7], t[e7] ? this.buttons[Y2[e7]].press() : this.buttons[Y2[e7]].release());
      this.customStopEventFn ? this.customStopEventFn(e6) && C3(e6) : (this.blockPrevNext && (e6.button == 3 || e6.button == 4) && C3(e6), this.blockMiddle && e6.button == 1 && C3(e6));
    }
  }
  onRightClick(e6) {
    this.customStopEventFn ? this.customStopEventFn(e6) && C3(e6) : this.blockRightClick && C3(e6);
  }
  onBlur(e6) {
    for (let e7 = 0; e7 < 5; e7++) this.lastPress[e7] && (this.lastPress[e7] = false, this.buttons[Y2[e7]].release());
  }
  flush() {
    let e6 = {
      delta: this.delta,
      buttons: {}
    };
    this.listenXY && (e6.xy = {
      x: this.latestxy.x,
      y: this.latestxy.y
    }, e6.xyDelta = {
      x: this.lastxy.x - this.latestxy.x,
      y: this.lastxy.y - this.latestxy.y
    });
    for (let t in this.buttons) e6.buttons[t] = this.buttons[t].flush();
    return this.lastxy.x = this.latestxy.x, this.lastxy.y = this.latestxy.y, this.delta = 0, e6;
  }
  hideCursor() {
    document.body.style.cursor = "none";
  }
  showCursor() {
    document.body.style.removeProperty("cursor");
  }
  getCursorDisplay() {
    return document.body.style.cursor !== "none";
  }
};
function Se2(e6, t) {
  return e6 ? t && t.x * t.x + t.y * t.y > e6.x * e6.x + e6.y * e6.y ? t : e6 : t;
}
var _a;
var Ce2 = (_a = class extends g3.default {
  constructor(...e6) {
    super(...e6), this.listening = {
      [x3.GAMEPAD]: false,
      [x3.KEYBOARD]: false,
      [x3.VIRTUAL]: false
    }, this.listenToMouse = false, this._uiInputMode = b3.single, this.mainControllerIndex = -1, this.allowMainPlayerUseAllController = false, this._lastInputIndex = -1, this.defaultButtonLayout = {
      name: "system",
      layout: H2.keyboard,
      mapping: z2
    }, this.lastButtonLayout = this.defaultButtonLayout, this._lastUpdateTime = -1;
  }
  static getInstance() {
    return _a.instance || (_a.instance = new _a()), _a.instance;
  }
  static isSupported() {
    return {
      [x3.KEYBOARD]: U2.isSupported(),
      [x3.GAMEPAD]: K2.isSupported(),
      [x3.VIRTUAL]: J2.isSupported()
    };
  }
  init(t = {
    keyboard: true,
    gamepad: true
  }) {
    let n = _a.isSupported();
    for (let r of Object.values(x3)) n[r] && t[r] && _a.masterRecord[r] && (_a.masterRecord[r].init(), this.listening[r] = true);
  }
  dispose() {
    _a.masterRecord[x3.GAMEPAD].dispose(), _a.masterRecord[x3.KEYBOARD].dispose(), this.listenToMouse && X2.getInstance().dispose();
    for (let e6 of Object.values(x3)) this.listening[e6] = false;
    this.listenToMouse = false, this.removeAllListeners(), _a.instance = void 0;
  }
  wrappedInit({ requirement: t, defaultGamePadmapping: n, defaultKeyboardmappings: r, mouse: i2 = false, virtual: a = false, preserveNavKeys: o2 = true, ignoreGamepadWhenWindowInactive: s2 = true }) {
    this.init({
      keyboard: true,
      gamepad: true,
      virtual: a
    }), this.setPreserveNavKeys(o2), this.ignoreGamepadWhenWindowInactive = s2, this.importRequirement(t), this.setDefaultGamepadMapping(n);
    for (let e6 = 0; e6 < r.length; e6++) this.setDefaultKeyboardMapping(e6, r[e6]);
    if (this.setPlayerCountFromKeyboard(r.length), a) {
      let t2 = _a.masterRecord[x3.VIRTUAL];
      t2.setDefaultMapping(n), t2.connect(0);
    }
    i2 && (this.listenToMouse = true, X2.getInstance().init());
  }
  importRequirement(t) {
    for (let n of Object.values(x3)) _a.masterRecord[n] && _a.masterRecord[n].importRequirement(t);
    this.requirement = t;
  }
  setDefaultGamepadMapping(t) {
    _a.masterRecord[x3.GAMEPAD].setDefaultMapping(t);
  }
  setDefaultKeyboardMapping(t = 0, n) {
    _a.masterRecord[x3.KEYBOARD].setDefaultKeyboardMapping(t, n);
  }
  setPlayerCountFromKeyboard(t = 1) {
    _a.masterRecord[x3.KEYBOARD].setPlayerCountFromKeyboard(t);
  }
  setPreserveNavKeys(t) {
    _a.masterRecord[x3.KEYBOARD].preserveNavKeys = t;
  }
  get preserveNavKeys() {
    return _a.masterRecord[x3.KEYBOARD].preserveNavKeys;
  }
  get ignoreGamepadWhenWindowInactive() {
    return _a.masterRecord[x3.GAMEPAD].ignoreWhenWindowInactive;
  }
  set ignoreGamepadWhenWindowInactive(t) {
    _a.masterRecord[x3.GAMEPAD].ignoreWhenWindowInactive = t;
  }
  get uiInputMode() {
    return this._uiInputMode;
  }
  set uiInputMode(t) {
    this._uiInputMode = t, _a.masterRecord[x3.KEYBOARD].singleUserUI = t === b3.single;
  }
  everyDeviceDrivesUI() {
    return this._uiInputMode === b3.single || this.allowMainPlayerUseAllController;
  }
  getPlayerCountFromKeyboard() {
    return _a.masterRecord[x3.KEYBOARD].count();
  }
  get lastInputIndex() {
    return this._lastInputIndex;
  }
  get lastLayout() {
    return this.lastButtonLayout;
  }
  update(e6 = false) {
    let t = performance.now();
    t - this._lastUpdateTime < 1 && P2("update() called twice in the same frame \u2014 input between calls is lost"), this._lastUpdateTime = t;
    let n = this.flushInner(e6), r = {
      [S2.system]: n[F],
      [S2.ui]: n[I],
      [S2.player]: {}
    };
    for (let e7 in n) Number(e7) != 2e3 && Number(e7) != 1e3 && (r[S2.player][e7] = n[e7]);
    return this.listenToMouse && (r[S2.mouse] = X2.getInstance().flush()), r;
  }
  flushUI() {
    return this.flushInner(true);
  }
  flushAll() {
    return this.flushInner(false);
  }
  flushInner(t = false) {
    let n = {}, r = this._lastInputIndex, i2 = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Set(), o2 = /* @__PURE__ */ new Set(), s2;
    for (let c2 of Object.values(x3)) if (_a.masterRecord[c2] && this.listening[c2]) {
      let l2 = t ? _a.masterRecord[c2].flushUI() : _a.masterRecord[c2].flushAll();
      for (let e6 in l2) {
        let t2 = this.makeIndex(c2, Number(e6));
        n[t2] = l2[e6], (l2[e6].source === x3.system || this.mainControllerIndex === t2 || this.everyDeviceDrivesUI()) && (xe2(l2[e6]) && (l2[e6].ui_tap.toString() !== "escape" || l2[e6].source !== x3.system || r === t2 || this.lastButtonLayout.layout !== H2.keyboard) && (r = t2), l2[e6].ui_tap.forEach((e7) => i2.add(e7)), l2[e6].ui_repeat.forEach((e7) => a.add(e7)), l2[e6].ui_pressing.forEach((e7) => o2.add(e7)), s2 = Se2(s2, l2[e6].ui_scroll));
      }
    }
    this._lastInputIndex != r && (this._lastInputIndex = r, this.lastButtonLayout = this.renewSystemButtonLayout(r), this.emit("changeLastInputIndex", {
      index: r,
      buttonLayout: this.lastButtonLayout
    }));
    let c = {
      ui_tap: [...i2],
      ui_pressing: [...o2],
      ui_repeat: [...a],
      ui_scroll: s2
    };
    return n[I] = { ...c }, n[F] = {
      source: x3.system,
      ...c
    }, n;
  }
  renewSystemButtonLayout(t) {
    if (t === 1e3) return this.defaultButtonLayout;
    let [n, r] = this.parseIndex(t);
    return n == x3.GAMEPAD ? _a.masterRecord[x3.GAMEPAD].renewSystemButtonLayout(r) : n == x3.KEYBOARD ? _a.masterRecord[x3.KEYBOARD].renewSystemButtonLayout(r) : n == x3.VIRTUAL ? _a.masterRecord[x3.VIRTUAL].renewSystemButtonLayout(r) : this.defaultButtonLayout;
  }
  getGamepadExtra(t) {
    let [n, r] = this.parseIndex(t);
    if (n == x3.GAMEPAD) return _a.masterRecord[x3.GAMEPAD].getGamepadExtra(r);
  }
  getDeviceInfo(e6) {
    let [t] = this.parseIndex(e6);
    if (t === x3.KEYBOARD) return {
      device: "keyboard",
      xinput: false
    };
    if (t === x3.VIRTUAL) return {
      device: "virtual",
      xinput: true
    };
    if (t === x3.GAMEPAD) {
      let t2 = this.getGamepadExtra(e6);
      if (t2) {
        let n = t2.getVendor(), r = t2.getProduct();
        return n && r ? {
          device: `${n}:${r}`,
          xinput: t2.isStandard()
        } : {
          device: this.getName(e6) || "gamepad",
          xinput: t2.isStandard()
        };
      }
    }
    return {
      device: this.getName(e6) || "gamepad",
      xinput: false
    };
  }
  count() {
    let t = 0;
    for (let n of Object.values(x3)) this.listening[n] && (t += _a.masterRecord[n].count());
    return t;
  }
  getIndexs() {
    let t = [];
    for (let n of Object.values(x3)) this.listening[n] && _a.masterRecord[n].getIndexs().forEach((e6) => {
      t.push(this.makeIndex(n, e6));
    });
    return t;
  }
  parseIndex(e6 = 0) {
    return e6 < 100 ? [x3.KEYBOARD, e6] : e6 < 200 ? [x3.GAMEPAD, e6 - 100] : [x3.VIRTUAL, e6 - 200];
  }
  makeIndex(e6, t = 0) {
    return e6 == x3.KEYBOARD ? t : e6 == x3.VIRTUAL ? 200 + t : 100 + t;
  }
  listenControllerIndexFromKeys(t = []) {
    return new Promise((n, r) => {
      for (let i2 of Object.values(x3)) this.listening[i2] && _a.masterRecord[i2] && _a.masterRecord[i2].listenControllerIndexFromKeys(t).then((e6) => {
        let t2 = this.makeIndex(i2, e6);
        P2("listenControllerIndexFromKeys race result", t2, i2, e6), n(t2), this.cancelListen("race success");
      }).catch((e6) => {
        e6 === "escape" && r(e6), this.cancelListen();
      });
    });
  }
  listenKeyFromControllerIndex(t) {
    let [n, r] = this.parseIndex(t);
    return _a.masterRecord[n].listenKeyFromControllerIndex(r);
  }
  cancelListen(t) {
    for (let n of Object.values(x3)) this.listening[n] && _a.masterRecord[n] && _a.masterRecord[n].cancelListen(t);
  }
  getAllMapping(t) {
    let [n, r] = this.parseIndex(t);
    return _a.masterRecord[n].getAllMapping(r);
  }
  checkMapping(t, n, r) {
    let [i2, a] = this.parseIndex(t);
    return _a.masterRecord[i2].checkMapping(a, n, r);
  }
  setMapping(t, n, r) {
    let [i2, a] = this.parseIndex(t);
    return _a.masterRecord[i2].setMapping(a, n, r);
  }
  setAllMapping(t, n) {
    let [r, i2] = this.parseIndex(t);
    _a.masterRecord[r].setAllMapping(i2, n);
  }
  resetDefault(t) {
    let [n, r] = this.parseIndex(t);
    return _a.masterRecord[n].resetDefault(r);
  }
  getMappableKeys(t = 0) {
    let [n, r] = this.parseIndex(t);
    return _a.masterRecord[n].getMappableKeys(r);
  }
  checkNotRepeat(t, n, r) {
    let [i2, a] = this.parseIndex(t);
    return _a.masterRecord[i2].checkNotRepeat(a, n, r);
  }
  getName(t) {
    let [n, r] = this.parseIndex(t);
    return _a.masterRecord[n].getName(r);
  }
  vibration(t, n = 300, r = 1, i2 = 1) {
    let [a, o2] = this.parseIndex(t);
    a == x3.GAMEPAD && _a.masterRecord[x3.GAMEPAD].vibration(o2, n, r, i2);
  }
}, _a.masterRecord = {
  [x3.KEYBOARD]: U2.getInstance(),
  [x3.GAMEPAD]: K2.getInstance(),
  [x3.VIRTUAL]: J2.getInstance()
}, _a);
var we2 = class extends g3.default {
  constructor(e6 = 4, t = 1) {
    super(), this.minPlayer = 1, this.maxPlayer = 1, this.slots = [], this._readyToStart = false, this.setMinMax(e6, t);
  }
  setMinMax(e6 = 4, t = 1) {
    this.maxPlayer = Math.max(1, e6), this.minPlayer = Math.min(this.maxPlayer, Math.max(1, t));
  }
  join(e6) {
    let t = this.getSlot(e6);
    if (t !== -1) return t;
    for (let t2 = 0; t2 < this.maxPlayer; t2++) if (!this.slots[t2]) return this.slots[t2] = {
      controllerIndex: e6,
      ready: false
    }, this.emit("join", t2, e6), this.recomputeReadyToStart(), t2;
    return -1;
  }
  leave(e6) {
    let t = this.getSlot(e6);
    return t !== -1 && this.leaveSlot(t);
  }
  leaveSlot(e6) {
    return this.slots[e6] ? (this.slots[e6] = void 0, this.emit("leave", e6), this.recomputeReadyToStart(), true) : false;
  }
  setReady(e6, t = true) {
    let n = this.getSlot(e6);
    if (n === -1) return;
    let r = this.slots[n];
    r.ready !== t && (r.ready = t, this.emit("ready", n, t), this.recomputeReadyToStart());
  }
  getSlot(e6) {
    for (let t = 0; t < this.slots.length; t++) if (this.slots[t] && this.slots[t].controllerIndex === e6) return t;
    return -1;
  }
  getSlots() {
    let e6 = [];
    for (let t = 0; t < this.maxPlayer; t++) e6[t] = this.slots[t];
    return e6;
  }
  joinedCount() {
    let e6 = 0;
    for (let t = 0; t < this.maxPlayer; t++) this.slots[t] && e6++;
    return e6;
  }
  readyCount() {
    let e6 = 0;
    for (let t = 0; t < this.maxPlayer; t++) this.slots[t]?.ready && e6++;
    return e6;
  }
  get readyToStart() {
    return this._readyToStart;
  }
  reset() {
    this.slots = [], this.setReadyToStart(false);
  }
  recomputeReadyToStart() {
    let e6 = this.joinedCount(), t = e6 >= this.minPlayer && this.readyCount() === e6;
    this.setReadyToStart(t);
  }
  setReadyToStart(e6) {
    this._readyToStart !== e6 && (this._readyToStart = e6, this.emit("readyToStart", e6));
  }
  setBlock(e6) {
    return this.join(e6);
  }
  removeBlock(e6) {
    this.leaveSlot(e6);
  }
  setBlockReady(e6, t = true) {
    let n = this.slots[e6];
    n && this.setReady(n.controllerIndex, t);
  }
  dispose() {
    this.reset();
  }
};

// src/pixi/input.ts
import { Ticker } from "pixi.js";
var WASD = { up: "KeyW", down: "KeyS", left: "KeyA", right: "KeyD" };
var GameInput = class {
  constructor() {
    /** set by the UI: a menu is on top */
    __publicField(this, "menuOpen", false);
    __publicField(this, "ready", false);
    __publicField(this, "at", -1);
    __publicField(this, "group", null);
  }
  get controlwrap() {
    if (!this.ready) this.setup({});
    return Ce2.getInstance();
  }
  setup(setup) {
    const cw = Ce2.getInstance();
    const ui_pair = {};
    if (setup.menu?.confirm) ui_pair.confirm = setup.menu.confirm;
    if (setup.menu?.cancel) ui_pair.cancel = setup.menu.cancel;
    const keyboards = setup.keyboards?.length ? setup.keyboards : [WASD];
    if (this.ready) cw.dispose();
    this.ready = true;
    Ce2.getInstance().wrappedInit({
      requirement: { direction: { dpad: false, analog: setup.analog ?? 0 }, button: setup.buttons ?? [], ui_pair },
      defaultGamePadmapping: setup.gamepad ?? {},
      defaultKeyboardmappings: keyboards
    });
    this.group = null;
  }
  /** everything pressed this screen refresh */
  get frame() {
    const tick = Ticker.shared.lastTime;
    if (!this.group || tick !== this.at) {
      this.at = tick;
      this.group = this.controlwrap.update(this.menuOpen);
    }
    return this.group;
  }
  /** the menu channel: every device, as up / down / left / right / confirm / cancel … */
  get ui() {
    return this.frame.ui;
  }
  /** one player's input this frame by controller id — keyboard players 0–3, pads 100–103; undefined = not there, or a menu is open */
  player(id) {
    return this.frame.player[id];
  }
  get players() {
    return this.frame.player;
  }
};
var input = new GameInput();

// src/pixi/rows.ts
import { Container } from "pixi.js";
var itemKey = (item, index) => typeof item === "string" ? item : String(item.id ?? index);
var itemLabel = (item) => typeof item === "string" ? item : String(item.label ?? item.id ?? "");
var made = /* @__PURE__ */ new WeakMap();
function itemOf(clip) {
  return made.get(clip);
}
var Rows = class {
  constructor(template, place) {
    this.template = template;
    this.place = place;
    __publicField(this, "box", new Container());
    __publicField(this, "rows", /* @__PURE__ */ new Map());
    /** the template's size in its layer, measured while it was still shown */
    __publicField(this, "size");
    this.box.label = "ui-rows";
    const b4 = template.getLocalBounds();
    this.size = { w: b4.width * Math.abs(template.scale.x), h: b4.height * Math.abs(template.scale.y) };
    template.visible = false;
  }
  /** in entry order */
  clips() {
    return [...this.rows.values()];
  }
  /** shows `items`; → the rows no entry has any more (the caller unbinds, then `drop`s them) */
  set(items) {
    const before = this.rows;
    const now = /* @__PURE__ */ new Map();
    const t = this.template;
    const w3 = this.size.w + this.place.gap;
    const h3 = this.size.h + this.place.gap;
    t.updateLocalTransform();
    const cols = this.place.layout === "grid" ? Math.max(1, this.place.columns) : this.place.layout === "row" ? Infinity : 1;
    items.forEach((item, i2) => {
      let key = itemKey(item, i2);
      while (now.has(key)) key += "'";
      let row = before.get(key);
      if (!row) {
        row = t.asset.create(t.symbolName);
        row.label = `${t.label}:${key}`;
        this.box.addChild(row);
      }
      now.set(key, row);
      made.set(row, item);
      row.setFromMatrix(t.localTransform);
      row.x += i2 % cols * w3;
      row.y += Math.floor(i2 / cols) * h3;
      if (typeof item === "string") row.inputs.set("label", item);
      else for (const [name, value] of Object.entries(item)) if (name !== "id") row.inputs.set(name, value);
    });
    const gone = [...before].filter(([key, row]) => now.get(key) !== row).map(([, row]) => row);
    this.rows = now;
    return gone;
  }
  drop(row) {
    made.delete(row);
    row.destroy({ children: true });
  }
  /** keep `box` (a child of `parent`) where the template's layer is drawn */
  follow(parent) {
    if (this.box.parent !== parent) parent.addChild(this.box);
    else if (parent.children[parent.children.length - 1] !== this.box) parent.addChild(this.box);
    const layer = this.template.parent;
    if (!layer) return;
    this.box.setFromMatrix(parent.worldTransform.clone().invert().append(layer.worldTransform));
  }
  destroy() {
    for (const row of this.rows.values()) this.drop(row);
    this.rows.clear();
    this.box.destroy();
  }
};

// src/pixi/textBox.ts
var TextBox = class {
  constructor(field, host, color) {
    this.field = field;
    __publicField(this, "el");
    __publicField(this, "offs");
    const el = this.el = host.ownerDocument.createElement("input");
    el.type = "text";
    el.tabIndex = -1;
    el.autocomplete = "off";
    el.spellcheck = false;
    Object.assign(el.style, { position: "absolute", margin: "0", padding: "0 0.4em", border: "0", outline: "0", background: "transparent", boxSizing: "border-box", font: "600 16px system-ui, sans-serif", color, caretColor: color });
    host.appendChild(el);
    const stop = (e6) => {
      if (!field.editing) return;
      e6.stopPropagation();
      if (e6.key === "Enter") field.commit();
      else if (e6.key === "Escape") field.cancel();
      else return;
      e6.preventDefault();
    };
    const win = host.ownerDocument.defaultView;
    win.addEventListener("keydown", stop, true);
    const typed = () => field.type(el.value);
    const blur = () => field.commit();
    el.addEventListener("input", typed);
    el.addEventListener("blur", blur);
    this.offs = [
      () => win.removeEventListener("keydown", stop, true),
      field.on("edit", () => {
        el.focus();
        el.select();
      }),
      field.on("end", () => el.blur()),
      field.on("state", () => this.show())
    ];
    this.show();
  }
  show() {
    const { el, field } = this;
    if (el.value !== field.value) el.value = field.value;
    el.maxLength = field.maxLength;
    el.readOnly = !field.editing;
    el.style.pointerEvents = field.editing ? "auto" : "none";
  }
  /** where the field is drawn now, in the host element's CSS px */
  place(box) {
    const s2 = this.el.style;
    s2.display = box ? "" : "none";
    if (!box) return;
    s2.left = `${box.x}px`;
    s2.top = `${box.y}px`;
    s2.width = `${box.w}px`;
    s2.height = `${box.h}px`;
    s2.fontSize = `${box.h * 0.55}px`;
  }
  destroy() {
    for (const off of this.offs) off();
    this.el.remove();
  }
};

// src/pixi/Ui.ts
var given = /* @__PURE__ */ new WeakMap();
var calls = 0;
function setItems(clip, items) {
  given.set(clip, { items: [...items], at: ++calls });
}
var EVERYWHERE = new Rectangle(-1e6, -1e6, 2e6, 2e6);
var truthy = (text) => /^(1|true|on|yes)$/i.test(text.trim());
var list = (text) => text.split(",").map((part) => part.trim()).filter(Boolean);
function boxOf(clip) {
  const b4 = clip.getBounds();
  return b4.width > 0 || b4.height > 0 ? { x: b4.x, y: b4.y, w: b4.width, h: b4.height } : null;
}
function cssScale(canvas) {
  const ratio = globalThis.devicePixelRatio || 1;
  return Math.abs(canvas.width - canvas.clientWidth * ratio) < 2 ? 1 : canvas.clientWidth / canvas.width;
}
function shown(clip, upTo) {
  for (let at = clip; at && at !== upTo; at = at.parent) if (!at.visible) return false;
  return true;
}
var Ui = class extends Behaviour {
  constructor() {
    super(...arguments);
    __publicField(this, "root", new UiRoot());
    /** the main timeline itself: controls placed straight on it */
    __publicField(this, "stage", new UiScope());
    __publicField(this, "bound", /* @__PURE__ */ new Map());
    __publicField(this, "catcher", new Container2());
    /** what a menu on top has switched off for the pointer, and the event mode each had */
    __publicField(this, "muted", /* @__PURE__ */ new Map());
    /** drawn over everything (an open drop-down's list): never switched off by a menu */
    __publicField(this, "floating", /* @__PURE__ */ new Set());
    __publicField(this, "held", null);
    __publicField(this, "canvas", null);
    /** the canvas the wheel is listened on */
    __publicField(this, "wheelOn", null);
    /** Tab turns pages here: the browser must not walk its own focus off the page with it (a page without focus gets no keys) */
    __publicField(this, "keepFocus", (e6) => {
      if (e6.key === "Tab") e6.preventDefault();
    });
    __publicField(this, "drag", (e6) => {
      const held = this.held;
      if (!held || !(held.node instanceof UiSlider)) return;
      const track = held.clip.find("track") ?? held.clip;
      const box = track.getLocalBounds();
      if (box.width > 0) held.node.ratio = (track.toLocal(e6.global).x - box.x) / box.width;
    });
    /**
     * The wheel over a scroll view or an HTML view moves it (the innermost
     * one under the pointer, in the scope on top). Read from the canvas
     * itself: pixi's own wheel event does not reach the clips' listeners.
     */
    __publicField(this, "onWheel", (e6) => {
      const canvas = this.canvasNow();
      if (!canvas) return;
      const r = canvas.getBoundingClientRect();
      const k2 = cssScale(canvas);
      const x4 = (e6.clientX - r.left) / k2;
      const y3 = (e6.clientY - r.top) / k2;
      let best = null;
      for (const b4 of this.bound.values()) {
        const node = b4.node;
        if (!b4.shown || !(node instanceof UiViewer || node instanceof UiGroup && node.scroll) || !this.root.accepts(node)) continue;
        const box = node.box();
        if (!box || x4 < box.x || y3 < box.y || x4 > box.x + box.w || y3 > box.y + box.h) continue;
        if (!best || box.w * box.h < best.area) best = { area: box.w * box.h, node };
      }
      if (best?.node instanceof UiViewer) best.node.scrollBy(e6.deltaY);
      else best?.node.scrollBy(e6.deltaX, e6.deltaY, true);
    });
  }
  onCreate() {
    this.stage.layout = "free";
    this.stage.gameInput = true;
    this.root.open(this.stage);
    this.catcher.label = "ui-catcher";
    this.catcher.eventMode = "static";
    this.catcher.hitArea = EVERYWHERE;
    this.catcher.on("globalpointermove", this.drag);
    this.catcher.on("pointerdown", () => void this.root.pointerDown(null));
    this.root.on("escape", () => void this.clip.emitEvent("escape"));
    globalThis.addEventListener?.("keydown", this.keepFocus);
    this.clip.ui = this;
    this.clip.emitEvent("uiReady", this);
  }
  onDestroy() {
    for (const [clip, b4] of [...this.bound]) this.unbind(clip, b4);
    this.mute(null);
    this.catcher.destroy();
    globalThis.removeEventListener?.("keydown", this.keepFocus);
    this.wheelOn?.removeEventListener("wheel", this.onWheel);
  }
  onUpdate(dt) {
    const stage = this.topOf(this.clip);
    if (this.catcher.parent !== stage) stage.addChildAt(this.catcher, 0);
    const canvas = this.canvasNow();
    if (canvas && canvas !== this.wheelOn) {
      this.wheelOn?.removeEventListener("wheel", this.onWheel);
      canvas.addEventListener("wheel", this.onWheel, { passive: true });
      this.wheelOn = canvas;
    }
    for (const [clip, b4] of this.bound) this.feed(clip, b4);
    this.sync();
    for (const [clip, b4] of this.bound) {
      if (b4.node instanceof UiDropdown) {
        b4.rows?.follow(stage);
        if (b4.rows) b4.rows.box.visible = b4.shown && b4.node.open;
      } else b4.rows?.follow(clip);
      b4.tick?.();
    }
    input.menuOpen = !this.root.wantsGameInput;
    this.root.update(input.ui, dt);
    const top = this.root.top;
    this.mute(top && top !== this.stage && !top.gameInput ? [...this.bound].find(([, b4]) => b4.node === top)?.[0] ?? null : null);
    for (const [clip, b4] of this.bound) b4.overlay?.place(b4.shown ? this.pageBox(clip) : null);
  }
  /** the control, group or scope a clip is */
  node(clip) {
    return this.bound.get(clip)?.node;
  }
  /** the controls on top now that no direction of a pad leads to (a check for the build of a menu) */
  unreachable() {
    return unreachable(this.root);
  }
  // ------------------------------------------------------------ the tree
  sync() {
    const seen = /* @__PURE__ */ new Set();
    let changed = false;
    const visit = (child, group) => {
      if (!child.visible) return;
      const data = child.pluginData(PLUGIN);
      if (!data) return walk(child, group);
      seen.add(child);
      const b4 = this.bound.get(child) ?? this.bind(child, data);
      if (!b4.shown) {
        b4.shown = true;
        if (b4.node instanceof UiScope) this.root.open(b4.node);
        else group.add(b4.node);
        changed = true;
      }
      if (!(b4.node instanceof UiGroup)) return;
      walk(child, b4.node);
      for (const row of b4.rows?.clips() ?? []) visit(row, b4.node);
    };
    const walk = (clip, group) => {
      for (const child of clip.clips()) visit(child, group);
    };
    walk(this.clip, this.stage);
    for (const [clip, b4] of [...this.bound]) {
      if (seen.has(clip)) continue;
      if (clip.destroyed) this.unbind(clip, b4);
      else if (b4.shown) this.hide(clip, b4);
      else continue;
      changed = true;
    }
    if (!changed) return;
    for (const b4 of this.bound.values()) {
      if (!(b4.node instanceof UiGroup)) continue;
      this.order(b4.node);
      const bar = b4.node instanceof UiPager && !b4.bar ? b4.node.children.find((child) => child instanceof UiGroup && child.pick === "one") : void 0;
      if (bar) linkTabs(b4.bar = bar, b4.node);
    }
    this.root.treeChanged();
  }
  /** a row left to right, a column top to bottom, a grid row by row — as drawn */
  order(group) {
    if (group.layout === "free") return;
    const at = new Map(group.children.map((child) => [child, child.box()]));
    const rowHeight = Math.min(...[...at.values()].map((box) => box?.h ?? Infinity));
    group.order((a, b4) => {
      const [p4, q3] = [at.get(a), at.get(b4)];
      if (!p4 || !q3) return 0;
      if (group.layout === "row") return p4.x - q3.x;
      if (group.layout === "grid" && Math.abs(p4.y - q3.y) < rowHeight / 2) return p4.x - q3.x;
      return p4.y - q3.y;
    });
  }
  make(data) {
    switch (data.role) {
      case "toggle": {
        const node = new UiToggle();
        node.set(truthy(data.value));
        return node;
      }
      case "slider": {
        const node = new UiSlider();
        node.min = data.min;
        node.max = data.max;
        node.step = data.step;
        node.value = data.value.trim() === "" ? data.min : Number(data.value);
        return node;
      }
      case "selector": {
        const node = new UiSelector();
        node.options = list(data.options);
        node.value = data.value;
        return node;
      }
      case "hold": {
        const node = new UiHoldButton();
        node.seconds = data.seconds;
        return node;
      }
      case "text": {
        const node = new UiTextField();
        node.maxLength = data.maxLength;
        node.value = data.value;
        return node;
      }
      case "key": {
        const node = new UiCapture();
        node.value = String(input.controlwrap.getAllMapping(data.controller)[data.button] ?? "");
        return node;
      }
      case "html":
        return new UiViewer();
      case "dropdown": {
        const node = new UiDropdown();
        node.options = list(data.options);
        node.value = data.value;
        return node;
      }
      case "group":
      case "list":
      case "scroll":
      case "tabs":
      case "screen":
      case "panel": {
        const node = data.role === "tabs" ? new UiPager() : data.role === "screen" || data.role === "panel" ? new UiScope() : new UiGroup();
        node.layout = data.layout;
        node.columns = data.columns;
        node.loop = data.loop;
        node.pick = data.pickOne ? "one" : "none";
        if (node instanceof UiScope) {
          node.closeOnCancel = data.closeOnCancel;
          node.closeOnOutside = data.closeOnOutside;
          node.gameInput = data.gameInput;
        }
        return node;
      }
      default:
        return new UiButton();
    }
  }
  bind(clip, data) {
    const node = this.make(data);
    const b4 = { node, shown: false, offs: [] };
    this.bound.set(clip, b4);
    node.name = clip.label;
    node.disabled = data.disabled;
    node.rect = () => boxOf(clip);
    const set = (name, value) => void clip.inputs.set(name, value);
    const out = (event, also) => b4.offs.push(
      node.on(event, (value) => {
        also?.();
        clip.emitEvent(event, value);
      })
    );
    const state = () => {
      set("disabled", node.disabled);
      if (node instanceof UiScope) set("active", node.active);
      if (node instanceof UiPager) set("index", node.index);
      if (!(node instanceof UiControl)) return;
      set("focus", node.focused);
      set("down", node.pressed);
      if (node instanceof UiToggle) set("on", node.checked);
      else if (node instanceof UiSlider) {
        set("current", node.value);
        set("ratio", node.ratio);
      } else if (node instanceof UiSelector) {
        set("current", node.value);
        set("index", node.index);
      } else if (node instanceof UiHoldButton) set("progress", node.progress);
      else if (node instanceof UiTextField) {
        set("current", node.value);
        set("editing", node.editing);
      } else if (node instanceof UiCapture) {
        set("current", node.value);
        set("listening", node.listening);
      } else if (node instanceof UiDropdown) {
        set("current", node.value);
        set("index", node.index);
        set("open", node.open);
      } else if (node instanceof UiViewer) {
        set("ratio", node.ratio);
        set("scrollable", node.limit > 0);
      }
    };
    b4.offs.push(node.on("state", state));
    if (data.label) set("label", data.label);
    out("press", () => void clip.inputs.fire("click"));
    out("change", () => void clip.inputs.fire("changed"));
    for (const event of ["commit", "cancel", "open", "close"]) out(event);
    if (node instanceof UiScope) {
      b4.offs.push(
        node.on("close", () => {
          if (b4.shown) clip.visible = false;
        })
      );
    }
    if (node instanceof UiControl) {
      clip.eventMode = "static";
      clip.cursor = "pointer";
      const over = () => this.root.pointerMove(node);
      const down = (e6) => {
        this.canvas = e6.nativeEvent?.target ?? this.canvas;
        if (!this.root.pointerDown(node)) return;
        this.held = { clip, node };
        this.drag(e6);
      };
      const up = () => this.release(node);
      const away = () => this.release(null);
      clip.on("pointerover", over).on("pointerdown", down).on("pointerup", up).on("pointerupoutside", away);
      b4.offs.push(() => void clip.off("pointerover", over).off("pointerdown", down).off("pointerup", up).off("pointerupoutside", away));
    }
    if (node instanceof UiPager) {
      const timeline = clip.timeline;
      const sections = timeline.sections;
      node.pages = sections.length || timeline.totalFrames;
      const show = () => void timeline.gotoAndStop(sections.length ? sections[node.index].start : timeline.frameBase + node.index);
      b4.offs.push(node.on("change", show));
      show();
    }
    if (node instanceof UiViewer) {
      const host = this.canvasNow()?.parentElement;
      if (host) b4.overlay = new HtmlView(node, host, data.source, data.frameHeight, `#${data.textColor}`);
    }
    if (data.role === "list") {
      const template = clip.find("item");
      if (template) b4.rows = new Rows(template, { layout: data.layout, columns: data.columns, gap: data.gap });
    }
    if (node instanceof UiDropdown) this.dropdown(clip, node, b4, data);
    if (data.role === "scroll" && node instanceof UiGroup) this.scroller(clip, node, b4);
    if (node instanceof UiTextField) {
      const host = this.canvasNow()?.parentElement;
      if (host) b4.overlay = new TextBox(node, host, `#${data.textColor}`);
    }
    if (node instanceof UiCapture) {
      const cw = input.controlwrap;
      b4.offs.push(
        node.on("listen", () => {
          cw.listenKeyFromControllerIndex(data.controller).then(
            (key) => {
              cw.setMapping(data.controller, data.button, String(key));
              node.resolve(String(cw.getAllMapping(data.controller)[data.button] ?? ""));
            },
            () => node.stop()
          );
        }),
        node.on("stop", () => cw.cancelListen())
      );
    }
    state();
    this.feed(clip, b4);
    return b4;
  }
  /** the entries `setItems` gave a list or a drop-down, once per call */
  feed(clip, b4) {
    const g4 = given.get(clip);
    if (!g4 || g4.at === b4.itemsAt) return;
    b4.itemsAt = g4.at;
    if (b4.node instanceof UiDropdown) {
      b4.node.options = g4.items.map(itemLabel);
      return;
    }
    for (const row of b4.rows?.set(g4.items) ?? []) {
      const rb = this.bound.get(row);
      if (rb) this.unbind(row, rb);
      b4.rows?.drop(row);
    }
  }
  /**
   * A drop-down's open list: a row per option, made from its "option"
   * instance (Inputs `label`, `focus` = the one the cursor is on, `on` =
   * the chosen one), drawn above everything while open.
   */
  dropdown(clip, node, b4, data) {
    const template = clip.find("option");
    if (!template) return;
    const rows = b4.rows = new Rows(template, { layout: "column", columns: 1, gap: data.gap });
    this.floating.add(rows.box);
    const wired = /* @__PURE__ */ new WeakSet();
    const show = () => {
      for (const row of rows.set(node.options)) rows.drop(row);
      rows.clips().forEach((row, i2) => {
        row.inputs.set("focus", i2 === node.highlight);
        row.inputs.set("on", i2 === node.index);
        if (wired.has(row)) return;
        wired.add(row);
        row.eventMode = "static";
        row.cursor = "pointer";
        row.on("pointerover", () => node.point(rows.clips().indexOf(row)));
        row.on("pointertap", () => node.choose(rows.clips().indexOf(row)));
      });
    };
    b4.offs.push(node.on("state", show), () => void this.floating.delete(rows.box));
    show();
  }
  /**
   * A view onto its "content" instance through its "view" instance (the
   * window: hidden, a rectangle its size masks the content): the cursor moving inside brings its control
   * into view, the scroll stick and the wheel move the view. Inputs
   * `ratio` (0..1 down) and `scrollable`.
   */
  scroller(clip, node, b4) {
    const view = clip.find("view");
    const content = clip.find("content");
    if (!view || !content) return;
    const box = view.getBounds();
    const corners = [clip.toLocal({ x: box.x, y: box.y }), clip.toLocal({ x: box.x + box.width, y: box.y + box.height })];
    const home = { x: content.x, y: content.y };
    const mask = new Graphics().rect(corners[0].x, corners[0].y, corners[1].x - corners[0].x, corners[1].y - corners[0].y).fill(16777215);
    mask.label = "ui-scroll-mask";
    clip.addChild(mask);
    view.visible = false;
    content.mask = mask;
    const window2 = () => {
      const [a, c] = corners.map((p4) => clip.toGlobal(p4));
      return { x: a.x, y: a.y, w: c.x - a.x, h: c.y - a.y };
    };
    node.rect = window2;
    const scroll = node.scroll = new UiScroll(window2, () => {
      const v3 = window2();
      let bottom = -Infinity;
      let right = -Infinity;
      for (const child of content.children) {
        if (!child.visible) continue;
        const r = child.getBounds();
        if (r.width <= 0 && r.height <= 0) continue;
        bottom = Math.max(bottom, r.y + r.height);
        right = Math.max(right, r.x + r.width);
      }
      return bottom === -Infinity ? { w: v3.w, h: v3.h } : { w: Math.max(v3.w, right + scroll.x - v3.x), h: Math.max(v3.h, bottom + scroll.y - v3.y + 8) };
    });
    const place = () => {
      const k2 = content.parent?.worldTransform;
      content.position.set(home.x - scroll.x / (k2 ? Math.hypot(k2.a, k2.b) : 1), home.y - scroll.y / (k2 ? Math.hypot(k2.c, k2.d) : 1));
    };
    b4.offs.push(node.on("scroll", place), () => {
      content.mask = null;
      mask.destroy();
    });
    let last = "";
    b4.tick = () => {
      const v3 = window2();
      const size = scroll.content();
      const limit = size ? Math.max(0, size.h - v3.h) : 0;
      const ratio = limit ? scroll.y / limit : 0;
      const now = `${ratio}|${limit > 0}`;
      if (now === last) return;
      last = now;
      clip.inputs.set("ratio", ratio);
      clip.inputs.set("scrollable", limit > 0);
    };
  }
  hide(clip, b4) {
    b4.shown = false;
    if (this.held?.clip === clip) this.held = null;
    if (b4.node instanceof UiScope) this.root.close(b4.node);
    else b4.node.detach();
  }
  unbind(clip, b4) {
    for (const row of b4.rows?.clips() ?? []) {
      const rb = this.bound.get(row);
      if (rb) this.unbind(row, rb);
    }
    b4.rows?.destroy();
    this.hide(clip, b4);
    this.bound.delete(clip);
    for (const off of b4.offs) off();
    b4.overlay?.destroy();
  }
  // ------------------------------------------------------------ the pointer
  topOf(clip) {
    let top = clip;
    while (top.parent) top = top.parent;
    return top;
  }
  release(over) {
    this.held = null;
    this.root.pointerUp(over);
  }
  /**
   * Under a menu nothing can be pointed at: beside the menu's clip, and
   * beside every clip it is in, everything is switched off for the
   * pointer until another scope is on top (`menu` null = the game is).
   * A press on any of it lands on `catcher`, the unseen sheet under the
   * whole stage — "a press on nothing".
   */
  mute(menu) {
    const off = /* @__PURE__ */ new Set();
    for (let at = menu; at?.parent; at = at.parent) for (const beside of at.parent.children) if (beside !== at && beside !== this.catcher && !this.floating.has(beside)) off.add(beside);
    for (const [object, mode] of this.muted) {
      if (off.has(object)) continue;
      if (!object.destroyed) object.eventMode = mode;
      this.muted.delete(object);
    }
    for (const object of off) {
      if (object.eventMode === "none") continue;
      if (!this.muted.has(object)) this.muted.set(object, object.eventMode ?? "passive");
      object.eventMode = "none";
    }
  }
  // ------------------------------------------------------------ the page
  canvasNow() {
    return this.canvas ?? (this.canvas = globalThis.document?.querySelector("canvas") ?? null);
  }
  /** a clip's box on the page, in CSS px of the canvas's parent */
  pageBox(clip) {
    const canvas = this.canvasNow();
    const box = shown(clip, this.topOf(clip)) ? boxOf(clip.find("field") ?? clip) : null;
    if (!canvas || !box || !canvas.width) return null;
    const k2 = cssScale(canvas);
    return { x: canvas.offsetLeft + box.x * k2, y: canvas.offsetTop + box.y * k2, w: box.w * k2, h: box.h * k2 };
  }
};
export {
  DIRS,
  NO_INPUT,
  UiButton,
  UiCapture,
  UiControl,
  UiDropdown,
  UiGroup,
  UiHoldButton,
  UiNode,
  UiPager,
  UiRoot,
  UiScope,
  UiScroll,
  UiSelector,
  UiSlider,
  UiTabs,
  UiTextField,
  UiToggle,
  UiViewer,
  Ui as default,
  input,
  itemOf,
  linkTabs,
  setItems,
  unreachable
};
