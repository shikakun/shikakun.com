# サイト本体（apps/web）

## 概要

`apps/web`は https://shikakun.com を生成するAstroアプリケーション。`output: 'static'`で静的生成し、アダプタは使わない。生成した`dist`をCloudflare Workersの静的アセットとして配信する（`wrangler.jsonc`。デプロイは[ci-cd.md](./ci-cd.md)）。`/_astro/*`を長期キャッシュさせる`Cache-Control`は`public/_headers`で指定する。

Astro統合として`@astrojs/mdx`・`@astrojs/react`・`@astrojs/sitemap`に加え、自前の`contentWatchIntegration`（[content-sync.md](./content-sync.md)）と`feedIntegration`（[feed.md](./feed.md)）を登録している（`astro.config.ts`）。

## ルーティング

| パス | ソース | 内容 |
| --- | --- | --- |
| `/` | `src/pages/index.astro` | `listed: false`を除く全ページを日付降順で一覧表示 |
| `/[slug]` | `src/pages/[slug].astro` | 記事ページとタグページの両方を生成（後述） |
| `/llms.txt` | `src/pages/llms.txt.ts` | `listed: false`を除く全ページの一覧をMarkdown形式のプレーンテキストで出力 |
| `/feed-data.json` | `src/pages/feed-data.json.ts` | RSS生成用の中間データ。ビルド後に削除され公開サイトには残らない |
| `/feed.xml` | `scripts/feed-integration.mjs` | 全文RSS。Astroのルートではなくビルド後フックが直接書き出す |
| `/sitemap-index.xml` | `@astrojs/sitemap` | サイトマップ。`public/robots.txt`から参照される |

`/[slug]`の`getStaticPaths`は次の2種類のパスを返す。

1. **記事ページ**：`pages`コレクションの全エントリー。`ArticlePage.astro`で描画する。
2. **タグページ**：全ページの`tags`の和集合から生成。`TagPage.astro`で、そのタグを持つページを日付降順で一覧表示する。

記事のslugとタグ名は同じパス空間（`/[slug]`）を共有する。

### 日付の扱い

一覧の表示・ソートには`displayDate`（文字列）を優先し、無ければ`date`の`YYYY-MM-DD`を使う。ソートはこの文字列の辞書順（降順）。

## コンテンツコレクション

`src/content.config.ts`で2つのコレクションを定義する。エントリーの実体は非公開リポジトリからsyncされる（[content-sync.md](./content-sync.md)）。

### pages（`src/content/pages/**/*.{md,mdx}`）

ファイル名（拡張子を除く）がそのままid＝URLのslugになる。frontmatterのスキーマと各フィールドの効果：

| フィールド | 型 | 効果 |
| --- | --- | --- |
| `title` | string（必須） | ページタイトル。`<title>`・OGP・一覧・OG画像生成に使う |
| `description` | string | meta description・OGP・RSSのdescription。無ければ本文冒頭から自動抽出（後述） |
| `date` | date | 公開日。一覧の表示・ソート、RSSの`pubDate`、`article:published_time`のフォールバック |
| `displayDate` | string | 一覧での表示・ソートで`date`より優先される表示用文字列 |
| `publishedAt` | date | `article:published_time`（無ければ`date`を使う） |
| `updatedAt` | date | `article:modified_time` |
| `tags` | string[] | kebab-caseのslugのみ許可（zodのregexで検証）。記事フッターのタグリンクと`article:tag`になる |
| `listed` | boolean | `false`でトップの一覧・`/llms.txt`・RSSから除外する。ページ自体は生成される |
| `prose` | boolean | `false`で本文を`Prose`コンポーネントで包まない（記事タイポグラフィを適用しない） |
| `header` | boolean | `false`でページ上部の`PageHeader`（`<h1>`）を出力しない |

### tags（`src/content/tags/**/*.yaml`）

タグのメタ情報。`title`（必須）と`description`を持ち、タグページの見出し・説明・記事フッターのタグボタンのラベルに使う。tagsコレクションに無いタグでもタグページは生成され、その場合はslugがそのまま表示される。

## レイアウトとメタ情報

`src/layouts/Layout.astro`が全ページ共通のHTML骨格を出力する。

- **タイトル**：ホームは`shikakun`、それ以外は`{title} — shikakun`。
- **メタ**：description・canonical・OGP一式（`og:image`のwidth/height/type/altを含む）・Twitterカード（`summary_large_image`）・記事では`article:published_time`/`modified_time`/`tag`。
- **favicon**：`favicon.ico`（`public/`）とPNG各サイズ・apple-touch-icon（`src/assets/`）。
- **RSS**：`<link rel="alternate" type="application/rss+xml" href="/feed.xml">`。
- **Google Analytics**：本番ビルド（`import.meta.env.PROD`）かつ`GA_MEASUREMENT_ID`があるときのみgtag.jsを読み込む。
- **ナビゲーション**：`SiteNavigation`をページ上部と下部の2箇所に置く。
- **壁紙**：画面幅が64remを超えると右端から徐々に現れ、90rem以上で本文の右の余白の全体に広がる。`primary-100`の下地に網点の画像（`src/assets/paper.webp`）を敷き、白から透明へのグラデーションを重ねる。網点の色は`primary-600`の不透明度22%を画像に焼き込んでいるため、`primary-600`を変えたら画像も作り直す。印刷時と強制カラーモードでは表示しない。
- **スタイルの読み込み順**：`@shikakun/design-tokens/css`→`@shikakun/react/css`→`src/styles/global.css`→`src/styles/bracket-syntax.css`。各コンポーネントのCSS Modulesはその後に続き、`Prose`のスタイルは`Prose`を使うページでだけ別ファイルとして読み込まれる。

サイト定数は`src/consts.ts`（`SITE_TITLE`・`SITE_DESCRIPTION`・`SITE_LANG: 'ja'`・`SITE_REGION: 'JP'`・`SITE_X_ID`・`GA_MEASUREMENT_ID`）。

### descriptionの解決順

1. frontmatterの`description`
2. 本文冒頭からの自動抽出：`src/lib/excerpt.ts`の`extractExcerpt`。コードブロック・MDXのimport/export行・タグ・画像・Markdown記法を除去した最初の非空段落を、句点（。！？）境界で110文字以内に整形する
3. サイト既定の`SITE_DESCRIPTION`

この解決はページのmeta・OGP・RSSで共通。

### OG画像の解決

ページ個別の`src/assets/pages/<slug>/og.png`を`import.meta.glob`で収集し、あればそれを、無ければサイト共通の`src/assets/og.png`を使う。個別画像の生成は[og-image.md](./og-image.md)を参照。

## コンポーネント

`src/components/`のコンポーネント。UI部品の多くは`@shikakun/react`（[react-components.md](./react-components.md)）を使う。

| コンポーネント | 役割 |
| --- | --- |
| `ArticlePage.astro` | 記事ページ本体。`<article>`内に`PageHeader`（`header: false`で省略）・本文（`prose: false`でなければ`Prose`で包む）・`<footer>`（日付と`LinkButton`のタグボタン）を出力 |
| `Prose.astro` | 記事本文用のタイポグラフィスタイルを与えるラッパー（`<div>`）。Markdownが生成する見出し・リスト・コードブロック・GFMの脚注などのスタイルを`Prose.module.css`に持つ。記事のMDXからは`../../components/Prose.astro`で読み込む |
| `TagPage.astro` | タグページ。タグのメタ情報を見出しにし、該当ページを`PageList`で一覧表示 |
| `PageHeader.astro` | `<h1>`（`Heading`）と説明文のヘッダー。タイトルはBudouX（`src/lib/budoux.ts`のパーサー）で分節し、分節の境界に`<wbr>`を挟んで`Heading`へ渡す |
| `PageListContainer.astro` | 一覧の余白を整えるラッパー |
| `SiteNavigation.astro` | サイトナビゲーション。`<nav aria-label>`の中にホームへのアイコンリンクと`OverflowNavigation`（`@shikakun/react/overflow-navigation`から読み込み、`client:load`）を置く。項目（Home・Poetry・Note・Podcast・Link・Manzai）はこのファイルにハードコードされ、現在のパスから`isCurrent`を判定して渡す |
| `LinkList.astro` | 外部プロフィール（SNS・音楽サービスなど）への`LinkButton`の一覧。リンク先はこのファイルにハードコード |
| `ArticleButton.tsx` | MDX本文内で使うリンクボタン（`LinkButton`）。`http(s)`始まりなら外部リンク扱いで`target="_blank"`とアイコンを切り替える |
| `BananaEpisodeList.astro` | PodcastのRSS（anchor.fm）をビルド時にfetchし、最新6件のエピソードをタイトル・日付・分数（秒は20秒未満で切り捨て、以上で切り上げ）で一覧表示。取得失敗時は代替メッセージを出す |

## グローバルスタイル

`src/styles/global.css`は「マテリアル・オネスティ（素材に対して正直）」の方針のもと、ユーザーエージェントの挙動を尊重しつつ日本語組版向けの調整を行う。`text-spacing-trim`・`text-autospace`・`line-break: strict`・`hanging-punctuation`・和文の`font-kerning: none`・和文`em`の太字化などを`:root`や言語セレクタで指定する。

`src/styles/bracket-syntax.css`は角括弧構文が生成する要素のスタイル（[markdown-pipeline.md](./markdown-pipeline.md)）。

選択範囲（`::selection`）は`primary-200`の背景に`primary-950`の文字。背景だけを変えると、`primary-700`（ナビゲーション、コードの予約語）や`neutral-700`（日付、キャプション）の文字が4.5:1を下回るため、文字色も指定する。

## 配色

デザイントークン（[design-tokens.md](./design-tokens.md)）のセマンティックカラーを、次の役割で使い分ける。文字は墨（ティールを含んだ暗い色）で組み、鮮やかなティールはリンクやナビゲーションなど操作できるものに限る。

| 役割 | トークン | 白に対するコントラスト | 使う場所 |
| --- | --- | --- | --- |
| 墨 | `primary-900` | 10.75:1 | 全体の文字色（`Layout`）。本文、見出し、ページタイトル、`PageList`のタイトル |
| 差し色 | `primary-700` | 5.14:1 | 本文中のリンクの下線、ナビゲーション、コードの予約語・定数 |
| 補助の文字 | `neutral-700` | 5.31:1 | 日付（`PageList`・記事末尾）、キャプション、コードのコメント |
| 面 | `primary-100`・`neutral-100` | — | 操作できるもののホバーや`tinted`・コード（ブロックとインライン） |
| 罫 | `neutral-400`・`neutral-300` | — | 構造の罫（表の見出しの下、区切り線）・繰り返しの罫（表の行、定義リスト、脚注の上、リーダー線） |

- **本文中のリンクは下線で示す**：文字色は指定せず、周りの文字の色を継承する（本文では900、キャプションでは`neutral-700`）。リンクであることは`primary-700`の下線で示し、色だけに頼らない。ホバーで下線が太くなり、押下で文字が950になる。
- **状態の変化は暗くする方向にそろえる**：`PageList`はホバーで`primary-100`の面だけが変わり、押下で文字が950になる。
- **本文中のリンクの対象**：`Prose`のリンクの配色は、classを持たない素のリンクと脚注の戻りリンク（`[data-footnote-backref]`）に当てる。`LinkButton`などclassを持つ部品のリンクは、部品側の配色のまま。
- **コードブロック**：Shikiのテーマを`css-variables`にし、`Prose.module.css`で`--astro-code-*`にトークンを割り当てる。地の文字は`neutral-950`、予約語・定数は`primary-700`、文字列は`primary-800`、コメントは`neutral-700`。色相はティールひとつに絞り、明度の差で区別する。いずれも背景の`neutral-100`に対して4.5:1以上。

## その他の実装メモ

- パスエイリアス`~/*`は`src/*`を指す（`tsconfig.json`）。
- `astro.config.ts`の`vite.optimizeDeps.include`と`resolve.dedupe`は、開発サーバー初回アクセス時にReactが「Invalid hook call」で壊れる不具合への対処。Viteの依存最適化のやり直しでReactの実体が二重になることを防ぐ（詳細はソースコメント）。
- ユニットテストはVitest（`pnpm --filter @shikakun/web test`）。`src/lib/`配下の`*.test.ts`が対象。
