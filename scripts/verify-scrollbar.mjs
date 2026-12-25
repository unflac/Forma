/* Scrollbar verification — no deps.
   - Edge/Chromium: raw CDP over Node's global WebSocket (drawer-mode sidebar
     so the nav actually overflows, window scrollbar, select list overflow).
   - Firefox: marionette over TCP (headless --screenshot hides scrollbars).
   - WebKit: probe its remote port; static fallback writes nothing, so log.
   Usage: node scripts/verify-scrollbar.mjs [url]              */
import { spawn } from "node:child_process"
import { mkdirSync, writeFileSync, unlinkSync, existsSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import net from "node:net"

const URL0 = process.argv[2] ?? "http://localhost:5173"
const SHOTS = join(process.cwd(), "scripts", "shots")
mkdirSync(SHOTS, { recursive: true })
for (const old of ["firefox-light.png", "firefox-dark.png", "firefox-light-frame.png", "firefox-dark-frame.png", "webkit-light-frame.png", "webkit-dark-frame.png"])
  if (existsSync(join(SHOTS, old))) unlinkSync(join(SHOTS, old))

const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
const CACHE = "C:/Users/unfla/AppData/Local/ms-playwright"
const FF = `${CACHE}/firefox-1522/firefox/firefox.exe`
const WK = `${CACHE}/webkit-2287/Playwright.exe`

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const say = (...a) => console.log(...a)

/* ── CDP client ─────────────────────────────────────────────── */
async function targetWs(port) {
  for (let i = 0; i < 24; i++) {
    for (const path of ["/json", "/json/list"]) {
      try {
        const list = await (await fetch(`http://127.0.0.1:${port}${path}`)).json()
        const arr = Array.isArray(list) ? list : list.targets ?? []
        const page = arr.find((t) => t.type === "page" || t.type === "tab")
        if (page?.webSocketDebuggerUrl) return page.webSocketDebuggerUrl
      } catch {}
    }
    await sleep(250)
  }
  return null
}

class CDP {
  constructor(ws) {
    this.ws = ws
    this.seq = 0
    this.pending = new Map()
    this.events = new Map()
    ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data)
      if (msg.id && this.pending.has(msg.id)) {
        const { res, rej } = this.pending.get(msg.id)
        this.pending.delete(msg.id)
        msg.error ? rej(new Error(msg.error.message)) : res(msg.result)
      } else if (msg.method && this.events.has(msg.method)) {
        for (const cb of this.events.get(msg.method)) cb(msg.params)
      }
    }
  }
  static async connect(url) {
    const ws = new WebSocket(url)
    await new Promise((res, rej) => {
      ws.onopen = res
      ws.onerror = () => rej(new Error("ws error"))
      setTimeout(() => rej(new Error("ws open timeout")), 8000)
    })
    return new CDP(ws)
  }
  send(method, params = {}) {
    const id = ++this.seq
    this.ws.send(JSON.stringify({ id, method, params }))
    return new Promise((res, rej) => {
      this.pending.set(id, { res, rej })
      setTimeout(() => {
        if (this.pending.has(id)) {
          this.pending.delete(id)
          rej(new Error(`${method} timed out`))
        }
      }, 8000)
    })
  }
  on(event, cb) {
    if (!this.events.has(event)) this.events.set(event, [])
    this.events.get(event).push(cb)
  }
  async eval(expression) {
    const { result } = await this.send("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true,
    })
    if (result?.subtype === "error") throw new Error(result.description)
    return result?.value
  }
  async shot(file, clip) {
    const { data } = await this.send("Page.captureScreenshot", clip ? { clip } : {})
    writeFileSync(join(SHOTS, file), Buffer.from(data, "base64"))
  }
  async media(colorScheme) {
    await this.send("Emulation.setEmulatedMedia", {
      media: "screen",
      features: [{ name: "prefers-color-scheme", value: colorScheme }],
    })
  }
  async viewport(width, height, dsf = 2) {
    await this.send("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor: dsf,
      mobile: false,
    })
  }
  mouse(type, x, y, extra = {}) {
    return this.send("Input.dispatchMouseEvent", {
      type,
      x,
      y,
      button: type === "mouseWheel" ? "none" : "left",
      buttons: type === "mousePressed" ? 1 : 0,
      clickCount: type === "mousePressed" || type === "mouseReleased" ? 1 : 0,
      ...extra,
    })
  }
  async click(x, y) {
    await this.mouse("mouseMoved", x, y)
    await this.mouse("mousePressed", x, y)
    await this.mouse("mouseReleased", x, y)
  }
  async key(k, code, vk) {
    for (const type of ["keyDown", "keyUp"])
      await this.send("Input.dispatchKeyEvent", {
        type,
        key: k,
        code,
        windowsVirtualKeyCode: vk,
        nativeVirtualKeyCode: vk,
      })
  }
  close() {
    try {
      this.ws.close()
    } catch {}
  }
}

const strip = (r, w = 26, scale = 4) => ({
  x: r.x + r.width - w,
  y: r.y,
  width: w,
  height: r.height,
  scale,
})

/* ── Edge/Chromium flow ─────────────────────────────────────── */
async function flowCDP(cdp, name) {
  const step = (s) => say(`${name} · ${s}`)
  await cdp.send("Page.enable")
  await cdp.send("Runtime.enable")
  await cdp.media("light")
  /* drawer width: sidebar fixed h-full, nav overflows at short viewport */
  await cdp.viewport(900, 280)
  cdp.send("Page.navigate", { url: URL0 }).catch(() => {})
  const loaded = new Promise((res) => {
    cdp.on("Page.loadEventFired", res)
    setTimeout(res, 6000)
  })
  await loaded
  let booted = false
  for (let i = 0; i < 40; i++) {
    if (await cdp.eval("!!document.querySelector('nav')")) {
      booted = true
      break
    }
    await sleep(250)
  }
  if (!booted) {
    say(`${name}: app never booted — is the dev server up?`)
    return
  }
  say(
    name,
    "probes:",
    JSON.stringify(
      await cdp.eval(`({
        gate: CSS.supports("-moz-appearance", "button") && !CSS.supports("-webkit-border-horizontal-spacing", "0"),
        mab: CSS.supports("-moz-appearance", "button"),
        wbs: CSS.supports("-webkit-border-horizontal-spacing", "0"),
        gutter: CSS.supports("scrollbar-gutter", "stable"),
      })`),
    ),
  )
  /* open the drawer so the sidebar scrolls — the sidebar footer button
     carries the same aria-label, so scope to the header */
  const menuAt = () =>
    cdp.eval(`(() => {
      const b = [...document.querySelectorAll("header button")].find((b) => /menu|메뉴/i.test(b.getAttribute("aria-label") || "")) || document.querySelector("header button")
      const r = b.getBoundingClientRect()
      return [r.x + r.width / 2, r.y + r.height / 2]
    })()`)
  let menu = await menuAt()
  await cdp.click(menu[0], menu[1])
  await sleep(400)
  let nbX = await cdp.eval("document.querySelector('nav').getBoundingClientRect().x")
  if (nbX < 0) {
    say(`${name}: drawer still closed, retrying click`)
    menu = await menuAt()
    await cdp.click(menu[0], menu[1])
    await sleep(400)
  }
  const m = await cdp.eval(`(() => {
    const nav = document.querySelector("nav")
    const r = nav.getBoundingClientRect()
    return {
      navGutter: nav.offsetWidth - nav.clientWidth,
      navBox: { x: r.x, y: r.y, width: r.width, height: r.height },
      sbWidth: getComputedStyle(nav).scrollbarWidth,
      sbColor: getComputedStyle(nav).scrollbarColor,
    }
  })()`)
  say(name, "nav:", JSON.stringify(m))
  const nb = m.navBox
  const thumbX = nb.x + nb.width - 3
  const midY = nb.y + nb.height / 2

  step("nav shots light")
  await cdp.shot(`${name}-light-nav-default.png`, strip(nb))
  await cdp.mouse("mouseMoved", thumbX, midY)
  await sleep(120)
  await cdp.shot(`${name}-light-nav-hover.png`, strip(nb))
  await cdp.mouse("mousePressed", thumbX, midY)
  await cdp.mouse("mouseMoved", thumbX, midY - 40)
  await sleep(120)
  await cdp.shot(`${name}-light-nav-active.png`, strip(nb))
  await cdp.mouse("mouseReleased", thumbX, midY - 40)

  step("nav shots dark")
  await cdp.media("dark")
  await sleep(150)
  await cdp.shot(`${name}-dark-nav-default.png`, strip(nb))
  await cdp.mouse("mouseMoved", thumbX, midY)
  await sleep(120)
  await cdp.shot(`${name}-dark-nav-hover.png`, strip(nb))
  await cdp.mouse("mouseMoved", 400, 100)

  step("window shots")
  await cdp.media("light")
  await cdp.viewport(1280, 800)
  await sleep(250)
  say(name, "htmlGutter:", await cdp.eval("innerWidth - document.documentElement.clientWidth"))
  /* reserved-but-empty: sidebar nav at desktop height never overflows, so
     the gutter must stand there with no thumb in it */
  const navDesk = await cdp.eval(`(() => {
    const nav = document.querySelector("nav")
    const r = nav.getBoundingClientRect()
    return { gutter: nav.offsetWidth - nav.clientWidth, over: nav.scrollHeight - nav.clientHeight, box: { x: r.x, y: r.y, width: r.width, height: r.height } }
  })()`)
  say(name, "navDesktop:", JSON.stringify(navDesk))
  await cdp.shot(`${name}-light-nav-gutter.png`, strip(navDesk.box))
  /* end caps: 6px of empty track above and below the thumb */
  await cdp.viewport(900, 280)
  await sleep(300)
  await cdp.eval("document.querySelector('nav').scrollTop = 0")
  await sleep(250)
  const navTop = await cdp.eval(`(() => { const r = document.querySelector("nav").getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height } })()`)
  await cdp.shot(`${name}-light-nav-top.png`, strip(navTop))
  await cdp.eval("document.querySelector('nav').scrollTop = 99999")
  await sleep(350)
  await cdp.shot(`${name}-light-nav-bottom.png`, strip(navTop))
  await cdp.eval("document.querySelector('nav').scrollTop = 0")
  await cdp.viewport(1280, 800)
  await sleep(250)
  /* wheel sanity on the window scroller */
  await cdp.mouse("mouseMoved", 640, 400)
  for (let i = 0; i < 2; i++) {
    await cdp.mouse("mouseWheel", 640, 400, { deltaX: 0, deltaY: 120, pointerType: "mouse", modifiers: 0 })
    await sleep(100)
  }
  await sleep(400)
  say(name, "winScrollY:", await cdp.eval("scrollY"))
  await cdp.eval("scrollTo(0, 0)")
  await sleep(300)
  await cdp.shot(`${name}-light-win.png`, { x: 1280 - 26, y: 200, width: 26, height: 400, scale: 4 })
  await cdp.media("dark")
  await sleep(150)
  await cdp.shot(`${name}-dark-win.png`, { x: 1280 - 26, y: 200, width: 26, height: 400, scale: 4 })
  await cdp.media("light")

  step("select flow")
  const navBox = await cdp.eval(`(() => { const r = document.querySelectorAll("nav button")[2].getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2] })()`)
  await cdp.click(navBox[0], navBox[1])
  await sleep(500)
  const sel = await cdp.eval(`(() => {
    const lb = document.querySelector('[role="listbox"]')
    const r = lb.getBoundingClientRect()
    const btns = [...document.querySelectorAll("main button")]
      .map((b) => { const q = b.getBoundingClientRect(); return { x: q.x, y: q.y, w: q.width, h: q.height, bottom: q.bottom } })
      .filter((b) => b.bottom <= r.y + 2 && b.w > 60)
    const tg = btns.sort((a, b) => b.bottom - a.bottom)[0]
    return { lb: { x: r.x, y: r.y, width: r.width, height: r.height }, trigger: tg }
  })()`)
  const empty = await cdp.eval(`(() => {
    const lb = document.querySelector('[role=listbox]')
    const r = lb.getBoundingClientRect()
    return { gutter: lb.offsetWidth - lb.clientWidth, over: lb.scrollHeight - lb.clientHeight, box: { x: r.x, y: r.y, width: r.width, height: r.height } }
  })()`)
  say(name, "selEmpty:", JSON.stringify(empty))
  await cdp.shot(`${name}-light-sel-empty.png`, strip(empty.box))
  const clones = await cdp.eval(`(() => {
    const lb = document.querySelector('[role="listbox"]')
    const kids = [...lb.children]
    for (let i = 0; i < 4; i++) kids.forEach((k) => lb.appendChild(k.cloneNode(true)))
    const r = lb.getBoundingClientRect()
    return { gutter: lb.offsetWidth - lb.clientWidth, box: { x: r.x, y: r.y, width: r.width, height: r.height } }
  })()`)
  say(name, "select:", JSON.stringify({ lbGutter: clones.gutter }))
  const lb = clones.box
  await cdp.shot(`${name}-light-sel-open.png`, strip(lb))
  const cx = lb.x + lb.width / 2
  const cy = lb.y + lb.height / 2
  say(
    name,
    "lbHit:",
    await cdp.eval(`(() => { const el = document.elementFromPoint(${cx}, ${cy}); return el ? el.tagName + "/" + (el.className || "").slice(0, 40) : "none" })()`),
  )
  await cdp.mouse("mouseMoved", cx, cy)
  await sleep(150)
  for (let i = 0; i < 2; i++) {
    await cdp.send("Input.synthesizeScrollGesture", {
      x: cx,
      y: cy,
      yDistance: 220,
      speed: 1200,
      gestureSourceType: "mouse",
    })
    await sleep(350)
  }
  await sleep(400)
  let top1 = await cdp.eval(`(() => {
    const lb = document.querySelector('[role=listbox]')
    return { top: lb.scrollTop, winY: scrollY, sh: lb.scrollHeight, ch: lb.clientHeight }
  })()`)
  say(name, "selAfterWheel:", JSON.stringify(top1))
  /* control: same wheel form over the page with the list open */
  await cdp.mouse("mouseWheel", 640, 400, { deltaX: 0, deltaY: 240, pointerType: "mouse", modifiers: 0 })
  await sleep(400)
  say(name, "ctlWinWheel:", JSON.stringify(await cdp.eval(`(() => {
    const lb = document.querySelector('[role=listbox]')
    return { lbTop: lb.scrollTop, winY: scrollY }
  })()`)))
  await cdp.eval("scrollTo(0, 0)")
  await sleep(200)
  await cdp.mouse("mouseWheel", cx, cy, { deltaX: 0, deltaY: 240, pointerType: "mouse", modifiers: 0 })
  await sleep(400)
  say(name, "lbWheelForm:", JSON.stringify(await cdp.eval(`(() => {
    const lb = document.querySelector('[role=listbox]')
    return { lbTop: lb.scrollTop, winY: scrollY }
  })()`)))
  if (top1.top === 0) {
    /* wheel inert here — scroll programmatically so the mid-track thumb
       still gets photographed, and log the wheel result honestly */
    await cdp.eval("(() => { document.querySelector('[role=listbox]').scrollTop = 140 })()")
    await sleep(200)
    top1 = await cdp.eval("document.querySelector('[role=listbox]').scrollTop")
    say(name, "selScrolledTopProgrammatic:", top1)
  }
  await cdp.shot(`${name}-light-sel-scrolled.png`, strip(lb))
  await cdp.key("Escape", "Escape", 27)
  await sleep(400)
  await cdp.click(sel.trigger.x + sel.trigger.w / 2, sel.trigger.y + sel.trigger.h / 2)
  await sleep(500)
  say(name, "selReopenedTop:", await cdp.eval("document.querySelector('[role=listbox]').scrollTop"))
  /* park mid-track again, then ArrowDown: the active item's scrollIntoView
     must pull the list back off 140 (native scrolling semantics intact).
     Focus the trigger first — the click left focus on body. */
  await cdp.eval("(() => { document.querySelector('[role=listbox]').scrollTop = 140 })()")
  await sleep(200)
  await cdp.eval(`(() => { document.querySelector('button[aria-haspopup="listbox"]').focus() })()`)
  await cdp.key("ArrowDown", "ArrowDown", 40)
  await sleep(400)
  say(name, "selBeforeArrowDownTop:", await cdp.eval("document.querySelector('[role=listbox]').scrollTop"))
  await cdp.key("ArrowDown", "ArrowDown", 40)
  await sleep(400)
  say(
    name,
    "afterArrowDown:",
    JSON.stringify(
      await cdp.eval(`(() => {
        const lb = document.querySelector('[role=listbox]')
        const items = [...lb.querySelectorAll('[role=option], button')]
        const r1 = items[1]?.getBoundingClientRect()
        const lr = lb.getBoundingClientRect()
        return {
          top: lb.scrollTop,
          item1Top: r1 ? Math.round(r1.top - lr.top) : null,
          viewTop: Math.round(lr.top),
          focus: document.activeElement?.tagName,
        }
      })()`),
    ),
  )
  /* manual scrollIntoView on the same container: separates "container
     inert" from "keyboard never changed active" */
  await cdp.eval(`(() => { document.querySelectorAll('[role=listbox] button')[1]?.scrollIntoView({ block: "nearest" }) })()`)
  await sleep(300)
  say(name, "afterManualSIV:", await cdp.eval("document.querySelector('[role=listbox]').scrollTop"))
  const lb2 = await cdp.eval(`(() => { const r = document.querySelector('[role="listbox"]').getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height } })()`)
  await cdp.shot(`${name}-light-sel-reopen.png`, strip(lb2))

  /* hidden/clip boxes keep their existing geometry: gutter reset means
     header clip, dropdown band and theme section lose no width */
  /* radix menus open on pointerdown, not click — real mouse at the
     footer button's coordinates. The aside stretches to content height
     (1095), so its footer button sits below the 800px viewport: bring it
     into view first. */
  const menuBox = await cdp.eval(`(() => {
    const bs = [...document.querySelectorAll("aside button")]
    const b = bs[bs.length - 1]
    b.scrollIntoView({ block: "center" })
    const r = b.getBoundingClientRect()
    return [r.x + r.width / 2, r.y + r.height / 2]
  })()`)
  await sleep(250)
  const menuAt2 = await cdp.eval(`(() => { const bs = [...document.querySelectorAll("aside button")]; const r = bs[bs.length - 1].getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2] })()`)
  await cdp.click(menuAt2[0], menuAt2[1])
  await sleep(350)
  const menuW = await cdp.eval(`(() => {
    const m = document.querySelector('[role="menu"]') || [...document.querySelectorAll("div")].find((d) => String(d.className).includes("bg-popover"))
    return {
      w: m ? m.offsetWidth - m.clientWidth : null,
      menus: document.querySelectorAll('[role="menu"]').length,
      wrappers: document.querySelectorAll("[data-radix-popper-content-wrapper]").length,
      expanded: document.querySelectorAll('aside button[aria-expanded="true"]').length,
    }
  })()`)
  say(name, "menuProbe:", JSON.stringify(menuW))
  await cdp.key("Escape", "Escape", 27)
  await sleep(300)
  /* the window scrolled for the footer button — bring the theme nav item
     back into view before clicking it */
  const navBox3 = await cdp.eval(`(() => {
    const b = document.querySelectorAll("nav button")[3]
    b.scrollIntoView({ block: "center" })
    const r = b.getBoundingClientRect()
    return [r.x + r.width / 2, r.y + r.height / 2]
  })()`)
  await sleep(250)
  const navAt3 = await cdp.eval(`(() => { const r = document.querySelectorAll("nav button")[3].getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2] })()`)
  await cdp.click(navAt3[0], navAt3[1])
  await sleep(350)
  const secW = await cdp.eval(`(() => { const s = document.querySelector("main section"); return s ? s.offsetWidth - s.clientWidth : null })()`)
  const headerW = await cdp.eval(`(() => { const h = document.querySelector("aside").children[0]; return h.offsetWidth - h.clientWidth })()`)
  say(name, "hiddenBoxes:", JSON.stringify({ header: headerW, menu: menuW?.w, section: secW }))
}

/* ── Firefox: marionette over TCP ───────────────────────────── */
function marionette(port = 2828, tries = 48) {
  return new Promise((resolve, rej) => {
    const attempt = () => {
      const sock = net.connect(port, "127.0.0.1")
      sock.on("connect", () => resolve(sock))
      sock.on("error", () => {
        sock.destroy()
        if (--tries > 0) setTimeout(attempt, 250)
        else rej(new Error("marionette connect timeout"))
      })
    }
    attempt()
  })
}

/* last resort: headless --screenshot (may hide scrollbars, but frames the
   window gutter and the theme colors) */
/* headless FF ignores --pref ("unrecognized command line flag"): dark
   content scheme goes through prefs.js in the profile instead */
const FF_DARK_PREFS = `user_pref("ui.systemUsesDarkTheme", 1);
user_pref("layout.css.prefers-color-scheme.content-override", 1);
`

async function ffStatic(tag, dark) {
  for (const scheme of ["light", "dark"]) {
    const file = join(SHOTS, `firefox-${tag}-${scheme}-static.png`)
    const profile = join(tmpdir(), `forma-sb-ffst-${tag}-${scheme}`)
    mkdirSync(profile, { recursive: true })
    if (scheme === "dark" && dark) writeFileSync(join(profile, "prefs.js"), FF_DARK_PREFS)
    const args = [`--profile=${profile}`, `--screenshot=${file}`, "--window-size=900,280"]
    await new Promise((res) => {
      const p = spawn(FF, [...args, URL0])
      p.on("exit", res)
      setTimeout(res, 12000)
    })
    await sleep(1500)
    say(`firefox ${tag} static ${scheme}:`, existsSync(file))
  }
}

async function ffSession(tag, dark) {
  const profile = join(tmpdir(), `forma-sb-ff-${tag}`)
  if (dark) {
    mkdirSync(profile, { recursive: true })
    writeFileSync(
      join(profile, "prefs.js"),
      `user_pref("ui.systemUsesDarkTheme", 1);\nuser_pref("layout.css.prefers-color-scheme.content-override", 1);\n`,
    )
  }
  const proc = spawn(FF, [
    "--headless",
    "--marionette",
    "--marionette-port=2828",
    "--remote-debugging-port=9227",
    `--profile=${profile}`,
    "--window-size=900,280",
    URL0,
  ])
  let sock
  try {
    sock = await marionette()
  } catch (e) {
    say(`firefox ${tag}: marionette down (${e.message}) — static fallback`)
    proc.kill()
    await ffStatic(tag, prefArgs)
    return
  }
  let buf = ""
  let rawSeen = false
  const waiters = []
  const dispatch = (msg) => {
    const w = waiters.shift()
    w?.(msg)
  }
  sock.on("data", (d) => {
    buf += d.toString()
    if (!rawSeen) {
      rawSeen = true
      say(`firefox ${tag}: raw head`, JSON.stringify(buf.slice(0, 140)))
    }
    /* marionette wire = length-prefixed frames: "NN:{json}" */
    for (;;) {
      buf = buf.replace(/^\s+/, "")
      const head = /^(\d+):/.exec(buf)
      if (!head) break
      const len = Number(head[1])
      const start = head[0].length
      if (buf.length < start + len) break
      const body = buf.slice(start, start + len)
      buf = buf.slice(start + len)
      let msg = null
      try {
        msg = JSON.parse(body)
      } catch {}
      if (!msg) continue
      if (msg.marionetteProtocol || msg.arguments?.marionetteProtocol) continue /* server banner */
      say(`firefox ${tag}: frame`, JSON.stringify(msg).slice(0, 90))
      dispatch(msg)
    }
  })
  let frameForm = { pid: 0, framed: true }
  const call = (args, ms = 9000, form = frameForm) =>
    new Promise((res) => {
      const body = JSON.stringify(form.flat ? args : { pid: form.pid, arguments: args })
      sock.write(form.framed ? `${Buffer.byteLength(body)}:${body}${form.nl ? "\n" : ""}` : `${body}\n`)
      const t = setTimeout(res, ms)
      waiters.push((msg) => {
        clearTimeout(t)
        res(msg)
      })
    })
  /* discover the command form the running marionette answers */
  let hello = null
  for (const form of [
    { pid: 0, framed: true },
    { pid: 0, framed: true, nl: true },
    { pid: 0, framed: false },
    { pid: 1, framed: false },
    { pid: 1, framed: true, flat: true },
  ]) {
    hello = await call({ type: "hello" }, 3000, form)
    if (hello) {
      frameForm = form
      say(`firefox ${tag}: command form ok`, JSON.stringify(form))
      break
    }
  }
  say(`firefox ${tag}: hello`, JSON.stringify(hello ?? null).slice(0, 200))
  if (!hello) {
    say(`firefox ${tag}: marionette silent — probing remote agent, then static`)
    let targets = []
    try {
      const r = await fetch("http://127.0.0.1:9227/", { signal: AbortSignal.timeout(1500) })
      const html = await r.text()
      say(`firefox ${tag} get /:`, r.status, html.slice(0, 400))
      targets = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1])
    } catch (e) {
      say(`firefox ${tag} get /:`, e.message)
    }
    for (const t of targets.slice(0, 6)) {
      const url = t.startsWith("ws") ? t : `ws://127.0.0.1:9227${t.startsWith("/") ? t : "/" + t}`
      let c = null
      try {
        c = await CDP.connect(url)
        await c.send("Page.enable")
        say(`firefox ${tag}: CDP over ${url}`)
        try {
          await flowCDP(c, `firefox-${tag}`)
        } catch (e) {
          say(`firefox ${tag} cdp flow: ${e.message}`)
        } finally {
          c.close()
        }
        sock.destroy()
        proc.kill()
        return
      } catch (e) {
        say(`firefox ${tag} ws ${url}:`, e.message)
        c?.close()
      }
    }
    for (const url of [
      "ws://127.0.0.1:9227/",
      "ws://127.0.0.1:9227/devtools/page/1",
      "ws://127.0.0.1:9227/devtools/inspector/ws",
    ]) {
      let c = null
      try {
        c = await CDP.connect(url)
        await c.send("Page.enable")
        say(`firefox ${tag}: CDP over ${url}`)
        try {
          await flowCDP(c, `firefox-${tag}`)
        } catch (e) {
          say(`firefox ${tag} cdp flow: ${e.message}`)
        } finally {
          c.close()
        }
        sock.destroy()
        proc.kill()
        return
      } catch (e) {
        say(`firefox ${tag} ws ${url}:`, e.message)
        c?.close()
      }
    }
    sock.destroy()
    proc.kill()
    await ffStatic(tag, dark)
    return
  }
  try {
    const nav = await call({ type: "navigate", url: URL0 })
    say(`firefox ${tag}: navigate`, JSON.stringify(nav ?? null).slice(0, 120))
  } catch (e) {
    say(`firefox ${tag}: navigate failed (${e.message}) — static fallback`)
    sock.destroy()
    proc.kill()
    await ffStatic(tag, dark)
    return
  }
  await sleep(2500)
  const style = await call({ type: "findElement", using: "css selector", value: "nav" })
  const el = style?.arguments?.element
  say(`firefox ${tag}: nav element`, JSON.stringify(style).slice(0, 160))
  if (el) {
    const st = await call({ type: "getStyle", element: el, properties: ["scrollbar-width", "scrollbar-color"] })
    say(`firefox ${tag}: styles`, JSON.stringify(st ?? null).slice(0, 220))
    const rect = await call({ type: "getRect", element: el })
    say(`firefox ${tag}: rect`, JSON.stringify(rect ?? null).slice(0, 200))
  }
  /* open drawer: menu button near top-left */
  await call({ type: "performMouse", actions: [{ type: "single", action: "move", x: 30, y: 32 }] }, 4000)
  await call({ type: "performMouse", actions: [{ type: "single", action: "down", x: 30, y: 32 }] }, 4000)
  await call({ type: "performMouse", actions: [{ type: "single", action: "up", x: 30, y: 32 }] }, 4000)
  await sleep(500)
  if (dark) {
    /* theme button (topbar, sun/moon) flips System→Opposite = dark on a
       light OS — works even if content-override prefs are inert */
    await call({ type: "performMouse", actions: [{ type: "single", action: "move", x: 832, y: 32 }] }, 4000)
    await call({ type: "performMouse", actions: [{ type: "single", action: "down", x: 832, y: 32 }] }, 4000)
    await call({ type: "performMouse", actions: [{ type: "single", action: "up", x: 832, y: 32 }] }, 4000)
    await sleep(500)
  }
  let shot = await call({ type: "screenshot" }, 9000)
  const w0 = shot?.arguments?.data
  say(`firefox ${tag}: shot0`, JSON.stringify({ w: shot?.arguments?.width, h: shot?.arguments?.height, len: w0?.length }))
  if (w0) writeFileSync(join(SHOTS, `firefox-${tag}-default.png`), Buffer.from(w0, "base64"))
  /* hover the thumb, then drag it */
  await call({ type: "performMouse", actions: [{ type: "single", action: "move", x: 251, y: 150 }] }, 4000)
  await sleep(200)
  shot = await call({ type: "screenshot" }, 9000)
  if (shot?.arguments?.data) writeFileSync(join(SHOTS, `firefox-${tag}-hover.png`), Buffer.from(shot.arguments.data, "base64"))
  await call({ type: "performMouse", actions: [{ type: "single", action: "down", x: 251, y: 150 }] }, 4000)
  await call({ type: "performMouse", actions: [{ type: "single", action: "move", x: 251, y: 110 }] }, 4000)
  await sleep(200)
  shot = await call({ type: "screenshot" }, 9000)
  if (shot?.arguments?.data) writeFileSync(join(SHOTS, `firefox-${tag}-active.png`), Buffer.from(shot.arguments.data, "base64"))
  await call({ type: "performMouse", actions: [{ type: "single", action: "up", x: 251, y: 110 }] }, 4000)
  sock.destroy()
  proc.kill()
}

/* ── WebKit probe: TCP open? then raw ws handshake ──────────── */
function tcpOpen(port) {
  return new Promise((res) => {
    const s = net.connect(port, "127.0.0.1")
    s.on("connect", () => {
      s.destroy()
      res(true)
    })
    s.on("error", () => {
      s.destroy()
      res(false)
    })
    setTimeout(() => res(false), 1500)
  })
}

async function wkProbe() {
  say("webkit tcp 9226:", await tcpOpen(9226))
  for (const url of ["ws://127.0.0.1:9226/", "ws://127.0.0.1:9226/devtools/page/1"]) {
    try {
      const cdp = await CDP.connect(url)
      say(`webkit ws ${url}: open`)
      await cdp.send("Page.enable")
      say(`webkit ws ${url}: Page.enable ok`)
      cdp.close()
      return cdp
    } catch (e) {
      say(`webkit ws ${url}:`, e.message)
    }
  }
  return null
}

/* ── run ────────────────────────────────────────────────────── */
const edge = spawn(EDGE, [
  "--headless=new",
  "--remote-debugging-port=9223",
  `--user-data-dir=${join(tmpdir(), "forma-sb-edge")}`,
  "--no-first-run",
  "--no-default-browser-check",
  "--disable-gpu",
  "about:blank",
])
const wk = spawn(WK, ["--remote-debugging-port=9226"])

const ws = await targetWs(9223)
say("edge endpoint:", ws ?? "none")
let cdp
if (ws) {
  try {
    cdp = await CDP.connect(ws)
    await flowCDP(cdp, "edge")
  } catch (e) {
    say(`edge CDP flow failed: ${e.message}`)
  } finally {
    cdp?.close()
  }
}
const wkCdp = await wkProbe()
if (wkCdp) {
  try {
    await flowCDP(wkCdp, "webkit")
  } catch (e) {
    say(`webkit flow failed: ${e.message}`)
  } finally {
    wkCdp.close()
  }
}
await ffSession("light", false)
await ffSession("dark", true)

say("shots:", SHOTS)
edge.kill()
wk.kill()
setTimeout(() => process.exit(0), 300)