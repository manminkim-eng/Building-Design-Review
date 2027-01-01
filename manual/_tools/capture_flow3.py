# -*- coding: utf-8 -*-
"""도구 연계 3단계 매뉴얼 그림 — usage: python -X utf8 capture_flow3.py <루트(43·44·49 폴더)> <출력>
   가상 현장(만민 근린생활시설 신축공사 · 전북특별자치도 익산시 시험동 12-3)으로 49 「📤 계획 면적 보내기」(예제 A 층별 표) →
   43 · 44 「📐 계획 면적 받기」를 한 원점(같은 localStorage)에서 차례로 찍는다."""
import sys, os, json, threading, functools, http.server
from playwright.sync_api import sync_playwright
ROOT, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
U = f'http://127.0.0.1:{srv.server_address[1]}/'
PROJ, LOC = '만민 근린생활시설 신축공사', '전북특별자치도 익산시 시험동 12-3'
FRZ = "(()=>{const T=new Date(2026,11,18,9,30).getTime(),D=Date;window.Date=class extends D{constructor(...a){a.length?super(...a):super(T)}static now(){return T}}})()"
HIDE = 'html,body{scroll-behavior:auto!important}#toast,.toast,#mm-toast,#pwa-banner,#ios-guide-modal,#pwa-install-bar,.pwa-install-banner,.mm-install{display:none!important}.mm-hdr{position:static!important}'
META = {}; ERR = []
with sync_playwright() as p:
    b = p.chromium.launch(); cx = b.new_context(viewport=dict(width=1440, height=900), device_scale_factor=1.25, service_workers='block', locale='ko-KR', timezone_id='Asia/Seoul'); cx.add_init_script(FRZ)
    def page(n):
        g = cx.new_page(); g.on('pageerror', lambda e: ERR.append(f'{n}: {e}')); g.goto(U + n + '/index.html', wait_until='networkidle'); g.add_style_tag(content=HIDE); return g
    def shot(g, sid, marks):
        g.evaluate("document.activeElement&&document.activeElement.blur()"); g.wait_for_timeout(150)
        r = g.locator('.mm-flow-dlg').bounding_box(); c = {k: round(v) for k, v in dict(x=r['x'] - 16, y=r['y'] - 16, width=r['width'] + 32, height=r['height'] + 32).items()}
        f = os.path.join(OUT, sid); g.screenshot(path=f + '.png', clip=c); m = []
        for n, (sel, t, at) in enumerate(marks, 1):
            q = g.locator(sel).first.bounding_box(); x = q['x'] + (q['width'] + 4 if at is None else at if at >= 0 else q['width'] + at)
            m.append(dict(n=n, label=t, x=round(100 * (x - c['x']) / c['width'], 2), y=round(100 * (q['y'] - c['y']) / c['height'], 2), w=0, h=round(100 * q['height'] / c['height'], 2)))
        META[sid] = dict(w=c['width'], h=c['height'], marks=m)
    g = page('49'); g.evaluate("localStorage.clear()"); g.fill('#projectName', PROJ); g.fill('#siteLoc', LOC); g.click('.mm-flow-send'); g.wait_for_timeout(200); g.check('input[name="mm-flow-w"][value="1"]')
    shot(g, 'send49', [('.mm-flow-dlg .mm-flow-note', '사업명 · 위치 — 받는 쪽이 같은 현장인지 비교', -16), ('.mm-flow-dlg table tr:nth-child(2) th', '면적 · 층수 · 높이 — 받는 도구 표시', -16),
                       ('.mm-flow-dlg table tr:nth-child(7) th', '용도별 바닥면적 — 세부 용도는 받는 쪽에서 선택', -16), ('.mm-flow-ask', '공사 구분 — 증축 등은 44만 받음', 120), ('.mm-flow-ok', '「보내기」', None)])
    g.click('.mm-flow-ok'); g.wait_for_timeout(200); plan = g.evaluate("localStorage.getItem('MANMIN_PLAN_V1')")
    g = page('43'); g.evaluate("ROWS=[{u:'office',a:0,q1:0,q2:0}];renderRows();totalArea.value='';floorsAbove.value='';floorsBelow.value='';recalc()"); g.fill('#projectName', PROJ); g.fill('#siteLoc', LOC)
    g.click('[data-get=plan]'); g.wait_for_timeout(200); sels = g.locator('.mm-flow-dlg select')
    for i in range(sels.count()): sels.nth(i).select_option(index=1)
    shot(g, 'get43plan', [('.mm-flow-dlg .mm-flow-note', '49에서 보낸 현장 · 저장 시각', -16), ('.mm-flow-dlg tr:nth-child(3) th', '연면적 · 층수 · 높이', -16), ('.mm-flow-dlg select', '세부 용도를 골라야 체크됨', None),
                          ('.mm-flow-dlg table + .mm-flow-msg', '넘기지 않은 값 · 확인할 것', None), ('.mm-flow-ok', '「채우기」', None)])
    g = page('44'); g.fill('#projectName', PROJ); g.fill('#siteLoc', '전북특별자치도 익산시 시험동'); g.fill('#lotNo', '12-3번지'); g.select_option('#workType', '신축'); g.click('[data-get=plan]'); g.wait_for_timeout(200)
    shot(g, 'get44plan', [('.mm-flow-dlg .mm-flow-note', '49에서 보낸 현장 · 저장 시각', -16), ('.mm-flow-dlg tr:nth-child(3) th', '건축면적 · 용적률 산정용 연면적 · 연면적 · 층수 · 높이', -16),
                          ('.mm-flow-dlg tr:last-child th', '주용도 — 가장 넓은 용도(부속 주차 제외)', -16), ('.mm-flow-dlg table + .mm-flow-msg', '확인할 것', None), ('.mm-flow-ok', '「채우기」', None)])
    print('44', g.evaluate("document.querySelector('.mm-flow-dlg').innerText.slice(0,700)"))
    b.close()
json.dump(META, open(os.path.join(OUT, '_flow3.json'), 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)
print(json.dumps({k: [v['w'], v['h'], len(v['marks'])] for k, v in META.items()}, ensure_ascii=False), '오류', ERR, plan[:300])
