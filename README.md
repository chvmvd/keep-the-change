# つりはいらねー

所持金以内で、なるべくお釣りが出ない品目を探すゲーム。

[デモ動画（MP4・約38秒）](demo.mp4)

## 開発

環境構築はExpo公式ガイド（[iOS](https://docs.expo.dev/get-started/set-up-your-environment/?platform=ios&device=simulated&mode=development-build&buildEnv=local)／[Android](https://docs.expo.dev/get-started/set-up-your-environment/?platform=android&device=simulated&mode=development-build&buildEnv=local)）を参照してください。Node.jsは`.nvmrc`のバージョンを使用します。

初回は開発用アプリをビルドします。

```sh
npm ci
npm run prepare:data
npx expo run:ios
```

Androidでは`npx expo run:android`を実行します。

普段は`npx expo start`で開発用サーバーを起動し、`i`キーを押してアプリを開きます。Androidでは`a`キーを押します。

## ネイティブ設定の反映

ネイティブライブラリや設定の変更後は、対象のネイティブディレクトリを再生成してビルドします。

```sh
npx expo prebuild --clean
npx expo run:ios
```

Androidでは`npx expo run:android`を実行します。

## コードの整形・確認

```sh
npm run format
npm run format:check
npm run lint
npm run type-check
```

## 価格データ

`npm run prepare:data`で、東京都の[「東京の物価」2026年10月分](https://www.toukei.metro.tokyo.lg.jp/bukka/2026/bk26a1data.htm)の第7表から2026年9月の価格データを準備します。初回セットアップ時と、`data/`を削除した後に実行します。

CSVとアプリに同梱する`items.json`は、Gitの管理対象外の`data/`に保存します。取得済みのCSVは再利用します。
