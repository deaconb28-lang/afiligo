"""Serve the exported site the way the host does: files first, then index.html for every route."""
import functools
import http.server
import threading
from pathlib import Path

DIST = Path(__file__).resolve().parents[2] / 'dist'


class Handler(http.server.SimpleHTTPRequestHandler):
    def send_head(self):
        if not Path(self.translate_path(self.path)).is_file():
            self.path = '/index.html'
        return super().send_head()

    def log_message(self, *_):
        pass


def serve(port=0):
    assert (DIST / 'index.html').exists(), 'Run "npm run build" first'
    server = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(Handler, directory=str(DIST)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return f'http://127.0.0.1:{server.server_port}'


if __name__ == '__main__':
    print(serve(8090), flush=True)
    threading.Event().wait()
