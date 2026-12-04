#!/usr/bin/env python3
"""把 i18n/overrides/<lang>.json 深度合併進 i18n/<lang>.json（override 優先）。

為什麼需要這支（2026-12-04）：
    overrides 原本由 translate.py 的 finalize() 在翻譯後合併。2026-06-24 移除 OpenAI
    （commit ae35a86）時整支 translate.py 被刪，合併也跟著消失，但文件仍寫「改
    i18n/overrides/** → push → 上線」。結果之後只改 overrides 的修改都沒有進到
    i18n/<lang>.json，prerender 也就看不到。這支把合併補回來，純標準庫、可重跑。

行為：
    - 只在合併結果與現值不同時才寫檔（沒變就不動，避免無意義 diff）。
    - 輸出格式與既有檔一致：indent=2、ensure_ascii=False、結尾換行。
    - 單一 override 檔壞掉（JSON 錯）→ 印 GitHub ::warning::、跳過該語言，其他語言照常合併（不擋部署）。
    - override 對應的 i18n/<lang>.json 不存在 → 印警示、跳過。

用法：
    python3 .github/scripts/apply_i18n_overrides.py          # 合併並寫回
    python3 .github/scripts/apply_i18n_overrides.py --check  # 只檢查；有不一致就非零退出
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
I18N = ROOT / "i18n"
OVERRIDES = I18N / "overrides"


def deep_merge(base, override):
    if isinstance(base, dict) and isinstance(override, dict):
        merged = dict(base)
        for k, v in override.items():
            merged[k] = deep_merge(merged[k], v) if k in merged else v
        return merged
    return override


def dump(data) -> str:
    return json.dumps(data, ensure_ascii=False, indent=2) + "\n"


def main(argv) -> int:
    check = "--check" in argv
    drift, bad = [], []
    for ov in sorted(OVERRIDES.glob("*.json")):
        dst = I18N / ov.name
        if not dst.exists():
            print(f"::warning::{ov.relative_to(ROOT)}：找不到對應的 {dst.relative_to(ROOT)}，略過")
            bad.append(ov.name)
            continue
        try:
            override = json.loads(ov.read_text(encoding="utf-8"))
            current = json.loads(dst.read_text(encoding="utf-8"))
        except json.JSONDecodeError as e:
            print(f"::warning::{ov.name}：JSON 解析失敗（{e}），略過這個語言")
            bad.append(ov.name)
            continue
        merged = deep_merge(current, override)
        if merged == current:
            continue
        drift.append(ov.name)
        if check:
            print(f"✗ {dst.relative_to(ROOT)} 與 overrides 不一致")
        else:
            dst.write_text(dump(merged), encoding="utf-8")
            print(f"merged {ov.relative_to(ROOT)} → {dst.relative_to(ROOT)}")
    if check:
        if drift or bad:
            print(f"{len(drift)} 個語言與 overrides 不一致、{len(bad)} 個 override 無法處理")
            return 1
        print("✅ i18n/<lang>.json 與 i18n/overrides 全部一致")
        return 0
    print(f"合併完成：{len(drift)} 個語言有更新" + (f"，{len(bad)} 個略過" if bad else ""))
    return 0  # 壞掉的單一語言只警示，不擋其他語言上線


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
