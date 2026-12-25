/* 테마 쌍 스크린샷 — 공통 디자인 시스템 검증용(의존성 0, 엣지 헤드리스 CDP).
   사용: node scripts/shot.mjs <url> <outDir> <prefix> [w] [h]
   라이트(.dark 제거) → 다크(.dark 추가) 순으로 한 장씩 저장.
   테마 프로바이더는 마운트 시 한 번 클래스를 박으므로 수동 토글이 유지된다. */
import { spawn } from "node:child_process"
import { mkdirSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

const [url, outDir, prefix, W = "1280", H = "900"] = process.argv.slice(2)
if (!url || !outDir || !prefix) {
  console.error("usage: node scripts/shot.mjs <url> <outDir> <prefix> [w] [h]")
  process.exit(1)
}
mkdirSync(outDir, { recursive: true })

const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
const PORT = Number(process.env.PROBE_PORT ?? 9333)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const say = (...a) => console.log(...a)

const edge = spawn(EDGE, [
  "--headless=new",
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${join(tmpdir(), "shot-" + prefix + "-" + Date.now())}`,
  `--window-size=${W},${H}`,
  "--hide-scrollbars=false",
  url,
], { stdio: "ignore" })

async function targetWs() {
  for (let i = 0; i < 40; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()
      const page = list.find((t) => t.type === "page" && t.url.startsWith("http"))
      if (page) return page.webSocketDebuggerUrl
    } catch {}
    await sleep(250)
  }
  throw new Error("no page target")
}

function connect(ws) {
  const sock = new WebSocket(ws)
  const pend = new Map()
  let id = 0
  sock.onmessage = (e) => {
    const m = JSON.parse(e.data)
    if (m.id && pend.has(m.id)) {
      const { res, rej } = pend.get(m.id)
      pend.delete(m.id)
      m.error ? rej(new Error(m.error.message)) : res(m.result)
    }
  }
  return new Promise((res, rej) => {
    sock.onopen = () =>
      res({
        send: (method, params = {}) =>
          new Promise((r2, j2) => {
            const i = ++id
            pend.set(i, { res: r2, rej: j2 })
            sock.send(JSON.stringify({ id: i, method, params }))
            setTimeout(() => pend.has(i) && (pend.delete(i), j2(new Error(method + " timeout"))), 15000)
          }),
        close: () => sock.close(),
      })
    sock.onerror = () => rej(new Error("ws error"))
    setTimeout(() => rej(new Error("ws open timeout")), 8000)
  })
}

const ws = await targetWs()
const cdp = await connect(ws)
await cdp.send("Page.enable")
/* 초기 내비게이션(실행 인자)이 켜지기 전에 닿을 수 있다 — 한 번 더 보낸다 */
await cdp.send("Page.navigate", { url })
await sleep(1200)
await cdp.send("Runtime.evaluate", {
  expression: "document.fonts.ready.then(() => true)",
  awaitPromise: true,
})
await sleep(300)

for (const [name, dark] of [["light", false], ["dark", true]]) {
  await cdp.send("Runtime.evaluate", {
    expression: `document.documentElement.classList.toggle("dark", ${dark});
      document.documentElement.style.colorScheme = ${dark} ? "dark" : "light";`,
  })
  await sleep(350)
  const { data } = await cdp.send("Page.captureScreenshot", { format: "png" })
  const file = join(outDir, `${prefix}-${name}.png`)
  writeFileSync(file, Buffer.from(data, "base64"))
  say("shot", file)
}

cdp.close()
edge.kill()