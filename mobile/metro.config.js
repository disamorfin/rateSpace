const http = require("node:http");
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);
const enhanceMiddleware = config.server.enhanceMiddleware;
const apiTarget = new URL(process.env.API_PROXY_TARGET || 'http://127.0.0.1:8000');

// Development only: share Metro's HTTPS tunnel with the local FastAPI server.
config.server.enhanceMiddleware = (middleware, metroServer) => {
  const next = enhanceMiddleware
    ? enhanceMiddleware(middleware, metroServer)
    : middleware;

  return (req, res, nextMiddleware) => {
    if (!req.url.startsWith("/api/")) {
      return next(req, res, nextMiddleware);
    }

    const upstream = http.request(
      {
        hostname: apiTarget.hostname,
        port: apiTarget.port || 80,
        path: req.url.slice(4),
        method: req.method,
        headers: { ...req.headers, host: apiTarget.host },
      },
      (response) => {
        res.writeHead(response.statusCode, response.headers);
        response.pipe(res);
        response.on("error", () => res.destroy());
      }
    );

    upstream.setTimeout(15000, () => {
      upstream.destroy(new Error("API request timed out"));
    });
    upstream.on("error", () => {
      if (res.destroyed) return;
      if (res.headersSent) return res.destroy();
      res.writeHead(502, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ detail: "API is unavailable" }));
    });
    req.on("aborted", () => upstream.destroy());
    res.on("close", () => upstream.destroy());
    req.pipe(upstream);
  };
};

module.exports = config;
