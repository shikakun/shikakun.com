# デザインシステムのUIコンポーネントをBase UIをベースに作り直す

- 状態：未着手
- 見積もり：L（ひとつのPull requestにまとめる方針のため分割はせず、コミット単位で区切る）
- ブランチ：`v1`（ファイル名と異なるのは、メジャーバージョンの作業ブランチとして先に切ったため）

## ユーザーストーリー

サイトの開発者として、`@shikakun/react`を、アクセシビリティと振る舞いをBase UIに任せ、見た目だけを自分で持つデザインシステムに作り直したい。それにより、自前で保守している開閉・フォーカス管理のコードをなくし、2026年時点のBase UIを土台にしたデザインシステムの作り方を実践したい。

## 背景（現状の事実）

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

## 受け入れ条件

公開APIとビルド

- [ ] `@shikakun/react`が公開するコンポーネントは`Button`・`LinkButton`・`NavigationMenu`・`OverflowNavigation`・`Text`・`Heading`・`VisuallyHidden`・`PageList`・`FormattedDate`だけになっている（`src/index.ts`で確かめる）
- [ ] `@shikakun/react`の依存に`@floating-ui/react`・`budoux`が含まれない。`@base-ui/react`はdependencyとして宣言されている
- [ ] ライブラリのdistが部品ごとのファイルで出力され、`package.json`に`sideEffects`が指定されている
- [ ] ナビのクライアント用JSが移行前（498KB、gzip後164KB）より小さく、`TextField`とBudouXの辞書を含まない（`apps/web/dist/_astro/`で確かめる）

ナビゲーション

- [ ] サイトのHTMLに`role="menu"`と`role="menuitem"`が出力されない
- [ ] ページ上部と下部のサイトナビゲーションで`<nav>`が二重にならない
- [ ] 「…」の中のリンクが、そのナビの`<nav>`ランドマークの中にある
- [ ] 現在のページの項目には、「…」に折りたたまれた場合も含めて`aria-current="page"`が付く
- [ ] キーボードだけで、Tabで「…」に移動し、Enterで開き、Tabで中のリンクに入り、Escで閉じてフォーカスが「…」に戻る
- [ ] 「…」はマウスを乗せただけでは開かない（クリックで開く）
- [ ] 画面幅を変えると、入りきらない項目が「…」に折りたたまれる。JSが動く前の状態でも、狭い画面で項目がページの外にはみ出さない

見出しと記事

- [ ] ページの見出し（`PageHeader`の`<h1>`）に、BudouXによる`<wbr>`が挿入されている
- [ ] 非公開リポジトリの作業ブランチを`CONTENT_REF`で指定してsyncし、`apps/web`のビルドが通る

見た目と品質

- [ ] 主要なページ（トップ、一覧、記事、タグ、固定ページ）とナビの見た目が、移行前と目視で変わらない
- [ ] Storybookの全storyで、a11yテスト（axe）が通る

## 実装方針の選択肢

| 案 | 内容 | 利点 | 欠点 |
| --- | --- | --- | --- |
| 1（推奨） | Base UIの部品に薄くスタイルを当てたラッパーを`@shikakun/react`として持つ。Astroから使う部品は文字列の`as`を残し、部品の組み合わせは`.tsx`の中だけで行う | Base UIのドキュメントがそのまま使える。Astroからも今と同じ書き方で使える | 「Astroから使う部品」と「`.tsx`の中で組み合わせる部品」の区分を守る必要がある |
| 2 | shadcn/uiのように、コードを`apps/web`へコピーして持つ | ライブラリの公開やビルドが不要 | Storybookで単独開発できる今の構成を失う。monorepoの利点が薄れる |
| 3 | 要素の切り替えをすべて`render`に統一する | Base UIと書き方が完全にそろう | Astroや記事のMDXから使えない（背景を参照） |

案1を採用する。主な設計上の決定は次のとおり。

- **部品の名前と構造**：Base UIにそろえる。各部品はBase UIのpropsの型を継承し、残りのpropsはすべて渡す。refは普通のpropとして受け取る（`forwardRef`は使わない）
- **要素の切り替え**：Astroから使う`Text`・`Heading`・`VisuallyHidden`は、文字列で要素を選ぶ`as`を残す。`render`は`.tsx`の中での組み合わせ（例：`NavigationMenu.Trigger render={<Button …/>}`）に使う。この区分を`docs/specs/react-components.md`に書く
- **スタイルの当て方**：状態はBase UIのdata属性（`[data-disabled]`・`[data-popup-open]`・`[data-active]`など）に当てる。見た目の種類（`appearance`・`color`など）はCSS Modulesのクラスで表し、種類ごとの対応表でクラスを選ぶ。Base UIのdata属性と名前が衝突しないよう、種類にはdata属性を使わない。`capitalize`によるクラス名の組み立てはやめる
- **`className`の合成**：Base UIの`className`は関数も受け取るため、利用側から渡された`className`と内部のクラスを合成する補助関数を1つ用意する（Base UIの`mergeProps`は文字列しか結合しない）
- **`Button`と`LinkButton`**：CSSは共有する。Base UIのドキュメントが「リンクをButtonで描画しない」としているため、2つに分ける
  - マウスカーソルは、リンクは指の形、ボタンは矢印のまま差を残す
  - `<button>`の既定スタイルが継承を切る`letter-spacing`・`word-spacing`・`text-transform`・`text-indent`・`text-align`は、共有するCSSで明示する
  - リンクの無効化（`aria-disabled`と`preventDefault`の組み合わせ）は、HTMLにない振る舞いなのでやめる
- **`OverflowNavigation`**
  - 項目の幅を測って、何個まで表示できるかを決める処理は、今の`NavigationMenu`のものを引き継ぐ
  - 幅を測る不可視の複製には、素の`LinkButton`を使う（`NavigationMenu.Link`はRootの中でないと動かないため）
  - 見えている項目は`NavigationMenu.Link render={<LinkButton …/>}`で描画する
  - Rootは`render={<div />}`にして、`SiteNavigation.astro`の`<nav aria-label>`を残す
  - 「…」のポップアップは、`Portal`の`container`でnavの中に出す
  - マウスを乗せたときに開く既定の挙動は、`onValueChange`で開いた理由が`'trigger-hover'`のときに`eventDetails.cancel()`を呼んで止める
  - JSが動く前（`data-measured`がない状態）は`overflow-x: auto`にする
- **ビルド**
  - 部品ごとのファイルで出力する（`preserveModules`に相当する設定）
  - `sideEffects: ["**/*.css"]`を指定する
  - `@base-ui/react`のサブパス（`@base-ui/react/navigation-menu`など）にも当たるよう、外部扱いは正規表現で指定する。dependenciesもまとめて外部扱いにする
- **BudouX**：`PageHeader.astro`で、文字列の見出しをBudouXで分節してから`Heading`に渡す
- **`Prose`**：`apps/web`のAstroコンポーネントにし、スタイルはCSS Modulesのまま移す。Astroの`<style>`はスコープの都合で、Markdownが出力する要素にスタイルが当たらないため
- **バージョン**：changesetでmajorとして記録する。`fixed`の設定により`@shikakun/design-tokens`も同じバージョンになることを確かめる

## 作業の分割

ひとつのPull requestの中で、次の単位でコミットする。各コミットの時点で`apps/web`の呼び出しも直し、ビルドが壊れない順序にする。

1. **ビルドの整備**：`@base-ui/react`を追加し、部品ごとのファイル出力、`sideEffects`、外部扱い、`rolldownOptions`を整え、`react-icons`の分類を直す
   - 確認：`pnpm build`が通り、ナビのクライアント用JSのサイズが小さくなる
2. **共通の土台**：`className`を合成する補助関数を用意する。`Interactive`をCSSで共有するスタイルにし、公開をやめる
   - 確認：`PageList`と`Button`の見た目が変わらない
3. **見出しのBudouX**：`Heading`からBudouXを外し、`PageHeader.astro`で処理する
   - 確認：ページの`<h1>`に`<wbr>`が入る
4. **`Button`と`LinkButton`**：`Button`と`LinkButton`に分け、サイトの呼び出しを`LinkButton`に直す
   - 確認：記事のタグボタン、リンク一覧、記事内のボタンの見た目と動作が変わらない
5. **ナビ**：`NavigationMenu`と`OverflowNavigation`を作り、`SiteNavigation.astro`を置き換えたうえで、`Menu`と`@floating-ui/react`を削除する
   - 確認：ナビゲーションの受け入れ条件
6. **不要なものの整理**：`TextField`と`capitalize`を削除し、`formatDate`の公開をやめ、不要になった依存（`aria-attribute-types`など）を外す
   - 確認：`pnpm lint`・`pnpm typecheck`・`pnpm test`が通る
7. **`Prose`の移動**：`Prose`を`apps/web`へ移す。並行して、非公開リポジトリの作業ブランチで記事のimportを書き換える
   - 確認：`CONTENT_REF`に作業ブランチを指定してビルドが通り、記事の見た目が変わらない
8. **仕上げ**：changesetを追加し、`docs/specs`（`react-components.md`・`website.md`・`overview.md`など）を更新する
   - 確認：仕様が実装と一致している

マージは、非公開リポジトリの作業ブランチの`main`へのマージと同じタイミングで行う。

## リスクと軽減策

| リスク | 影響 | 軽減策 |
| --- | --- | --- |
| 公開リポジトリと非公開リポジトリのマージの順序がずれる | 記事が古いimportを参照し、本番のビルド（デプロイ）が失敗する | 記事に影響する変更をコミット7にまとめる。`CONTENT_REF`で作業ブランチを合わせたビルドを受け入れ条件にし、両方を同時にマージする |
| `.astro`やMDXから`render`や部品の組み合わせを使ってしまう | 開発時にエラーが出る。または状態が共有されず動かない | Astroから使う部品と`.tsx`の中で組み合わせる部品の区分を仕様に書く。組み合わせが必要な箇所は組み立て済みの部品（`OverflowNavigation`）として提供する |
| VRTがない状態でCSSを全面的に書き換える | 見た目が意図せず変わっても気づけない | 作業前に主要なページのスクリーンショットを手元で撮り、移行後に目視で比べる |
| Base UIのNavigation Menuの挙動が想定と違う（マウスで開く、ポップアップの出力先） | キーボード操作やランドマークの構造が受け入れ条件を満たさない | Storybookと実際のページで、受け入れ条件のキーボード操作を確かめる。満たせない場合は、「…」だけBase UIの`Popover`にする案を検討する |
| 部品ごとのファイル出力でCSSの読み込みが変わる | `@shikakun/react/css`にスタイルが含まれなくなる | ビルド後に`dist/index.css`へ全部品のスタイルが含まれることを確かめる |

## 完了の定義

受け入れ条件に加えて、このプロジェクト共通の完了条件を満たす。

- `pnpm lint`・`pnpm typecheck`・`pnpm test`・`pnpm build`が通る
- 公開パッケージ（`packages/*`）を変更した場合はchangesetを追加している
- 仕様書（`docs/specs`）が実装後の事実と一致している

## 参考

- [docs/specs/react-components.md](../specs/react-components.md)：現行のコンポーネント仕様
- [docs/specs/website.md](../specs/website.md)：サイトでの利用箇所
- [docs/specs/content-sync.md](../specs/content-sync.md)：`CONTENT_REF`と記事の同期
- [docs/specs/ci-cd.md](../specs/ci-cd.md)：CIとデプロイ
- [storybook-vrt.md](./storybook-vrt.md)：見た目の変化の検知（別issue）
- Base UI：[Styling](https://base-ui.com/react/handbook/styling)・[Composition](https://base-ui.com/react/handbook/composition)・[useRender](https://base-ui.com/react/utils/use-render)・[Button](https://base-ui.com/react/components/button)・[Navigation Menu](https://base-ui.com/react/components/navigation-menu)・[Releases](https://base-ui.com/react/overview/releases)
- [shadcn/ui：July 2026 - Base UI as the Default](https://ui.shadcn.com/docs/changelog/2026-07-base-ui-default)
