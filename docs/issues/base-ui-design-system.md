# デザインシステムのUIコンポーネントをBase UIをベースに作り直す

- 状態：完了（現状の仕様は[react-components.md](../specs/react-components.md)・[website.md](../specs/website.md)を参照）

## ユーザーストーリー

サイトの開発者として、`@shikakun/react`を、アクセシビリティと振る舞いをBase UIに任せ、見た目だけを自分で持つデザインシステムに作り直したい。それにより、自前で保守している開閉・フォーカス管理のコードをなくし、2026年時点のBase UIを土台にしたデザインシステムの作り方を実践したい。

## 背景（着手時の事実）

- **利用者は`apps/web`だけ**：`@shikakun/react`を使っているのはAstroのサイト`apps/web`だけで、`apps/og`は使っていない。そのため破壊的な変更ができる
- **独自実装のメニュー**：`Menu`（`packages/react/src/components/Menu/Menu.tsx`）は`@floating-ui/react`を直接組み立てた独自実装で、`role="menu"`を出力する。サイトでは`NavigationMenu`の「…」（入りきらない項目の折りたたみ先）としてだけ使っている。WAI-ARIAのmenuはアプリの操作メニュー向けの役割で、サイト内を移動するリンクの集まりには合わない
- **使われていない公開物**：`TextField`はサイトのどこからも使われていない。`Interactive`・`capitalize`・`formatDate`はライブラリの中でだけ使われている
- **Buttonの用途**：サイトの`Button`はすべて`href`付き（リンク）で使われている（`apps/web/src/components/`の`ArticlePage.astro`・`LinkList.astro`・`ArticleButton.tsx`）。`Button`は`href`の有無で`<a>`と`<button>`を切り替える作り
- **ナビのクライアント用JSが大きい**：ナビ（`SiteNavigation.astro`の`NavigationMenu client:load`）が読み込むJSは498KB（gzip後164KB）で、ナビに不要な`TextField`やBudouXの辞書を含んでいる。原因は次の3つ
  - ライブラリが1ファイル（`dist/index.js`）にまとめて出力されている
  - `packages/react/package.json`に`sideEffects`の指定がない
  - `Heading`がファイルの先頭でBudouXのパーサーを読み込んでいる
- **ビルド設定**：`packages/react/vite.config.ts`は`react`系だけを外部扱いにしており、`@floating-ui/react`などはdistに同梱されている。また、Vite 8で非推奨になった`rollupOptions`を使っている
- **見出しのBudouXが効いていない**：`Heading`は`typeof children === 'string'`のときだけBudouXで`<wbr>`を挿入する。しかしAstroから渡す子要素は文字列にならないため、ビルド済みのページの`<h1>`に`<wbr>`が入っていない。本文は`rehype-budoux`で処理されている
- **Astroでは`render`が使えない**：Base UIの`render`はReact要素しか受け付けず、それ以外はエラーになる（`@base-ui/react`の`internals/useRenderElement`）。`.astro`や記事のMDXに書いた要素はReact要素にならないため、Astro側からは`render`も、Base UIの部品を組み合わせる複合コンポーネントも使えない
- **記事が`as`を使っている**：記事のMDX（非公開リポジトリ）が`Text`・`VisuallyHidden`の`as`と、`Prose`・`Heading`をimportして使っている
- **CIでは記事の破損を検知できない**：Pull requestのCIはコンテンツが空のままビルドされ、デプロイは非公開リポジトリの`main`を取り込む（[content-sync.md](../specs/content-sync.md)）。そのため、記事側の対応がずれるとCIは通っても本番のビルドが壊れる
- **依存の分類の誤り**：`react-icons`は`NavigationMenu`の実行時に使われている（`LuEllipsis`）のに、`packages/react`のdevDependencyになっている
- **バージョンの連動**：changesetsの設定で、`@shikakun/design-tokens`と`@shikakun/react`は`fixed`（同じバージョンで連動）になっている（`.changeset/config.json`）
- **見た目のテストがない**：見た目の変化を自動で検知する仕組みはない（[storybook-vrt.md](./storybook-vrt.md)）

## 価値（なぜやるか）

- **保守するコードが減る**：開閉、フォーカス管理、キーボード操作、位置計算といった振る舞いを、Base UIに任せられる
- **ナビの意味づけが正しくなる**：サイトのナビゲーションが、メニューではなくディスクロージャー（開閉ボタンとリンクの一覧）として正しく伝わる
- **配信するJSが減る**：ナビのクライアント用JSから不要なコードがなくなる
- **見出しのBudouXが実際に効く**：見出しの改行位置が自然になる
- **用途のない公開物がなくなる**：使われていない部品を消し、ライブラリが実際に使うものだけになる

成功の判定：サイトの見た目を変えずに、`@shikakun/react`がBase UIを土台にした1.0.0になり、ナビのクライアント用JSが小さくなっていること。

## スコープ

### やること

- **Base UIの導入とビルドの整備**：`@base-ui/react`（1.9系）を導入する。部品ごとのファイル出力、`sideEffects`の指定、外部扱いの整理、`rolldownOptions`への切り替えを行う
- **`Button`の作り直し**：`<button>`にはBase UIの`Button`を使う`Button`と、`<a>`を使う`LinkButton`に分ける
- **ナビの作り直し**：Base UIの`NavigationMenu`にスタイルを当てた`NavigationMenu`と、入りきらない項目を「…」に折りたたむ組み立て済みの`OverflowNavigation`を用意する
- **削除**：`Menu`・`TextField`・`capitalize`、依存の`@floating-ui/react`
- **公開をやめる**：`Interactive`と`formatDate`はライブラリの中でだけ使う形にする
- **BudouXの移動**：BudouXの処理を`Heading`からAstro側（`PageHeader`）へ移し、ライブラリから依存を外す
- **`Prose`の移動**：`Prose`を`apps/web`のAstroコンポーネントへ移す（CSS Modulesのまま）
- **依存の整理**：`react-icons`の分類を直す。不要になる`aria-attribute-types`などを外す
- **非公開リポジトリの記事の対応**：同時にマージする
- **リリースと仕様**：changesetでmajorとして記録し、`docs/specs`を更新する

### やらないこと

- **VRTの導入**：個人サイトのため省略し、目視で確かめる。[storybook-vrt.md](./storybook-vrt.md)は別issueのまま
- **見た目の変更**：デザインの変更、Buttonの種類（バリエーション）の追加と削除は行わない。使っていない種類も残す
- **Base UIの未使用部品の先回り**：Dialog・Tooltip・Field・Menuなど、サイトで使わない部品は用意しない。実際の画面で必要になったときに追加する
- **記事の本文と表示の変更**：import文の書き換え以外は行わない
- **今回の移動対象外**：`PageList`と`FormattedDate`のサイトへの移動。UI部品としての側面があるため、ライブラリに残す
- **ルート要素の指定**：`isolation: isolate`と`body { position: relative; }`（Base UIの推奨設定）。サイトに`z-index`がなく、iOS向けの対策はDialogなどの背景幕のためのものなので、必要になってから入れる

## 受け入れ条件（すべて達成済み）

公開APIとビルド

- [x] `@shikakun/react`が公開するコンポーネントは`Button`・`LinkButton`・`NavigationMenu`・`OverflowNavigation`・`Text`・`Heading`・`VisuallyHidden`・`PageList`・`FormattedDate`だけになっている（ビルド後の`dist/index.js`のexportで確認）
- [x] `@shikakun/react`の依存に`@floating-ui/react`・`budoux`が含まれない。`@base-ui/react`はdependencyとして宣言されている
- [x] ライブラリのdistが部品ごとのファイルで出力され、`package.json`に`sideEffects`が指定されている
- [x] ナビのクライアント用JSが移行前（498KB、gzip後164KB）より小さく、`TextField`とBudouXの辞書を含まない（完了時112KB、gzip後38KB）

ナビゲーション

- [x] サイトのHTMLに`role="menu"`と`role="menuitem"`が出力されない
- [x] ページ上部と下部のサイトナビゲーションで`<nav>`が二重にならない（各ページの`<nav>`は2つ）
- [x] 「…」の中のリンクが、そのナビの`<nav>`ランドマークの中にある（`OverflowNavigation`の`Narrow`のstoryの`play`関数で確認）
- [x] 現在のページの項目には、「…」に折りたたまれた場合も含めて`aria-current="page"`が付く
- [x] キーボードだけで、Tabで「…」に移動し、Enterで開き、Tabで中のリンクに入り、Escで閉じてフォーカスが「…」に戻る
- [x] 「…」はマウスを乗せただけでは開かない（クリックで開く）
- [x] 画面幅を変えると、入りきらない項目が「…」に折りたたまれる。JSが動く前の状態でも、狭い画面で項目がページの外にはみ出さない

見出しと記事

- [x] ページの見出し（`PageHeader`の`<h1>`）に、BudouXによる`<wbr>`が挿入されている
- [x] 非公開リポジトリの記事の書き換えを取り込んで、`apps/web`のビルドが通る（記事リポジトリの作業ツリーを書き換えた状態を`content:sync`で取り込んで確認）

見た目と品質

- [x] 主要なページ（トップ、一覧、記事、タグ、固定ページ）とナビの見た目が、移行前と目視で変わらない。あわせて各段階で、ビルド後のHTMLと`dist/index.css`を移行前と比べ、意図した差分だけであることを確認
- [x] Storybookの全storyで、a11yテスト（axe）が通る

## 採用した方針

Base UIの部品に薄くスタイルを当てたラッパーを`@shikakun/react`として持つ。Astroから使う部品は文字列の`as`を残し、部品の組み合わせは`.tsx`の中だけで行う。

検討して不採用にした代替案：

- **shadcn/uiのようにコードを`apps/web`へコピーして持つ**：Storybookで単独開発できる構成と、monorepoの利点を失うため
- **要素の切り替えをすべて`render`に統一する**：`render`はReact要素しか受け付けず、Astroや記事のMDXから使えないため
- **見た目の種類をdata属性（`data-appearance`など）で表す**：Base UIのdata属性（`data-filled`・`data-active`など）と名前が衝突しうるため、CSS Modulesのクラスと対応表にした
- **`Menu`をBase UIで作り直す**：サイトで使うのはナビの「…」だけで、サイト内のリンクの集まりには`role="menu"`より、Navigation Menuのディスクロージャー型が合うため。使う画面ができたときに追加する
- **`PageList`・`FormattedDate`もサイトへ移す**：UI部品としての側面があるためライブラリに残し、Markdownの出力に依存する`Prose`だけを移した

当初計画からの変更点：

- **ナビのJSが大きかった原因**：計画では、1ファイルへの出力・`sideEffects`の未指定・`Heading`の先頭でのBudouXの読み込みを原因としていた。実際の主な原因は、Astroのアイランドがimport先のモジュール全体を入口にすることだった。`package.json`の`exports`に部品ごとの入口を追加し、アイランドは部品の入口から読み込むようにした
- **共有スタイルの当て方**：計画では`composes`で共有する予定だった。別ファイルのクラスを`composes`で取り込むと、ViteがそのCSSを取り込んだ側にも複製し、規則の重複と順序の変化が起きたため、TSXでimportしてクラスを当てる形にした
- **CSS Modulesの読み込み場所**：`Button`の中身を描画する`ButtonContent.tsx`が`Button.module.css`を先に読み込み、共有スタイルとの順序が入れ替わったため、CSS Modulesを読み込むのを`buttonClassNames.ts`の1か所にまとめた
- **`className`を合成する補助関数**：作業2で用意する予定だったが、最初に使う作業4に回した
- **`capitalize`の削除**：`Text`のクラス名の組み立てにも使われていたため、`Text`も対応表でクラスを選ぶ形に書き換えてから削除した
- **`NavigationMenu.Link`の`render`**：関数の形で書く予定だったが、Base UIが`render`の要素のpropsを優先して統合することを確かめ、ドキュメントと同じ要素の形にした。関数の形ではHTMLの`color`属性の型が`LinkButton`の`color`と衝突した
- **axeの設定**：ポップアップを開いた状態で、Base UIのフォーカスガード（`aria-hidden`でフォーカスできる要素）が`aria-hidden-focus`の違反になった。`.storybook/preview.ts`で、このルールの対象から`[data-base-ui-focus-guard]`だけを除いた
- **`Prose`のCSS**：Astroで別ファイルとして読み込まれ、`global.css`より後ろに来るようになった。`.prose em`の太さの指定が和文の`em`の太字（`em:lang(ja)`）を上書きするようになったため、`.prose em`の太さの指定を削った
- **見た目の細かな変化**：ナビのポップアップの開閉時間をトークン（0.2秒）にした（従来は0.15秒）。「…」ボタンにBase UIの`Button`が`tabindex="0"`を付けるようになった
- **ナビのJSのサイズ**：作業1で69KB（gzip後24KB）まで減ったが、Base UIの`Button`とNavigation Menuを入れた結果、完了時は112KB（gzip後38KB）になった
- **記事との組み合わせの確認方法**：`CONTENT_REF`ではなく、記事リポジトリの作業ツリーを書き換えた状態を`content:sync`で取り込んで確かめた

## 作業の分割（実績）

ひとつのPull requestの中で、次のコミットに分けた。

1. `f72a7c0` ビルドの整備：部品ごとのファイル出力、`sideEffects`、依存の外部扱い、`rolldownOptions`、部品ごとの入口、`@base-ui/react`の追加、`react-icons`の分類の修正
2. `7166801` `Interactive`の廃止：共有スタイル（`src/styles/interactive.module.css`）にし、`Button`と`PageList`はTSXでimportする
3. `e58f823` 見出しのBudouX：`PageHeader.astro`で分節して`<wbr>`を挟み、`Heading`とライブラリからBudouXを外す
4. `02d0ad1` `Button`と`LinkButton`：Base UIの`Button`を包み、リンクを`LinkButton`に分ける
5. `bc8dd6d` ナビ：Base UI準拠の`NavigationMenu`と`OverflowNavigation`を作り、`Menu`と`@floating-ui/react`を削除する
6. `89c31bf` 不要なものの整理：`TextField`・`capitalize`の削除、`formatDate`の公開停止、`aria-attribute-types`の削除
7. `dead42c` `Prose`の移動：`apps/web`の`Prose.astro`にし、記事リポジトリのimportを書き換える
8. `7d3afe0` 仕上げ：changesetの追加と`docs/specs`の更新

あわせて、issueのテンプレートを、完了の書き換えをmainへのマージ前に行う形に変えた。

マージは、記事リポジトリの`main`へ先にマージし、続けて公開リポジトリのPull requestをマージする。

## リスクと軽減策（当時の判断）

| リスク | 影響 | 軽減策と対応 |
| --- | --- | --- |
| 公開リポジトリと非公開リポジトリのマージの順序がずれる | 記事が古いimportを参照し、本番のビルド（デプロイ）が失敗する | 記事に影響する変更をコミット7にまとめた。`Text`・`VisuallyHidden`の`as`を残したため、記事で書き換えるのは`Prose`のimportだけになった。記事リポジトリを先にマージし、続けて公開リポジトリをマージする |
| `.astro`やMDXから`render`や部品の組み合わせを使ってしまう | 開発時にエラーが出る。または状態が共有されず動かない | 区分を[react-components.md](../specs/react-components.md)に書いた。組み合わせが必要なナビは組み立て済みの`OverflowNavigation`として提供した |
| VRTがない状態でCSSを全面的に書き換える | 見た目が意図せず変わっても気づけない | 各段階でビルド後のHTMLと`dist/index.css`を移行前と比べ、差分が意図したものだけであることを確かめた。CSSの規則の順序の変化（共有スタイル、`Prose`）もこの比較で見つけた |
| Base UIのNavigation Menuの挙動が想定と違う（マウスで開く、ポップアップの出力先） | キーボード操作やランドマークの構造が受け入れ条件を満たさない | ホバーでの開閉は`onValueChange`で止め、ポップアップは`OverflowNavigation`の要素の中に出力した。`Popover`への切り替えは不要だった。ポップアップの出力先は`play`関数で確かめる |
| 部品ごとのファイル出力でCSSの読み込みが変わる | `@shikakun/react/css`にスタイルが含まれなくなる | `dist/index.css`は1ファイルのまま全部品のスタイルを含み、サイズも移行前と同じであることを確かめた |

## 完了の定義

受け入れ条件に加えて、このプロジェクト共通の完了条件を満たす。

- `pnpm lint`・`pnpm typecheck`・`pnpm test`・`pnpm build`が通る
- 公開パッケージ（`packages/*`）を変更した場合はchangesetを追加している
- 仕様書（`docs/specs`）が実装後の事実と一致している

## 参考

- [docs/specs/react-components.md](../specs/react-components.md)：コンポーネントの仕様
- [docs/specs/website.md](../specs/website.md)：サイトでの利用箇所
- [docs/specs/content-sync.md](../specs/content-sync.md)：`CONTENT_REF`と記事の同期
- [docs/specs/ci-cd.md](../specs/ci-cd.md)：CIとデプロイ
- [storybook-vrt.md](./storybook-vrt.md)：見た目の変化の検知（別issue）
- Base UI：[Styling](https://base-ui.com/react/handbook/styling)・[Composition](https://base-ui.com/react/handbook/composition)・[useRender](https://base-ui.com/react/utils/use-render)・[Button](https://base-ui.com/react/components/button)・[Navigation Menu](https://base-ui.com/react/components/navigation-menu)・[Releases](https://base-ui.com/react/overview/releases)
- [shadcn/ui：July 2026 - Base UI as the Default](https://ui.shadcn.com/docs/changelog/2026-07-base-ui-default)
