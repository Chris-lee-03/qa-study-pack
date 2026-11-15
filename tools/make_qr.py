"""生成「手机扫码打开」的二维码。

    python tools/make_qr.py            # 自动找局域网 IP
    python tools/make_qr.py 8000       # 指定端口

输出：项目根目录的 手机扫码打开.png，并打印手机该输入的网址。
"""

from __future__ import annotations

import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LIB = ROOT / "tools" / "_qrlib"
OUT = ROOT / "手机扫码打开.png"


def lan_ip() -> str:
    """取默认路由那块网卡的 IPv4，避开 VMware 虚拟网卡。"""
    ps = (
        "$i=(Get-NetRoute -DestinationPrefix '0.0.0.0/0' -ErrorAction SilentlyContinue | "
        "Sort-Object RouteMetric | Select-Object -First 1).InterfaceAlias; "
        "if ($i) { (Get-NetIPAddress -AddressFamily IPv4 -InterfaceAlias $i -ErrorAction SilentlyContinue | "
        "Select-Object -First 1).IPAddress }"
    )
    try:
        r = subprocess.run(["powershell", "-NoProfile", "-Command", ps], capture_output=True, text=True, timeout=20)
        ip = (r.stdout or "").strip()
        if ip:
            return ip
    except Exception:
        pass
    return "127.0.0.1"


def ensure_qrcode():
    try:
        import qrcode  # noqa: F401
        return qrcode
    except ImportError:
        pass
    print("第一次用，先装一个二维码库到 tools/_qrlib（不动系统 Python）…")
    subprocess.run([sys.executable, "-m", "pip", "install", "qrcode", "--target", str(LIB), "--quiet"], check=False)
    sys.path.insert(0, str(LIB))
    import qrcode  # noqa: F811
    return qrcode


def main() -> int:
    port = sys.argv[1] if len(sys.argv) > 1 else "8000"
    ip = lan_ip()
    url = f"http://{ip}:{port}/index.html"
    qrcode = ensure_qrcode()

    qr = qrcode.QRCode(box_size=10, border=3, error_correction=qrcode.constants.ERROR_CORRECT_M)
    qr.add_data(url)
    qr.make(fit=True)
    img = qr.make_image(fill_color="#1f2937", back_color="white")
    img.save(OUT)

    print("")
    print("  手机（同一个 Wi-Fi）Safari 打开：", url)
    print("  或者直接扫这个二维码：", OUT)
    print("")
    try:
        subprocess.Popen(["cmd", "/c", "start", "", str(OUT)], shell=False)
    except Exception:
        pass
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
