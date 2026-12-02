import { zodResolver } from '@hookform/resolvers/zod';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { useForm, type Mode } from 'react-hook-form';
import type { within } from 'storybook/test';
import { expect, fn, screen, userEvent, waitFor } from 'storybook/test';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  attendanceOptions,
  interestOptions,
  prefectureOptions,
  staffOptions,
} from '@/components/floating/fixtures';
import { FormFloatingCheckboxGroup } from './form-floating-checkbox-group';
import { FormFloatingCombobox } from './form-floating-combobox';
import { FormFloatingFileGroup } from './form-floating-file-group';
import { FormFloatingInput } from './form-floating-input';
import { FormFloatingRadioGroup } from './form-floating-radio-group';
import { FormFloatingSelect } from './form-floating-select';
import { FormFloatingTextarea } from './form-floating-textarea';

const requiredText = (message: string) => z.string({ error: message }).trim().min(1, message);

/** The rules of the form. The error messages are shown under each field. */
const applicationSchema = z.object({
  name: requiredText('氏名を入力してください').max(50, '50 文字以内で入力してください'),
  email: requiredText('メールアドレスを入力してください').pipe(
    z.email('メールアドレスの形式が正しくありません'),
  ),
  // The input is text. After the check, it becomes a number.
  amount: requiredText('金額を入力してください')
    .regex(/^\d+$/, '半角数字で入力してください')
    .transform(Number)
    .refine((amount) => amount >= 1000, '1,000 円以上で入力してください'),
  prefecture: requiredText('都道府県を選択してください'),
  staff: requiredText('担当者を選択してください'),
  attendance: requiredText('参加方法を選択してください'),
  interests: z.array(z.string()).min(1, '1 つ以上選択してください'),
  note: z.string().max(200, '200 文字以内で入力してください'),
  files: z
    .array(z.object({ id: z.string(), name: z.string(), contentType: z.string() }))
    .min(1, '申込書を添付してください'),
});

type ApplicationInput = z.input<typeof applicationSchema>;
type Application = z.output<typeof applicationSchema>;

/** A fake API. In a real app, these send requests to the server. */
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const fakeApi = {
  upload: async (file: File) => {
    await wait(200);
    return { id: crypto.randomUUID(), name: file.name, contentType: file.type };
  },
  apply: async (application: Application) => {
    await wait(200);
    return application.email === 'taken@example.com'
      ? { ok: false as const, emailError: 'このメールアドレスは登録済みです' }
      : { ok: true as const };
  },
};

type ApplicationFormProps = {
  /** When to check the values */
  mode: Mode;
  onSubmit: (application: Application) => void;
};

const ApplicationForm = ({ mode, onSubmit }: ApplicationFormProps) => {
  const [submitted, setSubmitted] = useState<Application>();
  const { control, handleSubmit, setError, formState } = useForm<
    ApplicationInput,
    unknown,
    Application
  >({
    resolver: zodResolver(applicationSchema),
    mode,
    defaultValues: { name: '', email: '', amount: '', interests: [], note: '', files: [] },
  });

  const submit = handleSubmit(async (application) => {
    const result = await fakeApi.apply(application);
    if (!result.ok) {
      // An error from the server is shown in the same way as the other errors
      setError('email', { message: result.emailError }, { shouldFocus: true });
      return;
    }
    setSubmitted(application);
    onSubmit(application);
  });

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="grid gap-5">
      <FormFloatingInput control={control} name="name" label="氏名" required />
      <FormFloatingInput
        control={control}
        name="email"
        label="メールアドレス"
        type="email"
        required
        description="taken@example.com は登録済みのアドレスとして扱います"
      />
      <FormFloatingInput
        control={control}
        name="amount"
        label="金額"
        suffix="円"
        inputMode="numeric"
        required
      />
      <FormFloatingSelect
        control={control}
        name="prefecture"
        label="都道府県"
        options={prefectureOptions}
        required
      />
      <FormFloatingCombobox
        control={control}
        name="staff"
        label="担当者"
        options={staffOptions}
        required
      />
      <FormFloatingRadioGroup
        control={control}
        name="attendance"
        label="参加方法"
        options={attendanceOptions}
        required
      />
      <FormFloatingCheckboxGroup
        control={control}
        name="interests"
        label="興味のある分野"
        options={interestOptions}
        required
      />
      <FormFloatingTextarea control={control} name="note" label="備考" />
      <FormFloatingFileGroup
        control={control}
        name="files"
        label="添付ファイル"
        accept=".pdf,image/*"
        maxFiles={3}
        required
        onUpload={fakeApi.upload}
      />
      <Button type="submit" size="lg" disabled={formState.isSubmitting}>
        申し込む
      </Button>
      {submitted && (
        <section aria-labelledby="submitted-heading" className="grid gap-1">
          <h2 id="submitted-heading" className="text-sm font-medium">
            送信した値（Zod で変換した後）
          </h2>
          <pre className="overflow-x-auto rounded-lg bg-muted p-3 text-xs">
            {JSON.stringify(submitted, null, 2)}
          </pre>
        </section>
      )}
    </form>
  );
};

/**
 * An application form that uses all the components with react-hook-form and Zod.
 * Change `mode` in Controls to see when the errors appear.
 */
const meta = {
  title: 'Form/ApplicationForm',
  component: ApplicationForm,
  args: { mode: 'onTouched', onSubmit: fn() },
  argTypes: {
    mode: {
      control: 'radio',
      options: ['onSubmit', 'onTouched', 'onBlur', 'onChange', 'all'],
      description: [
        'When to check the values.',
        '- onSubmit: only when the form is sent',
        '- onTouched: when you leave a field, and after that, every change',
        '- onChange: every change',
      ].join('\n'),
    },
  },
  // Make a new form when the mode changes
  render: (args) => <ApplicationForm key={args.mode} {...args} />,
} satisfies Meta<typeof ApplicationForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ValidateOnChange: Story = {
  args: { mode: 'onChange' },
};

type Canvas = ReturnType<typeof within>;

/** Fills every field with a valid value */
const fillForm = async (canvas: Canvas, canvasElement: HTMLElement, email: string) => {
  await userEvent.type(canvas.getByRole('textbox', { name: '氏名' }), '山田 太郎');
  await userEvent.type(canvas.getByRole('textbox', { name: 'メールアドレス' }), email);
  await userEvent.type(canvas.getByRole('textbox', { name: '金額' }), '12000');

  await userEvent.click(canvas.getByRole('combobox', { name: '都道府県' }));
  await userEvent.click(await screen.findByRole('option', { name: '大阪府' }));
  await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument());

  await userEvent.click(canvas.getByRole('combobox', { name: '担当者' }));
  await userEvent.click(await screen.findByRole('option', { name: '田中 健太' }));
  await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument());

  await userEvent.click(canvas.getByRole('radio', { name: '会場' }));
  await userEvent.click(canvas.getByRole('checkbox', { name: 'フロントエンド' }));

  // The file dialog cannot be opened in a test, so we set the file on the hidden input.
  const fileInput = canvasElement.querySelector<HTMLInputElement>('input[type="file"]')!;
  await userEvent.upload(fileInput, new File(['x'], '申込書.pdf', { type: 'application/pdf' }));
  await canvas.findByRole('button', { name: '申込書.pdf をダウンロード' });
};

export const SubmitEmpty: Story = {
  name: '🧪 テスト: 空のまま送信',
  // Test scenario: hidden on the Docs page.
  // Open it in the sidebar: the Interactions panel shows each step.
  tags: ['!autodocs'],
  play: async ({ args, canvas, step }) => {
    await step('1. 何も入力せずに「申し込む」を押す', async () => {
      await userEvent.click(canvas.getByRole('button', { name: '申し込む' }));
    });

    await step('2. すべての必須項目にエラーが出て、送信はされない', async () => {
      for (const message of [
        '氏名を入力してください',
        'メールアドレスを入力してください',
        '金額を入力してください',
        '都道府県を選択してください',
        '担当者を選択してください',
        '参加方法を選択してください',
        '1 つ以上選択してください',
        '申込書を添付してください',
      ]) {
        await expect(await canvas.findByText(message)).toBeVisible();
      }
      await expect(args.onSubmit).not.toHaveBeenCalled();
    });

    await step('3. 最初のエラーの項目（氏名）にフォーカスが移る', async () => {
      await expect(canvas.getByRole('textbox', { name: '氏名' })).toHaveFocus();
    });
  },
};

export const RealtimeValidation: Story = {
  name: '🧪 テスト: リアルタイムのチェック',
  // Test scenario: hidden on the Docs page.
  // Open it in the sidebar: the Interactions panel shows each step.
  tags: ['!autodocs'],
  args: { mode: 'onTouched' },
  play: async ({ canvas, step }) => {
    const amount = canvas.getByRole('textbox', { name: '金額' });
    const message = '1,000 円以上で入力してください';

    await step('1. 入力している間は、まだエラーを出さない', async () => {
      await userEvent.type(amount, '5');
      await expect(canvas.queryByText(message)).not.toBeInTheDocument();
    });

    await step('2. 項目から離れると、チェックしてエラーを出す', async () => {
      // Click outside the fields, so no other field gets focus
      await userEvent.click(document.body);
      await expect(await canvas.findByText(message)).toBeVisible();
      await expect(amount).toBeInvalid();
    });

    await step('3. 足りないまま入力しても、エラーは残る（50 円）', async () => {
      await userEvent.type(amount, '0');
      await expect(canvas.getByText(message)).toBeVisible();
    });

    await step('4. 1,000 円以上になると、その場でエラーが消える（5000 円）', async () => {
      await userEvent.type(amount, '00');
      await waitFor(() => expect(canvas.queryByText(message)).not.toBeInTheDocument());
      await expect(amount).not.toBeInvalid();
    });

    await step('5. リストを開いている間は、項目から離れたことにしない（都道府県）', async () => {
      await userEvent.click(canvas.getByRole('combobox', { name: '都道府県' }));
      await screen.findByRole('listbox');
      await expect(canvas.queryByText('都道府県を選択してください')).not.toBeInTheDocument();
    });

    await step('6. 選ばずに閉じて、項目から離れると、エラーを出す', async () => {
      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument());
      await userEvent.click(document.body);
      await expect(await canvas.findByText('都道府県を選択してください')).toBeVisible();
    });
  },
};

export const SubmitValid: Story = {
  name: '🧪 テスト: 正しく入力して送信',
  // Test scenario: hidden on the Docs page.
  // Open it in the sidebar: the Interactions panel shows each step.
  tags: ['!autodocs'],
  play: async ({ args, canvas, canvasElement, step }) => {
    await step('1. すべての項目を正しく入力する', async () => {
      await fillForm(canvas, canvasElement, 'taro@example.com');
    });

    await step('2. 送信すると、Zod で変換した値が渡る（金額は数値）', async () => {
      await userEvent.click(canvas.getByRole('button', { name: '申し込む' }));
      await waitFor(() =>
        expect(args.onSubmit).toHaveBeenCalledWith({
          name: '山田 太郎',
          email: 'taro@example.com',
          amount: 12000,
          prefecture: 'osaka',
          staff: 'tanaka',
          attendance: 'venue',
          interests: ['frontend'],
          note: '',
          files: [expect.objectContaining({ name: '申込書.pdf' })],
        }),
      );
    });
  },
};

export const ServerError: Story = {
  name: '🧪 テスト: サーバーのエラーを表示',
  // Test scenario: hidden on the Docs page.
  // Open it in the sidebar: the Interactions panel shows each step.
  tags: ['!autodocs'],
  play: async ({ args, canvas, canvasElement, step }) => {
    const email = canvas.getByRole('textbox', { name: 'メールアドレス' });

    await step('1. 登録済みのメールアドレスで送信する', async () => {
      await fillForm(canvas, canvasElement, 'taken@example.com');
      await userEvent.click(canvas.getByRole('button', { name: '申し込む' }));
    });

    await step('2. サーバーのエラーがメールアドレスの下に出て、フォーカスが移る', async () => {
      await expect(await canvas.findByText('このメールアドレスは登録済みです')).toBeVisible();
      await expect(email).toHaveFocus();
      await expect(args.onSubmit).not.toHaveBeenCalled();
    });
  },
};
