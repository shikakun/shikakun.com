# 経歴とつくってきたものを、ひとつのURLで伝わるようにする

- 状態：未着手
- 見積もり：L（作業の分割どおり、コミット単位で検証しながら進める）
- ブランチ：`portfolio`
- 依存：[e2e-fixtures.md](./e2e-fixtures.md)（`/shikakun/`のe2eテストをコンテンツありの状態で検証したい場合）

## ユーザーストーリー

サイトの運営者として、書いた文章だけでなく、職歴や制作物も含めて自分がどんな人で、何をつくってきたのかを、URLをひとつ伝えるだけで理解してもらえるようにしたい。あわせて、詩を書いていることも、ひとりの人間の一面として伝わるようにしたい。

## 背景（現状の事実）

- ホーム（`apps/web/src/pages/index.astro`）は、`listed: false`を除く全ページを日付順に並べた一覧だけで、運営者が何をしている人かを説明する導入がない
- ナビゲーションの項目（Home・Poetry・Note・Podcast・Link・Manzai）は`apps/web/src/components/SiteNavigation.astro`にハードコードされ、ページ上部と下部に同じものが出力される（`apps/web/src/layouts/Layout.astro`）
- 職歴・学歴・登壇・プロフィールを表すデータやページはない。コンテンツコレクションは`pages`と`tags`だけ（`apps/web/src/content.config.ts`）
- content syncの対象は`pages/`・`tags/`・`assets/`の3つ（`apps/web/scripts/sync-content.mjs`）
- `pages`の`displayDate`は検証のない自由な文字列（`z.string().optional()`）。表示と並び替えの値を`displayDate || date`で決める処理が、`index.astro`・`[slug].astro`・`TagPage.astro`・`ArticlePage.astro`に重複している
- 日付の表示は`@shikakun/react`の`FormattedDate`が担い、`YYYY`・`YYYY-MM`・`YYYY-MM-DD`・`YYYY-MM-DD HH:MM`を英語表記（例：`Dec 9, 2026`）にする。数字の表記や期間の表示はない（`packages/react/src/components/FormattedDate/FormattedDate.tsx`、`packages/react/src/utils/formatDate`）
- `@shikakun/react`にタブの部品はない（[react-components.md](../specs/react-components.md)）
- `Layout`のタイトルは`{title} — shikakun`で、descriptionを渡さないとサイト共通の`SITE_DESCRIPTION`になる（`apps/web/src/layouts/Layout.astro`）
- `/llms.txt`は`pages`コレクションのページだけを列挙する（`apps/web/src/pages/llms.txt.ts`）
- Pull requestのCIでは、コンテンツが空のままビルドされる（[content-sync.md](../specs/content-sync.md)）

## 価値（なぜやるか）

- URLをひとつ伝えるだけで、経歴・できること・つくってきたものが伝わる
- 経歴を1つのデータとして持ち、同じデータをタイムライン・カテゴリー・JSONの表示に切り替えて見せる。その仕組み自体が、デザインシステムと同じ考え方でUIを組み立てられることの実演になる
- 経歴をJSON Resumeの形式とschema.orgの`Person`でも出すことで、AIエージェントや検索エンジンが機械的に読めるようになる
- 依頼を受けて書いた詩もProjectsに入れ、仕事と詩を分けずにひとりの活動として見せられる

成功の判定：`/shikakun/`を開けば、経歴・できること・Projects・登壇がタイムラインで読め、同じ内容をカテゴリーに切り替えて見られ、`/shikakun.json`を開けること。

## スコープ

### やること

情報設計

- **ナビゲーション**：項目を、アイコン（ホームへのリンク）・Profile（`/shikakun/`）・Projects（`/projects/`）・Poetry・Podcast・Noteにする。ページ上部と下部に同じものを置く構成は変えない。Link・Manzaiはナビゲーションから外すが、ページは引き続き生成する
- **ホーム**：冒頭にプロフィールの要約と`/shikakun/`へのリンクを置く。その下の一覧は従来どおり（見出しやカバー画像は足さない）
- **Projects**：成果物は`projects`タグを付けたページとして表す。`/projects/`は既存のタグページの仕組みで生成される。依頼を受けて書いた詩は`poetry`と`projects`の両方のタグを付ける（コンテンツ側の運用）

プロフィール（`/shikakun/`）

- `src/pages/shikakun.astro`として、プロフィールのデータから組み立てる専用のページを作る
- 上から、名前・肩書き・要約・できること（3項目）・`/link/`へのリンク、表示の切り替え（見出しは置かない）の順に並べる
- 表示の切り替えは「タイムライン」「カテゴリー」「JSON」の3つで、初期表示はタイムライン
  - **タイムライン**：経歴と学歴を章にして新しい順に並べ、各章にその期間のProjects・登壇・執筆を入れる。章への振り分けは日付で決める（開始日が章の期間に入るものをその章に置く）。在職中の個人の制作物にも、個人・会社の区別のラベルは付けない
  - **カテゴリー**：略歴（職歴と学歴を新しい順に）・Projects・登壇・執筆の節に分ける
  - **JSON**：`/shikakun.json`と同じ内容をコードブロックで表示し、その下に`/shikakun.json`へのリンクを置く
  - 略歴・登壇・執筆の日付は年月までの数字の表記にし、日付と項目名の列を表示ごとに1つのグリッドで縦にそろえる（`subgrid`）。表示の幅が狭いときは、日付を項目名の上に積む（コンテナクエリ）
- 日付は`2026/12/09`の数字の表記にする（年・年月・年月日の精度どおりに出す）。サイトのほかのページの英語表記は変えない
- タイトルは`Profile — shikakun`、descriptionはプロフィールの要約にする。OG画像はプロフィール用を用意する
- `<head>`に`<link rel="alternate" type="application/json" href="/shikakun.json">`と、schema.orgの`Person`のJSON-LDを置く
- プロフィールのデータがないとき（CIなど）は、ビルドを失敗させず、最小限の表示にする

データ

- 非公開リポジトリに`profile/`を足し、`apps/web/src/content/profile/`へsyncする（syncの対応表と`.gitignore`に追加）
- コレクションは4つ。いずれも`file()`ローダーで1ファイルにまとめる

| ファイル | コレクション | 中身 |
| --- | --- | --- |
| `profile/profile.yaml` | `profile` | `name`・`role`・`summary`・`skills: [{ title, description }]` |
| `profile/history.yaml` | `history` | キーがid。`category`で形を分ける（`z.discriminatedUnion`）。`career`：`organization`・`formerName?`・`start`・`end?`（なければ現在）・`summary`。`education`：`organization`・`unit?`・`start`・`end` |
| `profile/talks.yaml` | `talks` | キーがid。`date`・`title`・`event`・`eventUrl?`・`url?`・`page?: reference('pages')`・`linked?` |
| `profile/publications.yaml` | `publications` | キーがid。寄稿した記事や本。`date`・`title`・`publisher`・`publisherUrl?`・`url?`・`page?: reference('pages')`・`linked?` |

- 登壇と執筆の題名は、`page`（なければ`url`）へのリンクにする。`linked: false`のときはリンクにしない。`/shikakun.json`の`url`は`linked`によらず出力する
- 日付は年・年月・年月日の精度を保つ文字列として扱う。YAMLは引用符のない`2024`を数値、`2024-01-15`を`Date`として読むため、`z.preprocess`で文字列にそろえてから`^\d{4}(-(0[1-9]|1[0-2])(-\d{2})?)?$`で検証する
- `pages`の`displayDate`を、年・年月・年月日の1点か、ISO 8601の期間の書き方（`開始/終了`。例：`2024/2025`・`2024-04/2025-03`）を受け付ける形にし、同じく検証する。いまのコンテンツの値はこの形に収まる
- 期間の並び順は終了日（なければ開始日）で決め、タイムラインの章への振り分けは開始日で決める
- 表示と並び替えの値を決める処理を1か所にまとめ、ホーム・タグページ・記事ページ・`/shikakun/`で共有する

出力

- `/shikakun.json`をJSON Resumeの形式で出力する。プロフィールは`basics`、`career`は`work`、`education`は`education`、Projectsのページは`projects`に入れる。登壇と執筆は`publications`に入れ、`type`（`talk`・`article`）で区別する（登壇のイベント名は`publisher`）。`meta`にこのJSONのURLと言語を入れる。独自の項目は足さない
- ページの表示・`/shikakun.json`・JSON-LDは、同じ組み立ての関数から作る
- `/llms.txt`に`/shikakun/`と`/shikakun.json`を載せる

部品

- `@shikakun/react`に、Base UIの`Tabs`を土台にした`Tabs`（`Root`・`List`・`Tab`・`Panel`）を足す。部品ごとの入口（`./tabs`）とstoryを用意する
- `FormattedDate`に、表記の選択（既定は英語表記、数字の表記は`2026/12/09`）と、期間（`開始/終了`）の表示を足す。期間は開始と終了をそれぞれ`<time>`で出す
- `apps/web`に、`Tabs`を組み立てるアイランド（`ProfileViews.tsx`）を置く。2つの表示の中身はAstroのコンポーネントで書き、名前付きスロットで渡す
- 年表・登壇と執筆の一覧・Projectsのカードは`apps/web`のAstroコンポーネントにする。Projectsの一覧は、使えるところでは既存の`PageList`を使う
- スタイルはデザインシステムのルール（[react-components.md](../specs/react-components.md)の設計の決まり）とデザイントークンに従う

仕様とリリース

- `docs/specs`の`website.md`・`content-sync.md`・`react-components.md`を更新する。`/shikakun`が`/[slug]`と同じパスの空間を使うため、`shikakun`という名前のページやタグを作らないことをルーティングの表に書く
- `@shikakun/react`の変更をchangesetに記録する

### やらないこと

- **文言**：要約・できること・経歴の説明などの文章は、非公開リポジトリで運営者が書く。このissueでは仕組みだけを作る
- **連絡フォーム**：別の機会に扱う
- **SNSなどのリンクのデータ化**：`LinkList.astro`のハードコードはそのままにし、`/shikakun/`からは`/link/`へ導線を置くだけにする
- **ホームのカバー画像と見出し**：いまの一覧の見せ方を保つ
- **JSONのコピーのボタン**：リンクで足りるため
- **個人・会社のラベル**：すべてをひとりの活動として並べるため
- **英語版**：サイトは日本語のみ
- **サイト全体の日付の表記の変更**：英語表記を残し、数字の表記は`/shikakun/`だけで使う
- **年表・カードなどのライブラリへの追加**：振る舞いを持たず1ページでしか使わないため、ほかで使うことになってから移す

## 受け入れ条件

ナビゲーションとホーム

- [ ] 全ページの上部と下部のナビゲーションが、アイコン（ホーム）・Profile・Projects・Poetry・Podcast・Noteの順になっている。`/link/`と`/manzai/`はビルド後のHTMLとして引き続き生成されている
- [ ] ホームの冒頭に、プロフィールの要約と`/shikakun/`へのリンクがある。プロフィールのデータがないときは出ない
- [ ] ホームの一覧の並びと見た目が、ナビゲーションと冒頭以外で変更前と変わらない（ビルド後のHTMLを比べて確かめる）

プロフィール

- [ ] `/shikakun/`のタイトルが`Profile — shikakun`、descriptionとog:descriptionがプロフィールの要約になっている
- [ ] `/shikakun/`の`<head>`に、`/shikakun.json`への`rel="alternate"`と、schema.orgの`Person`のJSON-LDがある
- [ ] 表示の切り替えが`role="tablist"`で、名前（「表示」）を持つ。3つの表示がすべてHTMLに出力され、初期表示のタイムライン以外には`hidden`属性が付いている
- [ ] キーボードだけで、表示を切り替えられる（Tabで切り替えに移動し、矢印キーで選ぶ）
- [ ] JavaScriptを無効にしても、タイムラインが見える
- [ ] タイムラインで、登壇とProjectsが、日付の入る期間の章に表示される。期間外の日付のものがどの章にも入らない場合の扱いが仕様書に書かれている
- [ ] `/shikakun/`の日付が数字の表記（例：`2026/12/09`）で、ほかのページの日付は英語表記のまま変わっていない
- [ ] コンテンツが空の状態（CIと同じ条件）でビルドが通り、`/shikakun/`が最小限の表示で生成される

データと出力

- [ ] `displayDate`に、年・年月・年月日・期間のいずれでもない値を書くとビルドが失敗する。いまのコンテンツは変更なしでビルドが通る
- [ ] `profile/`の各YAMLで、引用符のない年（`2024`）や年月日（`2024-01-15`）を書いても検証が通る
- [ ] `/shikakun.json`がJSON Resumeのスキーマで検証して通る
- [ ] `/llms.txt`に`/shikakun/`と`/shikakun.json`が載っている

部品と品質

- [ ] `@shikakun/react`が`Tabs`を公開し、Storybookのstoryのテスト（axeを含む）が通る
- [ ] `FormattedDate`の既定の出力が変わらず、数字の表記と期間の表示ができる（ユニットテストで確かめる）
- [ ] `/shikakun/`に対するaxeのe2eテストが通る
- [ ] `pnpm --filter @shikakun/web lint:html`が通る

## 実装方針の選択肢

表示の切り替え

| 案 | 内容 | 利点 | 欠点 |
| --- | --- | --- | --- |
| 1（推奨） | Base UIの`Tabs`を`@shikakun/react`に足し、`ProfileViews.tsx`で組み立てる。表示の中身はAstroの名前付きスロットで渡す | デザインシステムの方針（振る舞いはBase UIに任せる）どおり。キーボード操作とWAI-ARIAのタブの意味をBase UIが持つ。ブラウザで読み込むJavaScriptは`Tabs`だけ | JavaScriptがないと切り替えられない。サーバーで描画したHTMLでは、タブとパネルの`aria-controls`・`aria-labelledby`がハイドレーションまで空になる |
| 2 | ラジオボタンとCSSの`:has()`で、選ばれていない表示を隠す | JavaScriptなしで切り替えられる | デザインシステムの部品にならない。タブとしての意味やキーボード操作を自前で持つことになる |
| 3 | 表示ごとに別のURLにする | JavaScriptが要らず、表示ごとにURLを共有できる | 同じ内容のページが複数になり、canonicalの扱いが要る。切り替えがページの移動になる |

案1を推奨する。JavaScriptなしではタイムラインだけが見える状態を仕様として受け入れる。実装時に、`lint:html`がハイドレーション前のタブとパネルの属性を問題にしないかを確かめ、問題になる場合は`aria-label`で名前を補う。

章への振り分け

| 案 | 内容 | 利点 | 欠点 |
| --- | --- | --- | --- |
| 1（推奨） | 日付で振り分ける | データに参照を書かずに済み、表示の名前（タイムライン）と意味が合う | 在職中の個人の制作物もその期間の章に入る（ラベルを付けない方針なので問題にしない） |
| 2 | 登壇やProjectsに`reference('history')`で所属を書く | 振り分けを明示できる | Astroの`reference`は参照先の種類を制限できず、存在しないidでもビルドが止まらない（`logger.error`だけ）。綴りを間違えると黙って表示から消える |

経歴を書き出す形式

| 案 | 内容 | 利点 | 欠点 |
| --- | --- | --- | --- |
| 1（推奨） | JSON Resume | 共通の形式なので、AIエージェントや既存の道具がそのまま読める。日付の書式（`YYYY`・`YYYY-MM`・`YYYY-MM-DD`）がデータと一致する | 登壇だけの項目はなく、`publications`の`type: "talk"`で表す |
| 2 | 独自の形式 | データの形をそのまま出せる | 読む側が形式を知らない |

## 作業の分割

ひとつのPull requestの中で、次のコミットに分ける。各コミットで`pnpm lint`・`pnpm typecheck`・`pnpm test`・`pnpm build`が通る状態を保つ。

1. **日付の扱い**：`displayDate`の検証と期間の受け付け、表示と並び替えの値を決める処理の集約。確認：いまのコンテンツでビルドが通り、ホームとタグページのビルド後のHTMLが変わらない
2. **`FormattedDate`の拡張**：表記の選択と期間の表示。確認：ユニットテスト、既定の出力が変わらない
3. **`Tabs`の追加**：`@shikakun/react`に部品・入口・storyを足す。確認：storyのテスト（axe）
4. **データの追加**：`profile`・`history`・`talks`のコレクション、syncの対応表、`.gitignore`。確認：非公開リポジトリの作業クローンに`profile/`を置いて`content:sync`とビルドが通る、空でもビルドが通る
5. **`/shikakun/`のページ**：タイムライン・カテゴリー・JSONの表示、`ProfileViews.tsx`、タイトル・description・OG画像。確認：表示の切り替え、キーボード操作、JavaScriptなしの表示
6. **出力**：`/shikakun.json`・JSON-LD・`rel="alternate"`・`/llms.txt`。確認：JSON Resumeのスキーマでの検証
7. **ナビゲーションとホーム**：ナビゲーションの項目、ホームの冒頭。確認：全ページのナビゲーション、ホームのビルド後のHTMLの差分
8. **仕上げ**：e2eテスト、changeset、`docs/specs`の更新、このissueの完了の書き換え

## リスクと軽減策

| リスク | 影響 | 軽減策 |
| --- | --- | --- |
| 非公開リポジトリに`profile/`がないままデプロイされる | `/shikakun/`が空になる | データがないときは最小限の表示にし、ビルドは失敗させない。マージは非公開リポジトリを先にする |
| パネルのルート要素に`display`を当てる | `hidden`が上書きされ、選ばれていない表示が見えてしまう | パネルのルートには`display`を当てない。受け入れ条件で`hidden`の効き方を確かめる |
| YAMLの日付が数値や`Date`として読まれる | 検証で落ちる、または精度が失われる | `z.preprocess`で文字列にそろえる。受け入れ条件で引用符なしの値を確かめる |
| 3つの表示で同じ内容がHTMLに重複する | 生のHTMLを読む道具には冗長になる | 機械向けには`/shikakun.json`とJSON-LDを`rel="alternate"`などで示す |
| `/shikakun`が`/[slug]`と衝突する | 同名のページやタグを作ると、静的なルートが優先されて警告が出る | 仕様書のルーティングの表に書く |
| `<Code>`の既定の配色（`github-dark`）が使われる | 記事のコードブロックと配色がずれる | `theme="css-variables"`を指定し、`--astro-code-*`の割り当てを共有する |

## 完了の定義

受け入れ条件に加えて、このプロジェクト共通の完了条件を満たす。

- `pnpm lint`・`pnpm typecheck`・`pnpm test`・`pnpm build`が通る
- 公開パッケージ（`packages/*`）を変更した場合はchangesetを追加している
- 仕様書（`docs/specs`）が実装後の事実と一致している

## 参考

- [docs/specs/website.md](../specs/website.md)：ルーティング・コレクション・レイアウト
- [docs/specs/content-sync.md](../specs/content-sync.md)：非公開リポジトリとのsync
- [docs/specs/react-components.md](../specs/react-components.md)：デザインシステムの設計の決まり
- [base-ui-design-system.md](./base-ui-design-system.md)：Base UIを土台にした部品の作り方
- [e2e-fixtures.md](./e2e-fixtures.md)：e2eテストの検証用コンテンツ
- Base UI：[Tabs](https://base-ui.com/react/components/tabs)
- Astro：[Content collections](https://docs.astro.build/en/guides/content-collections/)・[Passing children to framework components](https://docs.astro.build/en/guides/framework-components/#passing-children-to-framework-components)
- [JSON Resume](https://jsonresume.org/schema)
- [schema.org Person](https://schema.org/Person)
