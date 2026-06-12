# Nyayuta Typst Libs

Nyayuta による自作 Typst ライブラリ集の入口になる静的ポータルです。GitHub Pages では `index.html` を公開し、ライブラリごとの詳細情報は各 repo の `docs/` を正本にします。

## Files

- `index.html`: GitHub Pages 用の入口
- `assets/styles.css`: サイトの見た目
- `assets/main.js`: 検索、絞り込み、比較表の生成
- `data/libraries.json`: ライブラリ一覧のデータ

## Local Preview

ブラウザで `index.html` を直接開くと `fetch` が制限される場合があります。ローカル確認では簡易サーバーを使います。

```sh
python3 -m http.server 8000 --directory LibCatalog
```
