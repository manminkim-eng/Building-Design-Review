# -*- coding: utf-8 -*-
"""MM-FLOW v1.7 「📐 88 안 받기」 매뉴얼 그림 — usage: python -X utf8 capture_flow7.py <49 판 폴더> <출력>. 가상 현장만 쓴다."""
import sys, os, json, threading, functools, http.server
from playwright.sync_api import sync_playwright
ROOT, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
U = f'http://127.0.0.1:{srv.server_address[1]}/'
PLAN = dict(v=1, saved='2027-01-01T09:20:00+09:00', proj='만민 근린생활시설 신축공사', loc='충청남도 논산시 시험동 12-3', uses=[dict(u='neigh2', a=300), dict(u='apt', a=800)], park=0, balc=0, bldg=400, gfa=1100, far=1100, fa=3, fb=0, h=10.5, site=700, w=1, units=[dict(u='apt', a=59.5, n=10)],
            fl=[dict(f=1, u='neigh2', a=300, r=250, h=4.5), dict(f=2, u='apt', a=400, r=330, h=3), dict(f=3, u='apt', a=400, r=330, h=3)]); PLAN['from'] = 'Mass-Feasibility'
FRZ = "(()=>{const T=new Date(2027,0,1,9,30).getTime(),D=Date;window.Date=class extends D{constructor(...a){a.length?super(...a):super(T)}static now(){return T}}})()"
HIDE = 'html,body{scroll-behavior:auto!important}#toast,.toast,#mm-toast,#pwa-banner,#ios-guide-modal,#pwa-install-bar,.pwa-install-banner,.mm-install{display:none!important}.mm-hdr{position:static!important}'
ERR = []
with sync_playwright() as p:
    b = p.chromium.launch(); cx = b.new_context(viewport=dict(width=1440, height=1000), device_scale_factor=1.25, service_workers='block', locale='ko-KR', timezone_id='Asia/Seoul'); cx.add_init_script(FRZ)
    g = cx.new_page(); g.on('pageerror', lambda e: ERR.append(str(e))); g.goto(U + 'index.html', wait_until='networkidle'); g.evaluate("v=>{localStorage.clear();localStorage.setItem('MANMIN_PLAN_V1',v)}", json.dumps(PLAN, ensure_ascii=False)); g.reload(wait_until='networkidle'); g.add_style_tag(content=HIDE)
    g.click('[data-get=plan]'); g.wait_for_timeout(300); g.evaluate("document.activeElement&&document.activeElement.blur()")
    r = g.locator('.mm-flow-dlg').bounding_box(); c = {k: round(v) for k, v in dict(x=r['x'] - 16, y=max(0, r['y'] - 10), width=r['width'] + 32, height=min(1000, r['height'] + 20)).items()}; g.screenshot(path=os.path.join(OUT, 's43_flow_88.png'), clip=c); m = []
    for n, (sel, t, at) in enumerate([('.mm-flow-dlg .mm-flow-note', '88에서 보낸 현장 · 저장 시각', -16), ('.mm-flow-dlg tr:has-text("수평투영면적")', '대지면적 — 예제 값이 있으면 직접 체크', -16), ('.mm-flow-dlg tr:has-text("층별 표")', '층별 표 · 건축면적 · 층고 — 한 묶음', -16), ('.mm-flow-dlg :text("거실면적 칸에는")', '받은 뒤 직접 확인할 것', -16), ('.mm-flow-ok', '「채우기」', None)], 1):
        q = g.locator(sel).first.bounding_box(); x = q['x'] + (q['width'] + 4 if at is None else q['width'] + at)
        m.append(dict(n=n, label=t, x=round(100 * (x - c['x']) / c['width'], 2), y=round(100 * (q['y'] - c['y']) / c['height'], 2), w=0, h=round(100 * q['height'] / c['height'], 2)))
    json.dump({'s43_flow_88': dict(w=c['width'], h=c['height'], marks=m)}, open(os.path.join(OUT, '_flow7.json'), 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1); b.close()
print('오류', ERR)
