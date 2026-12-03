# Floating Label UI

[![CI](https://github.com/abehironao/floating-label-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/abehironao/floating-label-ui/actions/workflows/ci.yml)

**フローティングラベル** の入力コンポーネント集です。
shadcn/ui（Radix UI ＋ Tailwind CSS）の上に作り、Storybook で動きとテストを確認できます。

**▶ Storybook: https://abehironao.github.io/floating-label-ui/**

<img src="docs/images/overview.png" alt="フローティングラベルの入力コンポーネント" width="480">

ラベルは、空のときは入力欄の中にあり、フォーカスしたときや値があるときは枠の上に移動します。
ラベルが常に見えるので、プレースホルダーだけの入力欄と違い「何の項目か」が分からなくなりません。

## インストール（shadcn registry）

shadcn/ui を使っているプロジェクトなら、shadcn CLI でコードを追加できます。
共通のファイル、必要な shadcn/ui の部品（`popover` など）、npm パッケージも一緒に入ります。

```bash
npx shadcn@latest add abehironao/floating-label-ui/floating-combobox
```

| グループ                    | 名前                                                                                                                                              |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| 単体                        | `floating-input` `floating-textarea` `floating-select` `floating-combobox` `floating-radio-group` `floating-checkbox-group` `floating-file-group` |
| Form（react-hook-form）     | `form-floating-*`（単体の 7 つすべて）                                                                                                            |
| Filter（TanStack Table v9） | `filter-floating-*`（`input` `select` `combobox` `radio-group` `checkbox-group`）                                                                 |

コードは `components/floating/`、`components/form/`、`components/filter/` に入ります。
npm パッケージではないので、自分のプロジェクトに合わせて自由に直せます。
一覧は [registry.json](registry.json) にあります。

## コンポーネント

| コンポーネント          | 内容                                                                                                   |
| ----------------------- | ------------------------------------------------------------------------------------------------------ |
| `FloatingInput`         | テキスト入力。単位などのサフィックス（例: `円`）を表示できる                                           |
| `FloatingTextarea`      | 複数行のテキスト入力。文字に合わせて高さが伸びる                                                       |
| `FloatingSelect`        | 選択肢が少ないときのセレクトボックス                                                                   |
| `FloatingCombobox`      | 検索できるセレクトボックス。同じ項目をもう一度選ぶと解除                                               |
| `FloatingRadioGroup`    | ラジオボタン。少ない選択肢から 1 つ選ぶ。横並び / 縦並び                                               |
| `FloatingCheckboxGroup` | チェックボックス。複数選ぶ。値は選択肢の並び順になる                                                   |
| `FloatingFileGroup`     | ファイルをアイコンで表示する 1 行のファイル欄。確認してダウンロード、PDF・画像のプレビュー、削除モード |

すべて同じ props の形（`label` / `value` / `onValueChange` / `error` / `description` / `required` / `disabled`）です。

```tsx
const [staff, setStaff] = useState<string>();

<FloatingCombobox
  label="担当者"
  options={[
    { label: '佐藤 花子', value: 'sato' },
    { label: '田中 健太', value: 'tanaka' },
  ]}
  value={staff}
  onValueChange={setStaff}
  error={staff ? undefined : '担当者を選択してください'}
/>;
```

### Form 用のラッパー（react-hook-form ＋ Zod）

`FormFloating*` は、react-hook-form とつないだ版です。
エラーは Zod のスキーマから出て、値を直すとその場で消えます。

```tsx
const schema = z.object({
  staff: z.string().min(1, '担当者を選択してください'),
});

const { control, handleSubmit } = useForm({
  resolver: zodResolver(schema),
  mode: 'onTouched', // 項目から離れたらチェック。その後は入力のたびにチェック
});

<FormFloatingCombobox control={control} name="staff" label="担当者" options={staffOptions} />;
```

### Filter 用のラッパー（TanStack Table v9）

`FilterFloating*` は、TanStack Table の列フィルターとつないだ版です。
ほかの入力欄と同じ 1 行の高さなので、表の上にたくさん並べられます。

```tsx
const features = tableFeatures({
  columnFilteringFeature,
  filteredRowModel: createFilteredRowModel(),
  filterFns: floatingFilterFns, // includesString / equalsString / arrHas
});

<FilterFloatingInput table={table} columnId="name" label="氏名" />
<FilterFloatingCheckboxGroup table={table} columnId="status" label="状態" options={statusOptions} />
```

- `columnId` は行の型から決まるので、実在しない列の名前は型エラーになります
- 空にしたとき（空文字、チェックなし、「すべて」）は、フィルターを外します
- 各フィルターは `Subscribe` で **自分の列の値だけ** を見ているので、ほかの列が変わっても再描画されません

## このリポジトリの見どころ

### 1. 共通の「枠」と、それぞれの入力部品を分けている

ラベル・サフィックス・エラーメッセージ・id の関連付けは [FloatingField](src/components/floating/floating-field.tsx) にまとめています。
チェックボックスとラジオボタンは、`<fieldset>` と `<legend>` を使う [FloatingGroupField](src/components/floating/floating-group-field.tsx) を枠にしています。
選択肢はいつも見えているので、ラベルは最初から枠の上にあります。
各コンポーネントは、shadcn/ui の部品（Input、Select、Popover ＋ Command など）を中に入れるだけです。

```mermaid
flowchart TB
    subgraph floating["src/components/floating（自分で作った部分）"]
        Field["FloatingField<br/>ラベル・サフィックス・メッセージ<br/>id と aria 属性の関連付け"]
        Input["FloatingInput"] --> Field
        Textarea["FloatingTextarea"] --> Field
        Select["FloatingSelect"] --> Field
        Combobox["FloatingCombobox"] --> Field
        Group["FloatingGroupField<br/>fieldset と legend"]
        Radio["FloatingRadioGroup"] --> Group
        Checkbox["FloatingCheckboxGroup"] --> Group
        File["FloatingFileGroup"] --> Field
    end
    subgraph ui["src/components/ui（shadcn/ui が生成）"]
        UI["Input / Textarea / Select / Popover / Command<br/>RadioGroup / Checkbox / Tooltip / Dialog / AlertDialog"]
    end
    Input --> UI
    Textarea --> UI
    Select --> UI
    Combobox --> UI
    Radio --> UI
    Checkbox --> UI
```

### 2. アクセシビリティ

- ラベルは `<label for>` または `aria-labelledby` で入力部品と関連付けています。スクリーンリーダーでは「担当者、コンボボックス」のように読まれます
- エラーメッセージは `aria-describedby` で関連付け、`aria-invalid` を付けます
- 必須マークの `*` は `aria-hidden` にして、ラベル名に含めません
- チェックボックスとラジオボタンは `<fieldset>` でまとめ、スクリーンリーダーでは「参加方法、グループ」のように読まれます
- キーボードだけで操作できます（Tab で移動、Enter / Space / 矢印キーで選択）

### 3. すべてのストーリーがテストになっている

[@storybook/addon-vitest](https://storybook.js.org/docs/writing-tests/integrations/vitest-addon) で、ストーリーを **実際のブラウザ（Chromium）** でテストとして実行します。

- **interaction test**: 入力する、選ぶ、検索する、などの操作を `play` 関数で再現し、結果を確認します
- **アクセシビリティテスト**: すべてのストーリーで axe-core のチェックを行い、問題があればテストを失敗にします

アクセシビリティテストは、作っている途中で実際に問題を見つけました。
ポップアップ（リストやダイアログ）に名前がなかったので、`aria-labelledby` でラベルと関連付けて直しています。

### 4. 1 行に収まるファイル欄

`FloatingFileGroup` は、ほかの入力欄と **同じ高さの 1 行** に収まるファイル欄です。
ファイルの種類はアイコンの形と色で表し、名前はツールチップで表示します。

- アイコンをクリックすると、確認してからダウンロードします。`previewAction` を渡すと、PDF と画像はプレビューを表示します
- 削除モードにすると、アイコンが「削除」ボタンに変わります。削除も確認ダイアログを出します
- アップロードは親に任せます。チェックを通ったファイルを `onUpload(file)` で渡すだけなので、S3 や API など送信先を選びません
- 形式・サイズ・個数をチェックし、追加できなかった理由は `aria-live` で読み上げます
- アイコンのボタンは「申込書.pdf をダウンロード」「申込書.pdf を削除」のように、どのファイルに何をするかが分かる名前にしています

### 5. ラッパーを薄く書ける設計

各コンポーネントは `value` と `onValueChange` だけで動き、フォームライブラリなどに依存しません。
そのため、react-hook-form とつなぐ [Form 用のラッパー](src/components/form/form-floating-input.tsx) は、`useController` の値を渡すだけの数行で済んでいます。

- **型で守る**: `name` には、部品に合う型の項目しか指定できません（例: チェックボックスには `string[]` の項目だけ）。書き間違いも型エラーになります
- **「離れた」の判定**: Select やダイアログを開くとフォーカスはポップアップに移りますが、それは「項目から離れた」ことにしません。開いただけでエラーが出ることはありません
- **エラーの項目へ移動**: 送信してエラーがあると、最初のエラーの項目にフォーカスが移ります。ラジオやチェックボックスなどのグループは `ref.focus()` で最初の選択肢に移ります
- **サーバーのエラー**: 「登録済みのメールアドレス」のようなサーバーのエラーも、`setError` で同じように表示できます

Storybook の **Form/ApplicationForm** で、エラーが出るタイミング（`mode`）を切り替えて試せます。

TanStack Table とつなぐ [Filter 用のラッパー](src/components/filter/filter-floating-input.tsx) も同じ考え方で、列のフィルター値を渡すだけです。
Storybook の **Filter/ReservationTable** で、架空の予約一覧を絞り込めます。

## 技術スタック

| 分類     | 使用技術                                                         |
| -------- | ---------------------------------------------------------------- |
| 言語     | TypeScript                                                       |
| UI       | React 19、shadcn/ui（Radix UI）、Tailwind CSS v4、cmdk           |
| フォーム | react-hook-form、Zod                                             |
| 表       | TanStack Table v9                                                |
| カタログ | Storybook 10（autodocs、a11y addon）                             |
| テスト   | Vitest（browser mode ＋ Playwright）、Storybook interaction test |
| 品質     | ESLint（typescript-eslint）、Prettier、GitHub Actions            |
| 公開     | GitHub Pages（main に push すると Storybook を自動で公開）       |

## 使い方

### 必要なもの

- Node.js 22 以上
- pnpm（`corepack enable` で `package.json` の `packageManager` のバージョンが使われます）

### セットアップ

```bash
pnpm install
pnpm exec playwright install chromium  # テスト用のブラウザ
pnpm storybook                         # http://localhost:6006
```

### コマンド

| コマンド               | 内容                                                             |
| ---------------------- | ---------------------------------------------------------------- |
| `pnpm storybook`       | Storybook を起動                                                 |
| `pnpm test`            | すべてのストーリーをブラウザでテスト                             |
| `pnpm build-storybook` | Storybook をビルド（`storybook-static`）                         |
| `pnpm lint`            | ESLint                                                           |
| `pnpm format`          | Prettier で整形                                                  |
| `pnpm typecheck`       | 型チェック                                                       |
| `pnpm registry:build`  | registry の JSON を作る（`storybook-static/r`）                  |
| `pnpm registry:check`  | 新しいアプリに registry の全部品を入れ、型チェックとビルドを確認 |

## ディレクトリ構成

```
src/
├── components/
│   ├── floating/           # フローティングラベルのコンポーネント（自分で作った部分）
│   │   ├── floating-field.tsx    # 共通の枠
│   │   ├── floating-*.tsx
│   │   └── *.stories.tsx         # ストーリー ＝ テスト
│   ├── form/               # react-hook-form とつなぐラッパー
│   ├── filter/             # TanStack Table の列フィルターとつなぐラッパー
│   └── ui/                 # shadcn/ui の CLI で生成したコンポーネント
├── lib/utils.ts
└── styles/globals.css      # Tailwind CSS とテーマ
.storybook/                 # Storybook とテストの設定
registry.json               # shadcn registry（インストールできる部品の一覧）
```

> `src/components/ui` は shadcn/ui の CLI で生成したコードです。
> 生成したままの状態を保つため、ESLint と Prettier の対象外にしています。

## 今後やりたいこと

- サーバー側での絞り込み（`manualFiltering`）や、フィルターを URL に残す例
- Calendar（日付）、複数選択などのコンポーネント

## License

[MIT](LICENSE)
