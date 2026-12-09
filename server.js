const http = require("node:http");
const next = require("next");

async function start() {
  const app = next({ dev: process.env.NODE_ENV !== "production" });
  await app.prepare();
  const port = Number(process.env.PORT || 3011);
  http.createServer(app.getRequestHandler()).listen(port, process.env.HOST, () => {
    console.log(`Ready on port ${port}`);
  });
}

start().catch(() => {
  console.error("Unable to start the news server");
  process.exitCode = 1;
});
