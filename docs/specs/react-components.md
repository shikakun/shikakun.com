# Reactコンポーネントライブラリ（packages/react）

## 概要

`@shikakun/react`は、サイトで使うUIコンポーネントのライブラリ。振る舞いとアクセシビリティを持つ部品は[Base UI](https://base-ui.com)（`@base-ui/react`）を土台にし、見た目だけを持つ。スタイルはCSS Modules＋デザイントークンのCSS変数で実装する。React 19をpeer dependencyとし、GitHub Packagesへ公開される（[ci-cd.md](./ci-cd.md)）。

## ビルドと利用方法

- Viteのライブラリモード（ES形式）で、`src/`のモジュール構成を保ったまま部品ごとのファイルとして`dist/`へ出力する（`preserveModules`）。型宣言は`tsc --emitDeclarationOnly`で出力する。
- `package.json`の`dependencies`と`peerDependencies`に挙げたパッケージ（サブパスを含む）は外部扱いにし、`dist`に同梱しない。
- `sideEffects`は`**/*.css`だけを指定する。
- CSSは全部品のスタイルを結合した`dist/index.css`の1ファイルとして出力する。利用側はコンポーネントのimportに加えて`import '@shikakun/react/css'`が必要（`apps/web`では`Layout.astro`で読み込む）。

### exports

| 入口 | 内容 |
| --- | --- |
| `.` | 全コンポーネントと型 |
| `./button`・`./link-button`・`./navigation-menu`・`./overflow-navigation`・`./tabs`・`./text`・`./heading`・`./page-list`・`./formatted-date`・`./visually-hidden` | 各コンポーネント単体 |
| `./css` | 全部品のスタイル |

Astroのアイランド（`client:*`）として使う部品は、部品ごとの入口から読み込む。アイランドのJavaScriptにはimportしたモジュールが公開するものがすべて含まれるため、`.`から読み込むと全部品が含まれる。静的に描画する部品は`.`から読み込んでよい。

## 設計の決まり

- **部品の名前と構造**：Base UIを土台にした部品は、Base UIと同じ部品名・構造の複合コンポーネントにする。各部品はBase UIのpropsの型を継承し、受け取ったpropsをすべてBase UIへ渡す。refは普通のpropとして受け取る（`forwardRef`は使わない）。
- **要素の差し替え**：部品の組み合わせや要素の差し替えは、Base UIの`render`で行う。`render`にはReact要素しか渡せず、`.astro`や記事のMDXに書いた要素はReact要素にならないため、`render`による組み合わせは`.tsx`の中だけで行う。Astroや記事から使う`Text`・`Heading`・`VisuallyHidden`は、文字列で要素を選ぶ`as`を持つ。
- **状態のスタイル**：Base UIが付けるdata属性（`[data-disabled]`・`[data-popup-open]`・`[data-starting-style]`など）に当てる。
- **種類のスタイル**：`appearance`・`color`・`size`などの種類は、propsの値からCSS Modulesのクラスを選ぶ対応表（`as const satisfies Record<…>`）で表す。
- **`className`の合成**：Base UIの部品は`className`に状態を受け取る関数も渡せるため、内部のクラスとの合成は`src/utils/mergeClassName`で行う。
- **共有スタイル**：複数の部品が使うスタイル（`src/styles/`）は、TSXでimportしてクラスを当てる。別ファイルのクラスを`composes`で取り込むと、ViteがそのCSSを取り込んだ側にも複製して出力し、規則の重複と順序の変化が起きる。`composes`は同じファイルの中だけで使う。
- **CSSの順序**：`dist/index.css`の規則の順序はCSS Modulesのimport順で決まる。1つの部品の中でCSS Modulesを読み込む場所は1か所にまとめる（例：`Button`は`buttonClassNames.ts`だけが読み込む）。
- **強制カラーモード**：強制カラーモード（`forced-colors: active`）では`box-shadow`が消え、背景色はシステムの色に上書きされる。このため、境界や状態をこれらだけで示さない。outlinedの枠線は`border`で描き、その太さのぶん余白を減らして大きさを保つ。フォーカスリングは`outline`で描き、強制カラーモードでは`Highlight`の色にする。ポップアップは透明な`outline`を持たせ、強制カラーモードでだけ境界が描かれるようにする。tintedの面で示す現在地（`aria-current="page"`）は、強制カラーモードで下線を足す。`Tabs`の選択中を示す線は`border`で描く。

## コンポーネント

`src/index.ts`からエクスポートされるコンポーネント。

| コンポーネント | 内容 |
| --- | --- |
| `Button` | Base UIの`Button`にスタイルを当てた`<button>`。Base UIのprops（`disabled`・`focusableWhenDisabled`・`render`・`type`など）を受け取る。種類は`appearance`（text/outlined/tinted/filled、既定text）・`color`（primary/neutral/informative/negative、既定neutral）・`size`（s/m）・`shape`（square/circle/none）・`width`（auto/full/half/third）・`layout`（center/start/space-between）。中身は`leadingIcon`/`trailingIcon`付きのラベルか、`icon`だけ（このとき`aria-label`が必須）のどちらか。無効状態のスタイルは`[data-disabled]`に当てる。filledはホバー時に800、押下時に900へ背景を暗くし、白い文字のコントラストを保つ |
| `LinkButton` | `Button`と同じ見た目の`<a>`。`href`は必須で、種類と中身のpropsは`Button`と共通。`target="_blank"`のときは`rel`を指定しなければ`noopener noreferrer`を付ける。無効状態は持たない |
| `NavigationMenu` | Base UIの`NavigationMenu`にスタイルを当てた複合コンポーネント。`Root`・`Item`・`Link`・`Trigger`はBase UIのもの。`List`は項目の横並び、`Content`はポップアップ内の余白を持つ。`Popup`はBase UIの`Portal`・`Positioner`・`Popup`・`Viewport`をまとめ、`container`・`side`・`align`・`sideOffset`（既定4）を受け取る。開閉の表現は`[data-starting-style]`/`[data-ending-style]`での不透明度と拡大縮小 |
| `OverflowNavigation` | `NavigationMenu`を組み立てた水平ナビゲーション。`items`は`{ href, label, target?, isCurrent? }`。ResizeObserverと非表示のghost要素で各項目の幅を計測し、入りきらない項目を「もっと見る」ボタンのポップアップへ折りたたむ。ポップアップは自身の要素の中に出力するため、利用側のナビゲーションランドマークの中に入る。ホバーでは開閉しない（`onValueChange`で`trigger-hover`を取り消す）。現在の項目は`isCurrent`で`aria-current="page"`になる。計測前（`data-measured`がない間）は横スクロールで表示する。Root要素は`<div>`で、`<nav>`は利用側で用意する |
| `Tabs` | Base UIの`Tabs`にスタイルを当てた複合コンポーネント。`Root`はBase UIのもの。`List`はタブを横に並べて下に区切り線を引き、入りきらないときは横にスクロールする。選択中のタブの下には、Base UIの`Indicator`（`renderBeforeHydration`でハイドレーション前から位置を合わせる）で線を引き、`translate`と`width`のtransitionで移動させる（`prefers-reduced-motion: reduce`では動かさない）。`Tab`は文字だけで、ホバーと選択中で文字色を濃くする。`Header`は`List`とリンクなどの操作を横に並べる`<div>`で、区切り線を`List`の代わりに行の全幅に引く。`role="tablist"`にはタブしか置けないため、操作は`List`の外に置く。`Tab`と`Panel`は`Button`と同じフォーカスリングを持ち、非選択のパネルはBase UIが付ける`hidden`属性で隠れる |
| `Text` | タイポグラフィ。デザイントークンで定義した組み合わせから`fontSize`（2xs〜6xl/inherit、既定m）・`fontWeight`・`fontFamily`（sansSerif/monospace）・`lineHeight`（dense/normal/comfort。fontSizeとの組でクラスが決まる）・`kerning`・`lineClamp`を指定する。`as`で出力要素を選ぶ（既定span） |
| `Heading` | 見出し。`level`（1〜3）ごとに要素とタイポグラフィが決まる（1: h1/2xl/normal、2: h2/l/bold、3: h3/m/bold。行間はいずれもdense）。`word-break: keep-all`で、改行位置は子要素の`<wbr>`で決まる。`<wbr>`の挿入は呼び出し側で行う |
| `FormattedDate` | `YYYY`・`YYYY-MM`・`YYYY-MM-DD`・`YYYY-MM-DD HH:MM`形式の文字列を`<time>`で出力する。`format`で英語表記（既定。例：`Jun 25, 2026`）か数字の表記（例：`2026/06/25`）を選ぶ。英語表記の`<time>`には`lang="en"`を付ける。`開始/終了`の期間は、開始と終了をそれぞれ`<time>`にしてダッシュでつなぐ。`precision`（year/month/day）を指定すると表示だけをその細かさに丸め、`datetime`属性には元の値を出す。不正な値のときは何も描画しない |
| `PageList` | ページ一覧。タイトルと日付をリーダー（点線）でつなぐリスト。`titleLineClamp`で行数制限 |
| `VisuallyHidden` | 視覚的に隠しつつ支援技術には読ませるラッパー。`as`で出力要素を選ぶ（既定span） |

### 内部のモジュール

| モジュール | 内容 |
| --- | --- |
| `src/styles/interactive.module.css` | ホバー・押下時のオーバーレイとフォーカスリングの共有スタイル（`root`と`color*`）。`Button`・`LinkButton`・`PageList`・`Tabs`が使う |
| `src/utils/mergeClassName` | Base UIの`className`（文字列または状態を受け取る関数）に内部のクラスを合成する |
| `src/utils/formatDate` | `FormattedDate`の実体。日付文字列の検証と英語表記・数字の表記への整形。不正な値は空文字を返す |

## Storybookとテスト

- Storybook 11（`@storybook/react-vite`＋addon-docs・addon-vitest・addon-a11y）。storyは`src/**/*.stories.tsx`。`.storybook/preview.ts`で`@shikakun/design-tokens/css`を読み込む。`pnpm storybook`でポート6006。
- `vite.config.ts`でVitestの`projects`を`unit`と`storybook`に分けている。
- ユニットテスト（`unit`、`pnpm test`）はVitest（jsdom環境）。`getHeadingStyle`・`getTextClassNames`・`formatDate`に`*.test.ts`がある。
- ストーリーのテスト（`storybook`、`pnpm test-storybook`）は`@storybook/addon-vitest`で各storyをテストとして実行する。Vitestのブラウザモード（Playwright・chromium）で描画し、`play`関数も実行する。Storybookのビルドや配信は不要（[ci-cd.md](./ci-cd.md)）。
- `.storybook/preview.ts`で`a11y.test: 'error'`を指定しており、axeによるアクセシビリティ違反があるとテストが失敗する。axeの`aria-hidden-focus`ルールは、Base UIがポップアップの前後に置くフォーカスガード（`[data-base-ui-focus-guard]`。Tabキーでのフォーカス移動を開閉ボタンとポップアップの間でつなぐ要素）を対象から除く。
- `Design Tokens/Color`の`Palette`のstory（`src/design-tokens/Color.stories.tsx`）は、カラーパレットの一覧。読み込まれた`tokens.css`の`:root`から`--color-palette-*`を実行時に読み取り、色ごとに50〜950の段とhexを並べる。値をstoryに書き写さないので、パレットを変えてもページを直す必要はない。
- `OverflowNavigation`の`Narrow`のstoryは、`play`関数で、幅が足りないときに項目が「もっと見る」へ折りたたまれることと、開いたポップアップの中のリンクがコンポーネントの中に表示されることを確かめる。

## 関連ファイル

| ファイル | 役割 |
| --- | --- |
| `packages/react/src/index.ts` | 公開APIのエクスポート一覧 |
| `packages/react/src/components/` | 各コンポーネント（実装・CSS Modules・story） |
| `packages/react/src/styles/` | 複数の部品が使う共有スタイル |
| `packages/react/src/utils/` | 内部のユーティリティ |
| `packages/react/vite.config.ts` | ライブラリビルドとVitestの設定 |
| `packages/react/.storybook/preview.ts` | Storybookの共通設定（a11yテストの設定） |
| `packages/react/package.json` | exports・sideEffects・peerDependencies・publishConfig |
