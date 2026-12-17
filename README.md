# Typst Libs

[公開サイト](https://nyayuta1060.github.io/MyTypstLibs/)

## ローカル確認

```sh
python3 -m http.server 8000
```

リポジトリのルートで実行し、http://localhost:8000/ を開きます。

## 配布データ

`data/libraries.json` の `versions` に配布版の `tag` または開発版の `commit` を登録します。配布版は GitHub Release の `<package>-<version>.tar.gz`、開発版はソースアーカイブ内の `dev/` を使います。先頭の版が既定です。

`assets/install.sh` は Linux / macOS 用のコピーコマンドに埋め込まれます。インストール先は [Typst のローカルパッケージディレクトリ](https://github.com/typst/packages#local-packages) です。

## GitHub Pages

`main` のルートから配信します。[Pages の設定](https://github.com/Nyayuta1060/MyTypstLibs/settings/pages)
