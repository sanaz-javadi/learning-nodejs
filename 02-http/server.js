import http from "node:http";

const server = http.createServer((req, res) => {
  if (req.url === "/") {
    res.setHeader("Content-Type", "application/json");
    res.end("welcome");
    return;
  }

  if (req.url === "/about") {
    res.end("About");
    return;
  }

  if (req.url === "/users") {
    res.end("Users");
    return;
  }

  res.statusCode = 404;
  res.end("Not Found");
});

server.listen(3000);
