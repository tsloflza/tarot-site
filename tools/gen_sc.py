#!/usr/bin/env python3
"""Regenerate sc.js (Traditional -> Simplified character map).
Run from the repo root after editing any Chinese text:
    pip install opencc-python-reimplemented && python tools/gen_sc.py
"""
import json, re
from opencc import OpenCC
text = "".join(open(f, encoding="utf-8").read() for f in ("app.js", "data.js"))
cc = OpenCC("t2s")
table = {c: cc.convert(c) for c in sorted(set(re.findall(r"[\u4e00-\u9fff]", text)))}
table = {k: v for k, v in table.items() if k != v}
table["著"] = "着"
open("sc.js", "w", encoding="utf-8").write("const SC=" + json.dumps(table, ensure_ascii=False) + ";\n")
