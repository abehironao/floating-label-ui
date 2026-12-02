/** 1536 -> "1.5 KB", 2_500_000 -> "2.4 MB" */
export const formatFileSize = (bytes: number): string => {
  const units = ['B', 'KB', 'MB', 'GB'];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  const digits = unit === 0 || value >= 10 ? 0 : 1;
  return `${value.toFixed(digits)} ${units[unit]}`;
};

/**
 * Checks a file against the `accept` attribute format, e.g. ".pdf,image/*".
 * The browser checks `accept` only in the file dialog, not for drag and drop, so we check it here too.
 */
export const matchesAccept = (file: File, accept?: string): boolean => {
  if (!accept) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();

  return accept
    .split(',')
    .map((rule) => rule.trim().toLowerCase())
    .filter(Boolean)
    .some((rule) => {
      if (rule.startsWith('.')) return name.endsWith(rule);
      if (rule.endsWith('/*')) return type.startsWith(rule.slice(0, -1));
      return type === rule;
    });
};

type ValidateOptions = {
  accept?: string;
  maxSize?: number;
  /** How many more files can be added. `undefined` means no limit. */
  remaining?: number;
};

/** Splits the files into the ones we can add and the error messages for the others. */
export const validateFiles = (files: File[], { accept, maxSize, remaining }: ValidateOptions) => {
  const accepted: File[] = [];
  const errors: string[] = [];

  for (const file of files) {
    if (!matchesAccept(file, accept)) {
      errors.push(`${file.name} は対応していない形式です`);
    } else if (maxSize !== undefined && file.size > maxSize) {
      errors.push(`${file.name} は ${formatFileSize(maxSize)} を超えています`);
    } else {
      accepted.push(file);
    }
  }

  if (remaining !== undefined && accepted.length > remaining) {
    const skipped = accepted.splice(remaining);
    errors.push(
      `上限を超えたため、${skipped.map((file) => file.name).join('、')} は追加できませんでした`,
    );
  }

  return { accepted, errors };
};
