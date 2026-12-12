# CI・デプロイ・パッケージ公開

GitHub Actionsのワークフローは`.github/workflows/`に3つある。

## CI（ci.yml）

`main`へのpushとPull requestで実行する。Node.jsはリポジトリ直下の`.node-version`（メジャーバージョンのみ指定）に従い、pnpmのキャッシュを使う。

| ジョブ | 内容 |
| --- | --- |
| `build` | `@shikakun/design-tokens`と`@shikakun/react`のビルド、Storybookのビルド（ビルドが通ることの確認）。成果物（`dist`）をartifactとして後続ジョブへ渡す |
| `typecheck` | buildのartifactを展開して`pnpm typecheck`（webは`astro check`のため、依存パッケージのdistが必要） |
| `web` | buildのartifactを展開して`@shikakun/web`をビルドし、`lint:html`で出力されたHTMLをmarkuplintで検査する（デプロイと同じビルドが通ることもここで確かめる） |
| `lint` | `pnpm lint`（Biome＋markuplint） |
| `test` | `pnpm test`＝ユニットテスト（Vitest）→e2eテスト（Playwright）。Playwrightのブラウザ（chromium）はキャッシュし、レポートをartifactに保存する |
| `storybook-test` | buildのartifactを展開し、Playwrightのブラウザ（chromium）を用意して`@shikakun/react`の`test-storybook`（`@storybook/addon-vitest`）を実行 |

Pull requestのCIでは非公開コンテンツリポジトリへアクセスしないため、コンテンツは空のままビルド・テストされる。

### e2eテスト

`playwright.config.ts`と`e2e/`。Desktop Chromeのみ。`webServer`として`pnpm --filter @shikakun/web dev`（ポート4321）を起動する。AstroはAIエージェントの環境を検知すると`astro dev`をバックグラウンドで常駐させ、起動したプロセス自体はすぐ終了するため、Playwrightがdevサーバーの終了を検知してテストが失敗する。これを避けるため`ASTRO_DEV_BACKGROUND=0`でフォアグラウンドに固定している。CIではworkers 1・retries 2。現状のテストは`e2e/accessibility.test.ts`で、トップページと記事ページ1件に対してaxe（`@axe-core/playwright`）を実行し、アクセシビリティ違反がゼロであることを検査する。

## デプロイ（deploy.yml）

トリガーは3つ。いずれも非公開コンテンツリポジトリの`main`の最新を取り込んでデプロイする。

1. `main`へのpush
2. 毎日15:00 UTC（＝0:00 JST）の定期実行
3. 手動（`workflow_dispatch`）

`concurrency: group: deploy`（`cancel-in-progress: false`）で同時実行を直列化する。手順：

1. `@shikakun/design-tokens`・`@shikakun/react`をビルド
2. Deploy key（secret `CONTENT_REPO_DEPLOY_KEY`）をssh-agentへ登録
3. `pnpm --filter @shikakun/web content:sync`を`CONTENT_REPO_URL=git@github.com:shikakun/shikakun.com-content.git`・`CONTENT_REF=main`・`CONTENT_REQUIRED='true'`で実行（取得失敗はエラー）
4. このリポジトリと、取り込んだコンテンツ（`apps/web/.content-cache`）のコミットの短いSHAを控える
5. `pnpm --filter @shikakun/web build`（`astro build`。この中でsitemap・feed.xmlも生成される）
6. `cloudflare/wrangler-action`で`deploy --config apps/web/wrangler.jsonc`を実行し、`apps/web/dist`をCloudflare Workersの静的アセットとしてデプロイ（Worker名`web`などの設定は`apps/web/wrangler.jsonc`に書く）。Workerのバージョンには、`--tag`にこのリポジトリのSHAを、`--message`に`code <SHA> / content <SHA> (<トリガー>)`を記録する

必要なsecrets：`CONTENT_REPO_DEPLOY_KEY`・`CLOUDFLARE_API_TOKEN`・`CLOUDFLARE_ACCOUNT_ID`。

ウェブサイトにはバージョン番号を付けず、リリースタグも作らない。コンテンツを毎日別のリポジトリから取り込むため、このリポジトリのタグだけでは本番の状態を再現できないからだ。どのデプロイがどのコードとコンテンツから作られたかは、Workerのバージョンに記録したSHAで追う。

### ロールバック

1. Cloudflareのダッシュボードか`wrangler rollback <version-id> --name web`で、戻したい時点のWorkerのバージョンへ切り替える。再ビルドしないので数秒で戻る。`<version-id>`は`wrangler versions list --name web`のメッセージから選ぶ
2. 次の定期デプロイ（0:00 JST）や`main`へのpushで`main`の最新が出し直されるため、それまでに`main`（または非公開コンテンツリポジトリ）で原因のコミットをrevertするか修正する

## パッケージ公開（publish.yml）

`main`へのpushで`changesets/action`を実行する。

- 未リリースのchangesetがあれば、バージョン更新のPull request（タイトル「Update package versions」）を作成・更新する。
- バージョン更新がmergeされると、`pnpm release`（全ビルド→`changeset publish`）でGitHub Packages（`npm.pkg.github.com`）へ公開し、`@shikakun/react@0.1.0`の形式でタグを打ち、GitHub Releasesを作成する。タグは手で打たない。

公開対象は`publishConfig`を持つ`@shikakun/design-tokens`と`@shikakun/react`（`apps/*`はprivate）。changesetsの設定は`.changeset/config.json`（`access: public`・`baseBranch: main`）。変更を入れる際は`pnpm changeset`でchangesetを追加する。

- 2つのパッケージは`fixed`で常に同じバージョンにそろえ、デザインシステムとして1つのバージョン番号で扱う。片方だけを変えたときも両方のバージョンが上がる
- `privatePackages`（`version: false`・`tag: false`）で、`apps/*`をバージョン更新とタグの対象から外す
- `format: false`で、`changeset version`が生成したCHANGELOGをchangesetsに整形させない。既定の`"auto"`では`biome.json`からBiomeが選ばれるが、pnpmでは`pnpm exec @biomejs/biome`（パッケージ名）を実行して失敗するため（[changesets/format#56](https://github.com/changesets/format/issues/56)）。生成されるCHANGELOGはそのままでもBiomeのチェックを通る。修正がリリースされたら`"auto"`に戻してよい

### ロールバック

公開済みのバージョンは取り消さない（unpublishしない）。利用側で依存を前のバージョンに戻し、問題のあるバージョンは`npm deprecate`で利用者に知らせる。修正はpatchの新しいバージョンとして公開する。

## 関連ファイル

| ファイル | 役割 |
| --- | --- |
| `.github/workflows/ci.yml` | ビルド・型チェック・lint・テスト・Storybookのテスト |
| `.github/workflows/deploy.yml` | Cloudflareへのデプロイ（push・定期・手動） |
| `.github/workflows/publish.yml` | changesetsによるバージョニングとGitHub Packagesへの公開 |
| `playwright.config.ts`・`e2e/` | e2eテスト |
| `.changeset/config.json` | changesetsの設定 |
