// Clean All The Sand Live: how many people play Clean All The Sand right now, as a glass analytics dashboard.
// Black ground that fades to deep navy, near-black glass panes, white numbers, a blue gradient line of the last 24 hours
// with a dot for each hour, gridlines, player numbers on the side and clock times below, and the game's stats.
const PLACE = 117128316327496, GAME = "Clean All The Sand", ICON = "broom", REFRESH = 15;
const BLACK = "#000000", INK = "#FFFFFF", GRAY = "#FFFFFFB3", MUTED = "#FFFFFF8C";
const BLUE = "#7AA2FF", UP = "#6EE7A8", DOWN = "#FF9A9A";
const NIGHT = { linear: ["#000000", "#000000", "#050D29"], from: "top", to: "bottom" };            // the ground: black, fading to deep navy at the bottom
const LINE = { linear: ["#3D67FF", "#7AA2FF", "#B4CCFF"], from: "leading", to: "trailing" };     // the line: deep blue in the past, bright blue now
const BAR = { linear: ["#B4CCFF", "#3D67FF"], from: "top", to: "bottom" };

// from start.js, as they are
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
// pane: a near-black frosted glass pane: white at 9 to 2%, a thin rim of white at 14%. Words on it are white.
const pane = (w, h, radius, ...kids) => ZStack({ width: w, height: h }, RoundedRectangle({ radius, fill: { linear: ["#FFFFFF17", "#FFFFFF05"], from: "topLeading", to: "bottomTrailing" }, width: w, height: h }), RoundedRectangle({ radius: typeof radius === "number" ? Math.max(1, radius - 0.5) : radius, stroke: "#FFFFFF24", lineWidth: 1, width: w - 1, height: h - 1 }), kids);
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o = {}) => Button({ action, args }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o })),
    quiet: (label, action, args, o = {}) => Button({ action, args }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o })),
    round: (icon, label, action, args, o = {}) => Button({ action, args }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o })),
    tile: (name, o = {}) => Icon(name, { font: 20, color: accent, width: 36, height: 36, background: well, cornerRadius: 12, ...o }),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    pair: (title, line, font = 15, o = {}) => VStack({ align: "leading", spacing: font > 13 ? 6 : 4, maxWidth: "infinity", frameAlign: "leading" }, t(title, font, "semibold", o), line ? t(line, font, "regular", { color: gray, ...o }) : null),
    chip: (value, font = 15, o = {}) => t(value, font, "bold", { color: ground, background: accent, cornerRadius: 10, height: 36, padding: { horizontal: 8 }, ...o }),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };

const { t, second, round, root } = system({ ground: BLACK, well: "#0B0B0B", ink: INK, gray: GRAY, accent: BLUE, muted: MUTED });
const WIDE = { maxWidth: "infinity" }, LEFT = { ...WIDE, frameAlign: "leading" }, HERO = { accentable: true, contentTransition: "numericText" };

const NF = new Map(), num = (ctx, n, o = {}) => { const k = ctx.locale + JSON.stringify(o); if (!NF.has(k)) NF.set(k, new Intl.NumberFormat(ctx.locale, o)); return NF.get(k).format(n); };
const short = (ctx, n, digits = 4) => num(ctx, n, { notation: "compact", maximumSignificantDigits: digits });
const clock = (ctx, ms) => formatOf(ctx.locale, { hour: "numeric", minute: "2-digit", hour12: ctx.units?.hours !== 24, timeZone: ctx.timeZone }).format(new Date(ms));

// What the readings say: now, the step since the last reading, today's peak and low, the readings and average of 24 hours.
const read = ctx => {
  const all = ctx.state.ccu || [], zone = ctx.timeZone, today = dayOf(ctx.now, zone);
  const last = all[all.length - 1] || null, prev = all[all.length - 2] || null;
  let peak = null, low = null;
  for (const p of all) if (dayOf(p[0], zone) === today) { if (!peak || p[1] >= peak[1]) peak = p; if (!low || p[1] <= low[1]) low = p; }
  const pts = all.filter(p => p[0] > ctx.now - DAY), vals = pts.map(p => p[1]);
  return { last, prev, peak, low, pts, now: last ? last[1] : null, day: vals, from: pts[0] ? pts[0][0] : null,
    avg: vals.length > 1 ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : null,
    stale: !!last && ctx.now - last[0] > 2 * REFRESH * 60000,
    delta: last && prev && last[0] - prev[0] < 3 * 3600000 ? last[1] - prev[1] : null };
};

// The change since the last reading, in percent as a dashboard shows it: "+8.9% ↗ 24 min".
const change = (ctx, f, font, wide) => {
  if (!f.last) return second("Getting live count", font);
  if (f.stale) return HStack({ spacing: 4 }, second("Seen", font), Text({ date: f.last[0], style: "relative", font, color: GRAY, fixedSize: true }), wide ? second("ago", font) : null);
  if (f.delta == null) return second("First reading", font);
  const up = f.delta > 0, flat = f.delta === 0, color = flat ? GRAY : up ? UP : DOWN;
  const pct = f.prev[1] > 0 ? Math.abs(f.delta) / f.prev[1] * 100 : null;
  const size = pct == null ? num(ctx, Math.abs(f.delta)) : (pct < 10 ? pct.toFixed(1) : Math.round(pct)) + "%";
  const mins = Math.max(1, Math.round((f.last[0] - f.prev[0]) / 60000)), span = mins < 90 ? mins + " min" : Math.round(mins / 60) + " h";
  return HStack({ spacing: 4 }, t(flat ? "No change" : (up ? "+" : "−") + size, font, "semibold", { color, fixedSize: true }),
    flat ? null : Icon(up ? "arrow-up-right" : "arrow-down-right", { font, weight: "bold", color, label: up ? "Up" : "Down" }),
    second((wide ? "in " : "") + span, font, { fixedSize: true }));
};

// The graph of the last 24 hours: gridlines, the blue gradient line on its real times, a dot for each hour,
// the last reading marked, and (with `axis`) the player numbers on the side. With 1 reading: a flat blue level.
const DOT = 7, AXIS = 50;
const nice = x => { const p = Math.pow(10, Math.floor(Math.log10(x))), m = x / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p; };
const scaleOf = vals => {
  const lo = Math.min(...vals), hi = Math.max(...vals);
  const step = nice(Math.max((hi - lo) / 2, hi * 0.05, 1)), a = Math.max(0, Math.floor(lo / step) * step), b = Math.ceil(hi / step) * step;
  return b > a ? [a, b] : [a, a + step];
};
const graph = (ctx, f, w, h, axis, note) => {   // axis: the big sizes, with numbers on the side and a dot every 1 or 2 hours
  const gw = w - (axis ? AXIS : 0);
  if (f.pts.length < 2) return VStack({ spacing: 0, width: w, height: h }, Spacer({ minLength: 0 }),
    note ? second("The line starts at the next reading", 13, { color: MUTED, ...LEFT, padding: { bottom: 8 } }) : null,
    Rectangle({ fill: LINE, height: 2.5, width: w }), Rectangle({ fill: { linear: [{ color: BLUE, opacity: 0.3 }, { color: BLUE, opacity: 0 }], from: "top", to: "bottom" }, height: Math.round(h * 0.35), width: w, label: "Level, 1 reading so far" }));
  const t0 = f.pts[0][0], data = f.pts.map(p => ({ x: Math.round((p[0] - t0) / 60000), y: p[1] }));
  const every = data[data.length - 1].x > 720 ? 120 : 60;
  const dots = data.filter((p, i) => i === 0 || i === data.length - 1 || Math.floor(p.x / every) !== Math.floor(data[i + 1].x / every));
  const [a, b] = scaleOf(f.day), o = { domain: [a, b], xAxis: false, yAxis: false, mark: { dot: DOT }, width: gw, height: h };
  const rule = () => Rectangle({ fill: "#FFFFFF1A", height: 1, width: gw });
  const plot = ZStack({ width: gw, height: h },
    VStack({ spacing: 0, width: gw, height: h }, rule(), Spacer({ minLength: 0 }), rule(), Spacer({ minLength: 0 }), rule()),
    Chart({ type: "line", data, color: LINE, lineWidth: 2.5, smooth: true, fill: { from: 0.4, to: 0 }, ...o }),
    axis ? Chart({ type: "point", data: dots, color: BLUE, ...o }) : null);
  if (!axis) return plot;
  const side = v => second(short(ctx, v, 3), 13, { color: MUTED, width: AXIS - 6, textAlign: "trailing", frameAlign: "trailing" });
  return HStack({ spacing: 6, align: "top" }, plot, VStack({ align: "trailing", spacing: 0, width: AXIS - 6, height: h }, side(b), Spacer({ minLength: 0 }), side((a + b) / 2), Spacer({ minLength: 0 }), side(a)));
};
// Clock times under the graph, on the same time scale: every 6, 3 or 1 hours, and "Now" at the end.
const times = (ctx, f, w) => {
  if (f.pts.length < 2) return HStack({ width: w }, second(f.from ? clock(ctx, f.from) : "Today", 13, { color: MUTED }), Spacer({ minLength: 0 }), second("Now", 13, { color: MUTED }));
  const t0 = f.pts[0][0], t1 = f.pts[f.pts.length - 1][0], span = Math.max(t1 - t0, 1), step = span > 12 * 3600000 ? 6 : span > 5 * 3600000 ? 3 : 1, LW = 48;
  const hourOf = ms => +formatOf("en-US", { hour: "numeric", hourCycle: "h23", timeZone: ctx.timeZone }).format(new Date(ms));
  const at = frac => Math.round(Math.min(Math.max(DOT + (w - 2 * DOT) * frac - LW / 2, 0), w - LW)), marks = [];
  for (let ms = Math.ceil(t0 / 3600000) * 3600000; ms < t1; ms += 3600000) { const fr = (ms - t0) / span;
    if (hourOf(ms) % step === 0 && fr > 0.12 && fr < 0.8) marks.push([fr, formatOf(ctx.locale, { hour: "numeric", hour12: ctx.units?.hours !== 24, timeZone: ctx.timeZone }).format(new Date(ms))]); }
  // Each label has its place and width; the gaps between them are empty boxes, so the row adds up to w.
  const items = [...(marks.length ? [] : [[0, 72, clock(ctx, t0), "leading"]]), ...marks.map(([fr, s]) => [at(fr), LW, s, "center"]), [w - LW, LW, "Now", "trailing"]], row = [];
  let x = 0;
  for (const [left, width, s, align] of items) {
    if (left < x) continue;
    if (left > x) row.push(Rectangle({ fill: "clear", width: left - x, height: 1 }));
    row.push(second(s, 13, { color: MUTED, width, textAlign: align, frameAlign: align === "center" ? "center" : align }));
    x = left + width;
  }
  return HStack({ spacing: 0, align: "center", width: w, height: 16 }, row);
};

// A glass pane with its words 12 inside, and a grid of stats in it: label 13 over value 15.
const glass = (w, h, ...kids) => pane(w, h, 16, VStack({ align: "leading", spacing: 4, width: w, height: h, padding: 12, frameAlign: "topLeading" }, kids));
const corner = (w, h, ...kids) => pane(w, h, "concentric", VStack({ align: "leading", spacing: 4, width: w, height: h, padding: 12, frameAlign: "topLeading" }, kids));
const cell = (label, value) => VStack({ align: "leading", spacing: 2, ...LEFT }, second(label, 13), t(value, 15, "semibold", { lineLimit: 1 }));
const stats = (w, rows, last) => (last ? corner : glass)(w, 24 + rows.length * 36 + (rows.length - 1) * 8, Grid({ hSpacing: 12, vSpacing: 8, ...WIDE }, rows.map(r => GridRow(r.map(([l, v]) => cell(l, v))))));

// Extra large: the peak of each of the last 7 days as blue gradient bars, today in full.
const week = (ctx, h) => {
  const today = dayOf(ctx.now, ctx.timeZone), map = new Map(ctx.state.peaks || []), days = Array.from({ length: 7 }, (_, i) => today - 6 + i);
  const top = Math.max(1, ...days.map(d => map.get(d) || 0)), best = days.reduce((b, d) => ((map.get(d) || 0) > (map.get(b) || 0) ? d : b), today);
  return VStack({ align: "leading", spacing: 8, ...LEFT },
    HStack({ spacing: 8, ...WIDE }, t("Daily peak", 15, "semibold"), Spacer({ minLength: 0 }),
      second(days.filter(d => map.get(d)).length > 1 ? "Best " + sayDay(best, ctx.locale, { weekday: "short" }) + " " + short(ctx, map.get(best)) : "From today on", 15)),
    HStack({ spacing: 8, align: "bottom", ...WIDE }, days.map(d => { const v = map.get(d) || 0;
      return VStack({ spacing: 4, ...WIDE }, ZStack({ align: "bottom", height: h, ...WIDE }, Capsule({ fill: v > 0 ? (d === today ? BAR : { color: BLUE, opacity: 0.45 }) : "#FFFFFF33", width: 12, height: Math.max(12, Math.round(v / top * h)) })),
        t(sayDay(d, ctx.locale, { weekday: "narrow" }), 13, d === today ? "semibold" : "regular", { color: d === today ? INK : MUTED,
          label: sayDay(d, ctx.locale, { weekday: "long" }) + (v > 0 ? ", peak " + short(ctx, v) : ", no reading") })); })));
};

widget = {
  layout: 2,
  initialState: { universe: null, ccu: [], peaks: [], info: null },
  refreshMinutes: REFRESH,
  async load(ctx) {
    const s = ctx.state;
    if (!s.universe) {
      const u = await fetch("https://apis.roblox.com/universes/v1/places/" + PLACE + "/universe");
      if (!u.ok) throw new Error("HTTP " + u.status + " for place lookup: " + (await u.text()).slice(0, 200));
      const id = (await u.json())?.universeId;
      if (!id) throw new Error("No game found for " + GAME);
      s.universe = id;
    }
    const [r, v] = await Promise.all([fetch("https://games.roblox.com/v1/games?universeIds=" + s.universe), fetch("https://games.roblox.com/v1/games/votes?universeIds=" + s.universe)]);
    if (!r.ok) throw new Error("HTTP " + r.status + " for game stats: " + (await r.text()).slice(0, 200));
    const g = (await r.json())?.data?.[0];
    if (!g || typeof g.playing !== "number") throw new Error("No player count for " + GAME);
    const votes = v.ok ? (await v.json())?.data?.[0] : null;
    const now = ctx.now, today = dayOf(now, ctx.timeZone);
    const pts = (s.ccu || []).filter(p => p[0] > now - DAY - 3600000);
    if (pts.length && now - pts[pts.length - 1][0] < 120000) pts.pop();
    pts.push([now, g.playing]);
    s.ccu = pts.slice(-200);
    const days = (s.peaks || []).filter(d => d[0] > today - 14), d = days.find(x => x[0] === today);
    if (d) d[1] = Math.max(d[1], g.playing); else days.push([today, g.playing]);
    s.peaks = days;
    s.info = { visits: g.visits ?? null, favorites: g.favoritedCount ?? null, max: g.maxPlayers ?? null, created: g.created ?? null,
      up: votes?.upVotes ?? null, down: votes?.downVotes ?? null };
  },
  actions: { async refresh(ctx) { await widget.load(ctx); } },
  leftOut: { small: ["refresh"] },
  render(ctx) {
    const f = read(ctx), F = ctx.family, W = ctx.width, H = ctx.height, g = ctx.state.info || {};
    const card = { ...root, fullBleed: true, padding: 0, spacing: 0 };
    const ground = Rectangle({ fill: NIGHT, ...FULL });
    const big = F === "large" || F === "extraLarge";
    const hero = f.now == null ? "—" : big || f.now < 10000 ? num(ctx, f.now) : short(ctx, f.now, F === "small" ? 3 : 4);
    const open = (...kids) => Link("https://www.roblox.com/games/" + PLACE, ...kids);
    const again = ZStack({ padding: 16 }, round("arrow-clockwise", "Refresh", "refresh"));
    const head = font => HStack({ ...WIDE, padding: { leading: 20, trailing: 52, top: 22 } }, t(GAME, font, "semibold", LEFT));
    const atPeak = f.peak && f.peak[1] === f.now, atLow = f.low && f.low[1] === f.now;
    if (F === "small") return ZStack(card, ground, VStack({ ...FULL, spacing: 0 },
      VStack({ align: "leading", spacing: 4, ...LEFT, padding: { horizontal: 20, top: 20 } },
        second(GAME, 13, { lineLimit: 2 }),
        t(hero, 34, "bold", { ...HERO, minScale: 0.7 }),
        change(ctx, f, 13, false)),
      Spacer({ minLength: 4 }), graph(ctx, f, W, H - 124, false, false)));
    if (F === "medium") { const pw = W - 32 - 12 - 156, ph = H - 64;
      return ZStack({ ...card, align: "topTrailing" }, ground, VStack({ ...FULL, spacing: 0 }, head(15), Spacer({ minLength: 0 }),
        HStack({ align: "bottom", spacing: 12, ...WIDE, padding: { leading: 20, trailing: 16, bottom: 16 } },
          open(VStack({ align: "leading", spacing: 2, padding: { bottom: 4 } }, second("Playing now", 15), t(hero, 34, "bold", { ...HERO, minWidth: 40 }), change(ctx, f, 15, false))),
          Spacer({ minLength: 0 }),
          glass(pw, ph, graph(ctx, f, pw - 24, ph - 46, false, false), second(!f.peak ? "Peak today —" : atPeak ? "At today's peak" : "Peak today " + short(ctx, f.peak[1]), 13)))), again); }
    const xl = F === "extraLarge", pw = W - 32;
    const likes = g.up != null && g.down != null && g.up + g.down > 0 ? Math.round(g.up / (g.up + g.down) * 100) + "%" : "—";
    const main = [
      [["Peak today", !f.peak ? "—" : atPeak ? "Right now" : short(ctx, f.peak[1])], ["Low today", !f.low || f.low === f.peak ? "—" : atLow ? "Right now" : short(ctx, f.low[1])], ["24 h average", f.avg == null ? "—" : short(ctx, f.avg)]],
      [["Visits", g.visits != null ? short(ctx, g.visits) : "—"], ["Favorites", g.favorites != null ? short(ctx, g.favorites) : "—"], ["Likes", likes]]];
    const votes = g.up != null && g.down != null ? g.up + g.down : null;
    const more = [[["Server size", g.max != null ? String(g.max) : "—"], ["Votes", votes != null ? short(ctx, votes) : "—"],
      ["Created", g.created ? formatOf(ctx.locale, { month: "short", year: "numeric", timeZone: ctx.timeZone }).format(new Date(g.created)) : "—"]]];
    const ch = H - (xl ? 426 : 256), gw = pw - 24;
    return ZStack({ ...card, align: "topTrailing" }, ground, VStack({ align: "leading", spacing: 8, ...FULL, padding: { bottom: 16 } },
      head(17),
      HStack({ align: "bottom", spacing: 8, ...WIDE, padding: { horizontal: 20 } },
        open(VStack({ align: "leading", spacing: 2 }, second("Playing now", 15), t(hero, 34, "bold", HERO))), Spacer({ minLength: 0 }), VStack({ padding: { bottom: 6 } }, change(ctx, f, 15, true))),
      HStack({ padding: { horizontal: 16 } }, glass(pw, ch, graph(ctx, f, gw, ch - 44, true, true), times(ctx, f, f.pts.length < 2 ? gw : gw - AXIS))),
      HStack({ padding: { horizontal: 16 } }, stats(pw, xl ? [...main, ...more] : main, !xl)),
      xl ? HStack({ padding: { horizontal: 16 } }, corner(pw, 118, week(ctx, 48))) : null,
      Spacer({ minLength: 0 })), again);
  },
  lockScreen: {
    circular: ctx => { const f = read(ctx); return VStack({ spacing: 0 }, Icon(ICON, { font: 17, style: "fill", label: GAME }), Text(f.now == null ? "—" : short(ctx, f.now, 3), { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => { const f = read(ctx), step = f.delta == null || f.delta === 0 ? "" : (f.delta > 0 ? "+" : "−") + short(ctx, Math.abs(f.delta), 3) + " · ";
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
        Text(GAME, { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.8 }),
        Text(f.now == null ? "Getting players" : num(ctx, f.now) + " playing", { font: 15, lineLimit: 1, minScale: 0.6 }),
        Text(!f.peak ? "Live count" : f.peak[1] === f.now ? step + "at today's peak" : step + "peak " + short(ctx, f.peak[1]), { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6 })); },
    inline: ctx => { const f = read(ctx); return Text(GAME + " " + (f.now == null ? "live" : short(ctx, f.now, 3))); },
  },
};
