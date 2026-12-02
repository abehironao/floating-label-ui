import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { attendanceOptions, interestOptions, prefectureOptions, staffOptions } from './fixtures';
import { FloatingCheckboxGroup } from './floating-checkbox-group';
import { FloatingCombobox } from './floating-combobox';
import { FloatingFileGroup, type FloatingFileItem } from './floating-file-group';
import { FloatingInput } from './floating-input';
import { FloatingRadioGroup } from './floating-radio-group';
import { FloatingSelect } from './floating-select';
import { FloatingTextarea } from './floating-textarea';

const meta = {
  title: 'Floating/Overview',
  parameters: { layout: 'padded' },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const AllFields = () => {
  const [name, setName] = useState<string>();
  const [amount, setAmount] = useState<string>();
  const [prefecture, setPrefecture] = useState<string>();
  const [staff, setStaff] = useState<string>();
  const [attendance, setAttendance] = useState<string>();
  const [interests, setInterests] = useState<string[]>([]);
  const [files, setFiles] = useState<FloatingFileItem[]>([]);
  const [note, setNote] = useState<string>();

  return (
    <div className="grid gap-5">
      <FloatingInput label="氏名" value={name} onValueChange={setName} />
      <FloatingInput
        label="金額"
        suffix="円"
        inputMode="numeric"
        value={amount}
        onValueChange={setAmount}
      />
      <FloatingSelect
        label="都道府県"
        options={prefectureOptions}
        value={prefecture}
        onValueChange={setPrefecture}
      />
      <FloatingCombobox
        label="担当者"
        options={staffOptions}
        value={staff}
        onValueChange={setStaff}
      />
      <FloatingRadioGroup
        label="参加方法"
        options={attendanceOptions}
        value={attendance}
        onValueChange={setAttendance}
      />
      <FloatingCheckboxGroup
        label="興味のある分野"
        options={interestOptions}
        value={interests}
        onValueChange={setInterests}
      />
      <FloatingTextarea label="備考" value={note} onValueChange={setNote} />
      <FloatingFileGroup
        label="添付ファイル"
        files={files}
        maxFiles={3}
        onAdd={(added) =>
          setFiles((current) => [
            ...current,
            ...added.map((file) => ({ id: crypto.randomUUID(), name: file.name, size: file.size })),
          ])
        }
        onRemove={(removed) => setFiles((current) => current.filter((f) => f.id !== removed.id))}
      />
    </div>
  );
};

/** All components together. The same height and the same label motion. */
export const AllComponents: Story = {
  render: () => <AllFields />,
};
