# 매뉴얼 생성 도구 (건축 설계검토)

| 파일 | 하는 일 |
|---|---|
| `build.sh <repo> <raw>` | 캡처 → WebP → HTML → PDF → 검증을 한 번에 |
| `capture_bdr.js` | 앱 화면 36장 캡처, 번호 표시점(`_marks.json`) · 예제 A · B · C와 입력 경고(NEG) 결과 기록(`_example.json`) (1440×900, 배율 1.25, 날짜 고정 2026-11-26). 쇼츠용 좁은 화면은 `MM_VW=720 MM_VH=1280 MM_DSF=2 MM_NOMOBILE=1` |
| `serve.js` | 로컬 서버 (Windows 실행판 — CDN 통과) · 포트 `MM_PORT`(기본 8923, capture · pdf 공통) |
| `gen_manual_bdr.py` · `manual_engine.py` | 매뉴얼 본문 → `manual/index.html` (예제 값은 `_example.json`에서 읽음) |
| `pdf_bdr.js` | A4 PDF |
| `verify_manual.py` | 그림 · 표시점 · 범례 수, 예제 값, 내부 링크, 법령 기준일, 앱 매뉴얼 단추 · SW 검사 |
| `audit_responsive.js` | 매뉴얼 좁은 화면 점검(360 · 390 · 480 · 760 · 1024px) |

환경 변수: `MM_PW`(playwright 모듈 경로) · `NODE` · `PY` · `MANUAL_DIR` · `MM_PORT`

이 PC(Windows) 실행 예:
`MM_PW=C:/Users/user/miniconda3/Lib/site-packages/playwright/driver/package NODE=/c/Users/user/miniconda3/Lib/site-packages/playwright/driver/node.exe bash build.sh ../.. <임시폴더>`

법령이 바뀌면 ① 앱 `index.html`의 엔진 · 근거 표기를 고치고 ② `gen_manual_bdr.py`의 4장 · 개정 메모를 고친 뒤 ③ `build.sh`를 다시 돌린다.
