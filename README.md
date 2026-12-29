# PMA · 程序性记忆体 — 官网

PMA（Procedural Memory Agent，程序性记忆体）的官方展示站：
把一个风格，变成可以执行的东西。

- 纯静态站（HTML / CSS / 原生 JS），无构建步骤
- `assets/film.mp4`：62 秒官网版短片（是什么 → 怎么用 → 特点），120 BPM 配乐由本地 ACE-Step 1.5 生成、音效程序合成、9 句中文旁白（云扬播音音色，旁白出现时自动压低配乐）
- `assets/film-v4-preview.mp4`：3 分钟详细版（原理 + 对比），适合发社交平台
- 短片右上角「开启声音」可打开音频（默认静音，浏览器自动播放策略）
- `assets/shots/`：本地真实运行的 kiki 界面截图
- `assets/data.js`：53 个件的数据，由仓库 `data/units/*/meta.json`、`spec.yaml`、`check.json` 生成
- `assets/covers/`：件封面（来自仓库 `data/covers/`）

本地预览：

```bash
python -m http.server 8000
# http://127.0.0.1:8000/
```

出品：Singularity 团队（西华大学）· PMA · Procedural Memory Agent
