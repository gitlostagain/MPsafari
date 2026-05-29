import http.server
import socketserver
import sys
import socket

PORT = 8080

class DualStackSimpleHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # Enable CORS for frontend assets if needed
        self.send_header('Access-Control-Allow-Origin', '*')
        super().end_headers()

if __name__ == '__main__':
    # Force unbuffered output
    sys.stdout.reconfigure(line_buffering=True)
    sys.stderr.reconfigure(line_buffering=True)
    
    # Try to support IPv6 and IPv4
    if socket.has_dualstack_ipv6():
        class DualStackServer(socketserver.TCPServer):
            address_family = socket.AF_INET6
            def server_bind(self):
                self.socket.setsockopt(socket.IPPROTO_IPV6, socket.IPV6_V6ONLY, 0)
                super().server_bind()
        ServerClass = DualStackServer
    else:
        class IPv4Server(socketserver.TCPServer):
            address_family = socket.AF_INET
        ServerClass = IPv4Server

    handler = DualStackSimpleHTTPRequestHandler
    with ServerClass(("", PORT), handler) as httpd:
        print(f"Serving HTTP on 0.0.0.0 port {PORT} (http://127.0.0.1:{PORT}/) ...", flush=True)
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nKeyboard interrupt received, exiting.", flush=True)
