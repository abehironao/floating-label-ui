# Floating Label UI

[![CI](https://github.com/abehironao/floating-label-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/abehironao/floating-label-ui/actions/workflows/ci.yml)

**フローティングラベル** の入力コンポーネント集です。
shadcn/ui（Radix UI ＋ Tailwind CSS）の上に作り、Storybook で動きとテストを確認できます。

**▶ Storybook: https://abehironao.github.io/floating-label-ui/**

<img src="docs/images/overview.png" alt="フローティングラベルの入力コンポーネント" width="432">

ラベルは、空のときは入力欄の中にあり、フォーカスしたときや値があるときは枠の上に移動します。
ラベルが常に見えるので、プレースホルダーだけの入力欄と違い「何の項目か」が分からなくなりません。

## コンポーネント

| コンポーネント          | 内容                                                                                                   |
| ----------------------- | ------------------------------------------------------------------------------------------------------ |
| `FloatingInput`         | テキスト入力。単位などのサフィックス（例: `円`）を表示できる                                           |
| `FloatingTextarea`      | 複数行のテキスト入力。文字に合わせて高さが伸びる                                                       |
| `FloatingSelect`        | 選択肢が少ないときのセレクトボックス                                                                   |
| `FloatingCombobox`      | 検索できるセレクトボックス。同じ項目をもう一度選ぶと解除                                               |
| `FloatingRadioGroup`    | ラジオボタン。少ない選択肢から 1 つ選ぶ。横並び / 縦並び                                               |
| `FloatingCheckboxGroup` | チェックボックス。複数選ぶ。値は選択肢の並び順になる                                                   |
| `FloatingFileGroup`     | ファイルの一覧と追加（ボタン / ドラッグ＆ドロップ）、ダウンロード、削除。形式・サイズ・個数をチェック  |
| `FloatingFileIcons`     | ファイルをアイコンで表示する 1 行のファイル欄。確認してダウンロード、PDF・画像のプレビュー、削除モード |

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
        File["FloatingFileGroup"] --> Group
        FileIcons["FloatingFileIcons"] --> Field
    end
    subgraph ui["src/components/ui（shadcn/ui が生成）"]
        UI["Input / Textarea / Select / Popover / Command<br/>RadioGroup / Checkbox"]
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

### 4. ファイルのアップロードは親に任せる

`FloatingFileGroup` は、チェックを通ったファイルを `onAdd(files)` で渡すだけで、送信はしません。
S3 や API など、送信先がどこでもそのまま使えます。

- ドラッグ＆ドロップではブラウザの `accept` チェックが効かないため、形式・サイズ・個数を部品の中でもチェックします
- 追加できなかった理由は `aria-live` で読み上げます
- ダウンロード・削除のボタンは「申込書.pdf を削除」のように、どのファイルの操作かが分かる名前にしています

ファイル欄は 2 種類あります。

- **FloatingFileGroup**: ファイル名とサイズを一覧で表示します。ドラッグ＆ドロップで複数まとめて追加できます
- **FloatingFileIcons**: ほかの入力欄と **同じ高さの 1 行** に収まります。ファイルの種類はアイコンで表し、名前はツールチップで表示します。フォームの中で、ほかの項目と同じ列に並べられます

### 5. ラッパーを薄く書ける設計

各コンポーネントは `value` と `onValueChange` だけで動き、フォームライブラリなどに依存しません。
そのため、react-hook-form や TanStack Table とつなぐときも、数行のラッパーで済みます（今後追加予定）。

## 技術スタック

| 分類     | 使用技術                                                         |
| -------- | ---------------------------------------------------------------- |
| 言語     | TypeScript                                                       |
| UI       | React 19、shadcn/ui（Radix UI）、Tailwind CSS v4、cmdk           |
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

| コマンド               | 内容                                     |
| ---------------------- | ---------------------------------------- |
| `pnpm storybook`       | Storybook を起動                         |
| `pnpm test`            | すべてのストーリーをブラウザでテスト     |
| `pnpm build-storybook` | Storybook をビルド（`storybook-static`） |
| `pnpm lint`            | ESLint                                   |
| `pnpm format`          | Prettier で整形                          |
| `pnpm typecheck`       | 型チェック                               |

## ディレクトリ構成

```
src/
├── components/
│   ├── floating/           # フローティングラベルのコンポーネント（自分で作った部分）
│   │   ├── floating-field.tsx    # 共通の枠
│   │   ├── floating-*.tsx
│   │   └── *.stories.tsx         # ストーリー ＝ テスト
│   └── ui/                 # shadcn/ui の CLI で生成したコンポーネント
├── lib/utils.ts
└── styles/globals.css      # Tailwind CSS とテーマ
.storybook/                 # Storybook とテストの設定
```

> `src/components/ui` は shadcn/ui の CLI で生成したコードです。
> 生成したままの状態を保つため、ESLint と Prettier の対象外にしています。

## 今後やりたいこと

- react-hook-form ＋ Zod とつなぐ Form 用のラッパー
- TanStack Table の列フィルターとつなぐ Filter 用のラッパー
- Calendar（日付）、複数選択などのコンポーネント

## License

[MIT](LICENSE)
