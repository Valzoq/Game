// Clean All The Sand Live: how many people play Clean All The Sand right now, as a sunset dune.
// The last 24 hours rise as one sand dune under a dusk sky, the facts sit on the sand below it.
const PLACE = 117128316327496, GAME = "Clean All The Sand", REFRESH = 15;
const SKY = "#2D1B8C", SAND = "#F2C46D", SUN = "#FFA25C", UP = "#6CF0B0", DOWN = "#FF9FB0", INK = "#FFFFFF", GRAY = "#FFFFFFB3", MUTED = "#FFFFFF8F";
const BROWN = "#3A2405", BROWN2 = "#3A2405C2", BROWN3 = "#3A2405A6";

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

const { t, second, round, root } = system({ ground: SKY, well: "#3B2A9E", ink: INK, gray: GRAY, accent: SUN, muted: MUTED });
const WIDE = { maxWidth: "infinity" }, LEFT = { ...WIDE, frameAlign: "leading" }, HERO = { accentable: true, contentTransition: "numericText" };

const NF = new Map(), num = (ctx, n, o = {}) => { const k = ctx.locale + JSON.stringify(o); if (!NF.has(k)) NF.set(k, new Intl.NumberFormat(ctx.locale, o)); return NF.get(k).format(n); };
const short = (ctx, n, digits = 4) => num(ctx, n, { notation: "compact", maximumSignificantDigits: digits });
const clock = (ctx, ms) => formatOf(ctx.locale, { hour: "numeric", minute: "2-digit", hour12: ctx.units?.hours !== 24, timeZone: ctx.timeZone }).format(new Date(ms));

// What the readings say: now, the step since the last reading, today's peak and low, the line of 24 hours.
const read = ctx => {
  const pts = ctx.state.ccu || [], zone = ctx.timeZone, today = dayOf(ctx.now, zone);
  const last = pts[pts.length - 1] || null, prev = pts[pts.length - 2] || null;
  let peak = null, low = null;
  for (const p of pts) if (dayOf(p[0], zone) === today) { if (!peak || p[1] >= peak[1]) peak = p; if (!low || p[1] <= low[1]) low = p; }
  const day = pts.filter(p => p[0] > ctx.now - DAY);
  return { last, prev, peak, low, now: last ? last[1] : null, day: day.map(p => p[1]), from: day[0] ? day[0][0] : null,
    stale: !!last && ctx.now - last[0] > 2 * REFRESH * 60000,
    delta: last && prev && last[0] - prev[0] < 3 * 3600000 ? last[1] - prev[1] : null };
};

const dot = f => Circle({ fill: f.stale ? MUTED : SUN, width: 8, height: 8, label: f.stale ? "Not live" : "Live" });
const change = (ctx, f, font, wide) => {
  if (!f.last) return second("Getting live count", font);
  if (f.stale) return HStack({ spacing: 4 }, wide ? second("Seen", font) : null, Text({ date: f.last[0], style: "relative", font, color: GRAY, fixedSize: wide }), wide ? second("ago", font) : null);
  if (f.delta == null) return second("First reading", font);
  const up = f.delta > 0, flat = f.delta === 0, color = flat ? GRAY : up ? UP : DOWN;
  const mins = Math.max(1, Math.round((f.last[0] - f.prev[0]) / 60000)), span = mins < 90 ? mins + " min" : Math.round(mins / 60) + " h";
  const size = Math.abs(f.delta) < 10000 || ctx.family === "large" || ctx.family === "extraLarge" ? num(ctx, Math.abs(f.delta)) : short(ctx, Math.abs(f.delta), 3);
  return HStack({ spacing: 4 }, t(flat ? "No change" : (up ? "+" : "−") + size, font, "semibold", { color, fixedSize: true }),
    flat ? null : Icon(up ? "arrow-up-right" : "arrow-down-right", { font, weight: "bold", color, label: up ? "Up" : "Down" }),
    second((wide ? "in " : "") + span, font, { fixedSize: true }));
};

// The dune: the last 24 hours as 1 sand area from edge to edge, its crest is now, today's peak a dashed line over it.
// With 1 reading it is flat sand, and the dune grows from the next reading on.
const dune = (f, h) => {
  if (f.day.length < 2) return VStack({ spacing: 0, height: h, ...WIDE }, Spacer({ minLength: 0 }),
    h >= 80 ? second("The dune grows from the next reading", 13, { color: MUTED, ...LEFT, padding: { horizontal: 20, bottom: 12 } }) : null,
    Rectangle({ fill: SAND, height: Math.round(h * 0.3), ...WIDE, label: "Flat sand, 1 reading so far" }));
  const lo = Math.min(...f.day), hi = Math.max(...f.day), pad = Math.max((hi - lo) * 0.2, hi * 0.04, 1);
  return Chart({ type: "area", data: f.day, color: SAND, smooth: true, mark: { dot: 10 }, goal: f.day.length > 2 && f.peak ? f.peak[1] : undefined,
    xAxis: false, yAxis: false, domain: [Math.max(0, lo - (hi - lo) * 0.5 - pad), hi + pad], height: h, ...WIDE });
};

// The sand under the dune: facts in deep brown.
const floor = (o, ...kids) => VStack({ align: "leading", spacing: 0, background: SAND, ...LEFT, padding: { horizontal: 20, top: 4, bottom: 20 }, ...o }, kids);
const fact = (value, label) => VStack({ align: "leading", spacing: 6, ...LEFT }, t(value, 15, "semibold", { color: BROWN }), t(label, 15, "regular", { color: BROWN2 }));

// Extra large: the peak of each of the last 7 days as bars in the sand, today the darkest.
const week = (ctx, h) => {
  const today = dayOf(ctx.now, ctx.timeZone), map = new Map(ctx.state.peaks || []), days = Array.from({ length: 7 }, (_, i) => today - 6 + i);
  const top = Math.max(1, ...days.map(d => map.get(d) || 0)), best = days.reduce((b, d) => ((map.get(d) || 0) > (map.get(b) || 0) ? d : b), today);
  return VStack({ align: "leading", spacing: 8, ...LEFT },
    HStack({ spacing: 8, ...WIDE }, t("Daily peak", 15, "semibold", { color: BROWN }), Spacer({ minLength: 0 }),
      t(days.filter(d => map.get(d)).length > 1 ? "Best " + sayDay(best, ctx.locale, { weekday: "short" }) + " " + short(ctx, map.get(best)) : "From today on", 15, "regular", { color: BROWN2 })),
    HStack({ spacing: 8, align: "bottom", ...WIDE }, days.map(d => { const v = map.get(d) || 0;
      return VStack({ spacing: 4, ...WIDE }, ZStack({ align: "bottom", height: h, ...WIDE }, Capsule({ fill: v > 0 ? (d === today ? BROWN : BROWN3) : "#3A240533", width: 14, height: Math.max(14, Math.round(v / top * h)) })),
        t(sayDay(d, ctx.locale, { weekday: "narrow" }), 13, d === today ? "semibold" : "regular", { color: d === today ? BROWN : BROWN2,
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
      if (!id) throw new Error("No game found for Clean All The Sand");
      s.universe = id;
    }
    const r = await fetch("https://games.roblox.com/v1/games?universeIds=" + s.universe);
    if (!r.ok) throw new Error("HTTP " + r.status + " for game stats: " + (await r.text()).slice(0, 200));
    const g = (await r.json())?.data?.[0];
    if (!g || typeof g.playing !== "number") throw new Error("No player count for Clean All The Sand");
    const now = ctx.now, today = dayOf(now, ctx.timeZone);
    const pts = (s.ccu || []).filter(p => p[0] > now - DAY - 3600000);
    if (pts.length && now - pts[pts.length - 1][0] < 120000) pts.pop();
    pts.push([now, g.playing]);
    s.ccu = pts.slice(-160);
    const days = (s.peaks || []).filter(d => d[0] > today - 14), d = days.find(x => x[0] === today);
    if (d) d[1] = Math.max(d[1], g.playing); else days.push([today, g.playing]);
    s.peaks = days;
    s.info = { visits: g.visits ?? null, favorites: g.favoritedCount ?? null };
  },
  actions: { async refresh(ctx) { await widget.load(ctx); } },
  leftOut: { small: ["refresh"] },
  render(ctx) {
    const f = read(ctx), F = ctx.family, H = ctx.height, g = ctx.state.info || {};
    const card = { ...root, design: "rounded", fullBleed: true, padding: 0, spacing: 0 };
    const big = F === "large" || F === "extraLarge";
    const hero = f.now == null ? "—" : big ? num(ctx, f.now) : short(ctx, f.now, F === "small" ? 3 : 4);
    const open = (...kids) => Link("https://www.roblox.com/games/" + PLACE, ...kids);
    const again = ZStack({ padding: 16 }, round("arrow-clockwise", "Refresh", "refresh"));
    const title = () => HStack({ spacing: 6 }, dot(f), f.stale ? null : t("Live", 15, "semibold", { color: SUN }), second(GAME, 15));
    // Today's peak and low: "Right now" when the live count is that very value, so no number shows twice.
    const atPeak = f.peak && f.peak[1] === f.now, atLow = f.low && f.low[1] === f.now;
    if (F === "small") return VStack(card,
      VStack({ align: "leading", spacing: 4, ...LEFT, padding: { horizontal: 20, top: 20 } },
        HStack({ align: "top", spacing: 6 }, dot(f), second(GAME, 13, { lineLimit: 2, padding: { top: -4 } })),
        t(hero, 34, "bold", { ...HERO, minScale: 0.7 }),
        change(ctx, f, 13, false)),
      Spacer({ minLength: 4 }), dune(f, H - 124));
    if (F === "medium") return ZStack({ ...card, align: "topTrailing" }, VStack({ ...FULL, spacing: 0 },
      VStack({ align: "leading", spacing: 4, ...LEFT, padding: { horizontal: 20, top: 20 } }, title(),
        HStack({ align: "bottom", spacing: 8, ...WIDE },
          open(VStack({ align: "leading", spacing: 2 }, t(hero, 34, "bold", HERO), change(ctx, f, 15, false))),
          Spacer({ minLength: 0 }),
          VStack({ align: "trailing", spacing: 2 }, second("Peak today", 13),
            t(!f.peak ? "—" : atPeak ? "Right now" : short(ctx, f.peak[1]), 15, "semibold", { color: atPeak ? SUN : INK })))),
      Spacer({ minLength: 4 }), dune(f, H - 110)), again);
    const xl = F === "extraLarge";
    const top = VStack({ align: "leading", spacing: 6, ...LEFT, padding: { horizontal: 20, top: 20 } }, title(),
      open(t(hero, 48, "bold", HERO)), change(ctx, f, 15, true));
    const axis = HStack({ ...WIDE }, t(f.from ? clock(ctx, f.from) : "Today", 13, "regular", { color: BROWN2 }), Spacer({ minLength: 0 }), t("Now", 13, "regular", { color: BROWN2 }));
    const grid = Grid({ hSpacing: 16, vSpacing: 12, ...WIDE },
      GridRow(fact(!f.peak ? "—" : atPeak ? "Right now" : num(ctx, f.peak[1]), f.peak && !atPeak ? "Peak at " + clock(ctx, f.peak[0]) : "Peak today"),
        fact(!f.low || f.low === f.peak ? "—" : atLow ? "Right now" : num(ctx, f.low[1]), f.low && f.low !== f.peak && !atLow ? "Low at " + clock(ctx, f.low[0]) : "Low today")),
      GridRow(fact(g.visits != null ? short(ctx, g.visits) : "—", "Total visits"), fact(g.favorites != null ? short(ctx, g.favorites) : "—", "Favorites")));
    return ZStack({ ...card, align: "topTrailing" }, VStack({ ...FULL, spacing: 0 },
      top, Spacer({ minLength: 8 }), dune(f, H - (xl ? 404 : 284)),
      floor({}, axis, Spacer({ minLength: 10, maxHeight: 10 }), grid, xl ? Spacer({ minLength: 16, maxHeight: 16 }) : null, xl ? week(ctx, 56) : null)), again);
  },
  lockScreen: {
    circular: ctx => { const f = read(ctx); return VStack({ spacing: 0 }, Icon("broom", { font: 17, style: "fill", label: GAME }), Text(f.now == null ? "—" : short(ctx, f.now, 3), { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => { const f = read(ctx), step = f.delta == null || f.delta === 0 ? "" : (f.delta > 0 ? "+" : "−") + short(ctx, Math.abs(f.delta), 3) + " · ";
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
        Text(GAME, { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.8 }),
        Text(f.now == null ? "Getting players" : num(ctx, f.now) + " playing", { font: 15, lineLimit: 1, minScale: 0.6 }),
        Text(!f.peak ? "Live count" : f.peak[1] === f.now ? step + "at today's peak" : step + "peak " + short(ctx, f.peak[1]), { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6 })); },
    inline: ctx => { const f = read(ctx); return Text(GAME + " " + (f.now == null ? "live" : short(ctx, f.now, 3))); },
  },
};
