# ttc.py 용: 실제 배포처럼 글을 압축(gzip)해서 보내는 작은 서버. python3 gzsrv.py <폴더> <포트>
import gzip, http.server, os, sys
ROOT, PORT = sys.argv[1], int(sys.argv[2])
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def log_message(s, *a): pass
    def do_GET(s):
        p = s.translate_path(s.path.split('?')[0])
        if os.path.isdir(p): p = os.path.join(p, 'index.html')
        if os.path.isfile(p) and p.rsplit('.', 1)[-1] in ('html', 'js', 'json', 'css', 'svg') and 'gzip' in s.headers.get('Accept-Encoding', ''):
            b = gzip.compress(open(p, 'rb').read(), 6)
            s.send_response(200); s.send_header('Content-Type', s.guess_type(p)); s.send_header('Content-Encoding', 'gzip'); s.send_header('Content-Length', str(len(b))); s.end_headers(); s.wfile.write(b)
        else: super().do_GET()
http.server.ThreadingHTTPServer(('', PORT), H).serve_forever()
