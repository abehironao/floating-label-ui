import { DownloadIcon, FileTextIcon, ImageIcon, UploadIcon, XIcon } from 'lucide-react';
import { useRef, useState, type DragEvent, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { useFloatingFieldIds, type FloatingCommonProps } from './floating-field';
import { formatFileSize, validateFiles } from './file-utils';
import { FloatingGroupField } from './floating-group-field';

/** A file in the list. It can be a file that is already uploaded. */
export type FloatingFileItem = {
  id: string;
  name: string;
  /** Bytes */
  size?: number;
};

export type FloatingFileGroupProps = FloatingCommonProps & {
  id?: string;
  files: readonly FloatingFileItem[];
  /**
   * Called with the files that passed the checks.
   * Uploading is the parent's job, so this component works with any server or storage.
   */
  onAdd?: (files: File[]) => void;
  onRemove?: (file: FloatingFileItem) => void;
  /** When it is set, each file has a download button. */
  onDownload?: (file: FloatingFileItem) => void;
  /** Same format as the `accept` attribute, e.g. ".pdf,image/*" */
  accept?: string;
  /** Bytes */
  maxSize?: number;
  maxFiles?: number;
};

const IMAGE_EXTENSIONS = /\.(png|jpe?g|gif|webp|svg)$/i;

/** File list with add (button or drag and drop), download and remove. */
export const FloatingFileGroup = ({
  id,
  label,
  error,
  description,
  required,
  disabled,
  className,
  files,
  onAdd,
  onRemove,
  onDownload,
  accept,
  maxSize,
  maxFiles,
}: FloatingFileGroupProps) => {
  const ids = useFloatingFieldIds({ id, error, description });
  const inputRef = useRef<HTMLInputElement>(null);
  const [rejections, setRejections] = useState<string[]>([]);
  const [dragging, setDragging] = useState(false);

  const remaining = maxFiles === undefined ? undefined : Math.max(maxFiles - files.length, 0);
  const full = remaining === 0;
  const canAdd = !disabled && !full;

  const addFiles = (selected: File[]) => {
    if (!canAdd || selected.length === 0) return;
    const { accepted, errors } = validateFiles(selected, { accept, maxSize, remaining });
    setRejections(errors);
    if (accepted.length > 0) onAdd?.(accepted);
  };

  const handleDragOver = (event: DragEvent) => {
    if (!canAdd) return;
    // Needed to allow dropping
    event.preventDefault();
    setDragging(true);
  };

  const handleDrop = (event: DragEvent) => {
    event.preventDefault();
    setDragging(false);
    addFiles(Array.from(event.dataTransfer.files));
  };

  // The error from the parent comes first. Messages from the checks are shown when there is none.
  const message = error ?? (rejections.length > 0 ? rejections.join('\n') : undefined);

  return (
    <FloatingGroupField
      ids={ids}
      label={label}
      error={message}
      description={description}
      required={required}
      disabled={disabled}
      liveMessage
      className={className}
    >
      <div className="flex flex-col gap-2 pt-1">
        {files.length > 0 && (
          <ul className="flex flex-col gap-1" aria-label={`${label}の一覧`}>
            {files.map((file) => {
              const Icon = IMAGE_EXTENSIONS.test(file.name) ? ImageIcon : FileTextIcon;
              return (
                <li
                  key={file.id}
                  className="flex min-h-9 items-center gap-2 rounded-md bg-muted/50 px-2 text-sm"
                >
                  <Icon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                  <span className="min-w-0 flex-1 truncate" title={file.name}>
                    {file.name}
                  </span>
                  {file.size !== undefined && (
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {formatFileSize(file.size)}
                    </span>
                  )}
                  {onDownload && (
                    <IconButton
                      label={`${file.name} をダウンロード`}
                      onClick={() => onDownload(file)}
                    >
                      <DownloadIcon />
                    </IconButton>
                  )}
                  {onRemove && !disabled && (
                    <IconButton label={`${file.name} を削除`} onClick={() => onRemove(file)}>
                      <XIcon />
                    </IconButton>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        {/* Keyboard and screen reader users use this button. Drag and drop is an extra. */}
        <button
          type="button"
          disabled={!canAdd}
          onClick={() => inputRef.current?.click()}
          onDragOver={handleDragOver}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          data-dragging={dragging}
          className={cn(
            'flex min-h-12 w-full flex-col items-center justify-center gap-0.5 rounded-md border border-dashed border-input px-3 py-2 text-sm text-muted-foreground transition-colors outline-none',
            'hover:bg-muted/50 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50',
            'data-[dragging=true]:border-ring data-[dragging=true]:bg-muted',
            'disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent',
          )}
        >
          <span className="flex items-center gap-1.5 text-foreground">
            <UploadIcon aria-hidden className="size-4" />
            {full ? '上限に達しました' : 'ファイルを追加'}
          </span>
          <span className="text-xs">
            {full ? `${maxFiles} 個まで追加できます` : 'またはここにドラッグ＆ドロップ'}
            {maxFiles !== undefined && !full && `（${files.length} / ${maxFiles}）`}
          </span>
        </button>
        <input
          ref={inputRef}
          type="file"
          hidden
          multiple={remaining === undefined || remaining > 1}
          accept={accept}
          onChange={(event) => {
            addFiles(Array.from(event.target.files ?? []));
            // Allow selecting the same file again
            event.target.value = '';
          }}
        />
      </div>
    </FloatingGroupField>
  );
};

const IconButton = ({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    onClick={onClick}
    className="inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 [&_svg]:size-4"
  >
    {children}
  </button>
);
