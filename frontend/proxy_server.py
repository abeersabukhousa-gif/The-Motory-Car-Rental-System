
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError

GATEWAY = "http://localhost:8082"

class ProxyHandler(SimpleHTTPRequestHandler):

    def do_GET(self):
        self.handle_request()

    def do_POST(self):
        self.handle_request()

    def do_PUT(self):
        self.handle_request()

    def do_DELETE(self):
        self.handle_request()

    def handle_request(self):
        if not self.path.startswith("/api/"):
            return super().do_GET()

        length = int(self.headers.get("Content-Length", 0))
        body = self.rfile.read(length) if length else None

        headers = {
            key: value
            for key, value in self.headers.items()
            if key.lower() not in ("host", "connection", "content-length", "origin")
        }

        request = Request(
            GATEWAY + self.path,
            data=body,
            headers=headers,
            method=self.command
        )

        try:
            with urlopen(request, timeout=30) as response:
                self.send_response(response.status)

                for key, value in response.headers.items():
                    if key.lower() not in (
                        "transfer-encoding",
                        "connection",
                        "content-length"
                    ):
                        self.send_header(key, value)

                data = response.read()
                self.send_header("Content-Length", str(len(data)))
                self.end_headers()
                self.wfile.write(data)

        except HTTPError as error:
            data = error.read()
            self.send_response(error.code)
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)

        except (URLError, TimeoutError) as error:
            self.send_error(502, str(error))


server = ThreadingHTTPServer(("localhost", 5500), ProxyHandler)

print("TheMotory server running at http://localhost:5500")

server.serve_forever()

