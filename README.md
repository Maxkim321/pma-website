# PMA · 程序性记忆体 — 官网

PMA（Procedural Memory Agent，程序性记忆体）的官方展示站：
把一个风格，变成可以执行的东西。

- 纯静态站（HTML / CSS / 原生 JS），无构建步骤
- `assets/film.mp4`：27 秒短片（300 张真实样例 × 15 风格、14 根轴淘汰、69.4% vs R²≈1%），120 BPM 配乐由本地 ACE-Step 1.5 生成、音效程序合成、旁白为 7 句中文解说（云扬播音音色，按画面时间窗逐句对齐，旁白出现时自动压低配乐）；画面按节拍重剪
- 短片右上角「开启声音」可打开音频（默认静音，浏览器自动播放策略）
- `assets/shots/`：本地真实运行的 kiki 界面截图
- `assets/data.js`：53 个件的数据，由仓库 `data/units/*/meta.json`、`spec.yaml`、`check.json` 生成
- `assets/covers/`：件封面（来自仓库 `data/covers/`）

本地预览：

```bash
python -m http.server 8000
# http://127.0.0.1:8000/
```

数据来源：PMA 仓库（西华大学计算机与软件工程学院 2023 级本科毕业设计）。
