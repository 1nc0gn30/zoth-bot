import http.server
import json
import os
import sys
import threading
import urllib.request

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
from server import ZothBotHandler, SECURITY_RINGS, DEFAULT_HARNESSES


def test_security_rings_and_harnesses_invariants():
    assert len(SECURITY_RINGS) == 4
    assert SECURITY_RINGS[0]["name"] == "SOVEREIGN"
    assert SECURITY_RINGS[0]["active"] is True
    assert len(DEFAULT_HARNESSES) == 4
    harness_ids = {h["id"] for h in DEFAULT_HARNESSES}
    assert {"hermes", "grok", "ollama", "copilot"} == harness_ids


def test_http_endpoints_health_status_rings_and_mcp():
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", 0), ZothBotHandler)
    port = httpd.server_port
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    try:
        with urllib.request.urlopen(f"http://127.0.0.1:{port}/health") as r:
            health = json.loads(r.read().decode())
            assert health["ok"] is True
            assert health["tool"] == "zoth-bot"
            assert health["open_access"] is True

        with urllib.request.urlopen(f"http://127.0.0.1:{port}/api/rings") as r:
            rings = json.loads(r.read().decode())
            assert rings["ok"] is True
            assert len(rings["rings"]) == 4

        with urllib.request.urlopen(f"http://127.0.0.1:{port}/api/mcp") as r:
            mcp = json.loads(r.read().decode())
            assert mcp["ok"] is True
            assert "mcp_servers" in mcp
    finally:
        httpd.shutdown()
        httpd.server_close()


def _spawn_guarded():
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", 0), ZothBotHandler)
    port = httpd.server_port
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd, port


def _get(port, path, headers=None):
    import urllib.error
    req = urllib.request.Request(f"http://127.0.0.1:{port}{path}", headers=headers or {})
    try:
        with urllib.request.urlopen(req, timeout=5) as r:
            return r.status, dict(r.headers), r.read()
    except urllib.error.HTTPError as e:
        return e.code, dict(e.headers), e.read()


def test_host_allowlist_blocks_evil_host():
    httpd, port = _spawn_guarded()
    try:
        code, _, _ = _get(port, "/health", {"Host": "evil.example.com"})
        assert code == 403
        code, _, _ = _get(port, "/api/rings", {"Host": "169.254.169.254"})
        assert code == 403
        code, _, _ = _get(port, "/", {"Host": "127.0.0.1:%d" % port})
        assert code == 200
    finally:
        httpd.shutdown()
        httpd.server_close()


def test_cors_echoes_loopback_only():
    httpd, port = _spawn_guarded()
    try:
        _, headers, _ = _get(port, "/health", {"Origin": "http://127.0.0.1:3000"})
        assert headers.get("Access-Control-Allow-Origin") == "http://127.0.0.1:3000"
        assert headers.get("Vary") == "Origin"
        _, headers, _ = _get(port, "/health", {"Origin": "https://evil.example.com"})
        assert "Access-Control-Allow-Origin" not in headers
        _, headers, _ = _get(port, "/health")
        assert "Access-Control-Allow-Origin" not in headers
    finally:
        httpd.shutdown()
        httpd.server_close()


def test_security_headers_and_neutral_banner():
    httpd, port = _spawn_guarded()
    try:
        with urllib.request.urlopen(f"http://127.0.0.1:{port}/health", timeout=5) as r:
            assert r.headers.get("X-Content-Type-Options") == "nosniff"
            assert r.headers.get("Referrer-Policy") == "no-referrer"
            assert "Python" not in r.headers.get("Server", "")
            assert "BaseHTTP" not in r.headers.get("Server", "")
    finally:
        httpd.shutdown()
        httpd.server_close()
