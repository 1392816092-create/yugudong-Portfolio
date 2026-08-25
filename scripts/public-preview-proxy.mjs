import http from "node:http"

const host = "127.0.0.1"
const port = Number(process.env.PUBLIC_PREVIEW_PORT || 3001)
const upstreamPort = Number(process.env.PORT || 3000)

const server = http.createServer((request, response) => {
  const method = request.method || "GET"
  const pathname = new URL(request.url || "/", `http://${host}`).pathname
  const blocksAdmin =
    pathname === "/admin" ||
    pathname.startsWith("/admin/") ||
    pathname === "/api/admin" ||
    pathname.startsWith("/api/admin/")
  const blocksWrite = method !== "GET" && method !== "HEAD"

  if (blocksAdmin || blocksWrite) {
    response.writeHead(blocksAdmin ? 404 : 405, {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    })
    response.end("This temporary public preview is read-only.")
    return
  }

  const proxyRequest = http.request(
    {
      hostname: host,
      port: upstreamPort,
      path: request.url,
      method,
      headers: {
        ...request.headers,
        host: `${host}:${upstreamPort}`,
      },
    },
    (proxyResponse) => {
      response.writeHead(proxyResponse.statusCode || 502, proxyResponse.headers)
      proxyResponse.pipe(response)
    },
  )

  proxyRequest.on("error", (error) => {
    console.error(error)
    if (!response.headersSent) {
      response.writeHead(502, { "Content-Type": "text/plain; charset=utf-8" })
    }
    response.end("The local portfolio server is unavailable.")
  })
  request.pipe(proxyRequest)
})

server.listen(port, host, () => {
  console.log(`Read-only public preview proxy: http://${host}:${port}`)
})
