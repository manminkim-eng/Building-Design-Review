# -*- coding: utf-8 -*-
"""매뉴얼 검사 — usage: python verify_manual.py <repoDir>
   ① 그림 파일·표시점(0~100%) ② 범례 수 = 표시점 수 ③ 예제 결과(_example.json)가 본문에 있음 ④ 내부 링크 ⑤ 앱 매뉴얼 단추 · SW (설계검토판)"""
import sys, os, re, json
repo = sys.argv[1]; M = os.path.join(repo, 'manual'); ok = True
def chk(name, cond, info=''):
    global ok; ok &= bool(cond); print(('✓' if cond else '✗'), name, info)
def n(v):
    return f'{round(float(v), 2):,.2f}'.rstrip('0').rstrip('.')
h = open(os.path.join(M, 'index.html'), encoding='utf-8').read()
marks = json.load(open(os.path.join(M, 'images', '_marks.json'), encoding='utf-8'))
ex = json.load(open(os.path.join(M, '_tools', '_example.json'), encoding='utf-8'))
figs = re.findall(r'<figure class="shot[^"]*" id="fig-([^"]+)">(.*?)</figure>', h, re.S)
chk('그림 수 = 캡처 수', len(figs) == len(marks), f'{len(figs)}/{len(marks)}')
chk('그림 파일 존재', all(os.path.exists(os.path.join(M, 'images', k + '.webp')) for k in marks))
out = [f'{k}:{m["label"]}' for k, v in marks.items() for m in v['marks'] if 'x' not in m or m['x'] < 0 or m['y'] < 0 or m['x'] + m['w'] > 100.5 or m['y'] + m['h'] > 100.5]
chk('표시점이 이미지 안', not out, str(out[:5]))
bad = [sid for sid, body in figs if body.count('<li><b>') and body.count('<li><b>') != len(marks[sid]['marks'])]
nolegend = [sid for sid, body in figs if not body.count('<li><b>') and marks[sid]['marks']]
chk('범례 수 = 표시점 수', not bad and not nolegend, str(bad + nolegend))
A, B, C = ex['A'], ex['B'], ex['C']
need = [n(A['A']['gfa']), n(A['A']['bcr']), n(A['A']['far']), n(B['A']['gfa']), n(C['A']['gfa']), n(A['A']['height'])]
miss = [x for x in need if x not in h]
chk('예제 수치가 본문에 있음', not miss, str(miss))
chk('예제 A', A['A']['gfa'] == 4600 and A['L']['elev']['need'] == 1 and A['E']['need2'] == 'Y' and not A['L']['em']['hi'])
chk('예제 B', B['L']['elev']['need'] == 4 and B['L']['elev']['ok'] and B['L']['em']['need'] == 1 and any(s['fl'] == 12 and s['k'] == '특별' for s in B['E']['st']))
chk('예제 C', C['L']['elev']['need'] == 3 and any(o['fl'] == 16 and o['walk'] == 40 for o in C['E']['out']) and C['E']['refuge']['st'] == 'Y')
chk('입력 경고 예제', ex['NEG']['info']['warn'].count('입력 확인') >= 4)
ids = set(re.findall(r'id="([^"]+)"', h)); links = set(re.findall(r'href="#([^"]+)"', h))
chk('내부 링크', links <= ids, str(sorted(links - ids)[:5]))
chk('매뉴얼 — 법령 기준', '2026.11.12. 시행' in h and '2026.10.6. 시행' in h and '2026.8.24. 시행' in h and '2027.4.7.' in h)
app = open(os.path.join(repo, 'index.html'), encoding='utf-8').read()
chk('앱 — 매뉴얼 단추', 'class="tb tb-manual"' in app and 'Building-Design-Review/manual/' in app and '매뉴얼은 인터넷 연결 시 열립니다' in app)
sw = open(os.path.join(repo, 'sw.js'), encoding='utf-8').read()
chk('SW — 매뉴얼 프리캐시 안 함', "'./manual" not in sw and '"./manual' not in sw and re.search(r'bdr-v6\.1\.\d+', sw) is not None)
sys.exit(0 if ok else 1)
