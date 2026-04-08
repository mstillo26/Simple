const http = require('http');
const port = process.env.PORT || 3000;
const server = http.createServer((req, res) => {
  // Set the response HTTP header with a 200 OK status and plain text content type
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  // Send the response body "Hello World"
  res.end('Hello World!\n');
});
// Listen on all interfaces (0.0.0.0) for container compatibility
server.listen(port, '0.0.0.0', () => {
  console.log(`Server running on port ${port}`);
});
