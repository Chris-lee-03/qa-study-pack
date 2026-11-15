"""模仿 Cloudflare Pages 的静态托管行为，专门用来复现线上才会出现的问题。

和 Python 自带的 http.server 的差别：
  * `/`            → 200，返回 index.html
  * `/index.html`  → 308 永久跳转到 `/`（Pages 就是这么干的）
  * 其他路径       → 正常返回或 404

用法：python tools/serve_like_pages.py [端口]
"""

from __future__ import annotations

import http.server
import os
import sys
import urllib.parse
from pathlib import Path

WEB = Path(__file__).resolve().parents[1] / "web"


class PagesLike(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(WEB), **kwargs)

    def _redirected(self) -> bool:
        path = urllib.parse.urlparse(self.path).path
        if path == "/index.html":
            self.send_response(308)
            self.send_header("Location", "/")
            self.send_header("Content-Length", "0")
            self.end_headers()
            return True
        return False

    def do_GET(self):  # noqa: N802
        if self._redirected():
            return
        super().do_GET()

    def do_HEAD(self):  # noqa: N802
        if self._redirected():
            return
        super().do_HEAD()

    def log_message(self, fmt, *args):  # 安静点
        if os.environ.get("PAGES_LOG"):
            super().log_message(fmt, *args)


def main() -> int:
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8010
    with http.server.ThreadingHTTPServer(("127.0.0.1", port), PagesLike) as httpd:
        print(f"Pages-like 服务在 http://127.0.0.1:{port}/ （/index.html 会 308 跳到 /）")
        httpd.serve_forever()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
