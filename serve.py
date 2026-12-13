"""
Local network development server for Secant-to-Tangent Explorer.
Listens on 0.0.0.0:8000 so it can be accessed from both this computer
and mobile devices (Android/iOS) on the same Wi-Fi network.
"""

import http.server
import socket
import socketserver
import os

PORT = 8000
HOST = "0.0.0.0"


def get_local_ip() -> str:
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(("8.8.8.8", 80))
            return s.getsockname()[0]
    except OSError:
        return "127.0.0.1"


def main():
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    local_ip = get_local_ip()

    class QuietHandler(http.server.SimpleHTTPRequestHandler):
        extensions_map = {
            **http.server.SimpleHTTPRequestHandler.extensions_map,
            ".js": "application/javascript; charset=utf-8",
            ".mjs": "application/javascript; charset=utf-8",
            ".css": "text/css; charset=utf-8",
            ".svg": "image/svg+xml",
            ".html": "text/html; charset=utf-8",
        }

    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer((HOST, PORT), QuietHandler) as httpd:
        print("=" * 60)
        print("Secant-to-Tangent: Interactive Derivative Explorer")
        print(f"Serving on {HOST}:{PORT}")
        print(f"Local computer URL : http://localhost:{PORT}")
        print(f"Phone / Wi-Fi URL  : http://{local_ip}:{PORT}")
        print("Press Ctrl+C to stop the server.")
        print("=" * 60)
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nServer stopped.")


if __name__ == "__main__":
    main()
