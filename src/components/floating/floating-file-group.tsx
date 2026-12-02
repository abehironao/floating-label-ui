import {
  CheckIcon,
  FileIcon,
  FileImageIcon,
  FileSpreadsheetIcon,
  FileTextIcon,
  FileUpIcon,
  PresentationIcon,
  Trash2Icon,
  XIcon,
  type LucideIcon,
} from 'lucide-react';
import { useRef, useState, type ReactNode, type Ref } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { FloatingField, useFloatingFieldIds, type FloatingCommonProps } from './floating-field';
import { validateFiles } from './file-utils';
import { isLeaving, useFocusHandle, type FloatingFocusHandle } from './focus';

export type FloatingFileItem = {
  id: string;
  name: string;
  /** MIME type. Used for the icon and to decide if the file can be previewed. */
  contentType: string;
  /** The file cannot be opened (e.g. still being scanned) */
  disabled?: boolean;
  /** Default: true */
  deletable?: boolean;
};

export type FloatingFileGroupProps = FloatingCommonProps & {
  id?: string;
  files: readonly FloatingFileItem[];
  /** One file at a time. Uploading is the parent's job. */
  onUpload?: (file: File) => void;
  onDownload?: (file: FloatingFileItem) => void;
  onDelete?: (file: FloatingFileItem) => void;
  /**
   * When it is set, PDF and image files open a preview instead of the download dialog.
   * Return a URL that the browser can show (e.g. a signed URL).
   */
  previewAction?: (file: FloatingFileItem) => Promise<{ url: string }> | { url: string };
  /** Same format as the `accept` attribute, e.g. ".pdf,image/*" */
  accept?: string;
  /** Bytes */
  maxSize?: number;
  maxFiles?: number;
  /** Only view and download. No upload and no delete. */
  readOnly?: boolean;
  /** Called when focus leaves the field (not when a dialog opens) */
  onBlur?: () => void;
  /** `focus()` moves to the first button that can be used */
  ref?: Ref<FloatingFocusHandle>;
};

type FileKind = { icon: LucideIcon; className: string };

const getFileKind = (contentType: string): FileKind => {
  const type = contentType.toLowerCase();
  if (type.includes('pdf')) return { icon: FileTextIcon, className: 'text-red-600' };
  if (type.includes('spreadsheet') || type.includes('excel') || type.includes('csv'))
    return { icon: FileSpreadsheetIcon, className: 'text-green-700' };
  if (type.includes('word')) return { icon: FileTextIcon, className: 'text-blue-600' };
  if (type.includes('presentation') || type.includes('powerpoint'))
    return { icon: PresentationIcon, className: 'text-orange-600' };
  if (type.startsWith('image/')) return { icon: FileImageIcon, className: 'text-purple-600' };
  return { icon: FileIcon, className: 'text-muted-foreground' };
};

const isPreviewable = (contentType: string) =>
  contentType.includes('pdf') || contentType.startsWith('image/');

type Confirm = { type: 'download' | 'delete'; file: FloatingFileItem };
type Preview = { file: FloatingFileItem; url?: string; error?: string };

/**
 * Files shown as icons, in one line with the same height as the other fields.
 * Click an icon to download (or preview), use the trash button to delete, and the upload button to add.
 */
export const FloatingFileGroup = ({
  id,
  label,
  error,
  description,
  required,
  disabled,
  className,
  files,
  onUpload,
  onDownload,
  onDelete,
  previewAction,
  accept,
  maxSize,
  maxFiles,
  readOnly,
  onBlur,
  ref,
}: FloatingFileGroupProps) => {
  const ids = useFloatingFieldIds({ id, error, description });
  const inputRef = useRef<HTMLInputElement>(null);
  const groupRef = useRef<HTMLDivElement>(null);
  useFocusHandle(ref, groupRef, ['button:not(:disabled)']);
  const [deleteMode, setDeleteMode] = useState(false);
  const [confirm, setConfirm] = useState<Confirm>();
  const [preview, setPreview] = useState<Preview>();
  const [rejection, setRejection] = useState<string>();
  // True while a dialog is open. See isLeaving.
  const dialogOpenRef = useRef(false);

  const full = maxFiles !== undefined && files.length >= maxFiles;
  const canDelete = (file: FloatingFileItem) => file.deletable !== false;
  // Leave delete mode when there is nothing left to delete
  const inDeleteMode = deleteMode && files.some(canDelete);

  const openFile = async (file: FloatingFileItem) => {
    dialogOpenRef.current = true;
    if (inDeleteMode) {
      setConfirm({ type: 'delete', file });
      return;
    }
    if (previewAction && isPreviewable(file.contentType)) {
      setPreview({ file });
      try {
        const { url } = await previewAction(file);
        setPreview({ file, url });
      } catch {
        setPreview({ file, error: 'プレビューを表示できませんでした' });
      }
      return;
    }
    setConfirm({ type: 'download', file });
  };

  const upload = (file: File | undefined) => {
    if (!file) return;
    const { accepted, errors } = validateFiles([file], { accept, maxSize });
    setRejection(errors[0]);
    if (accepted[0]) onUpload?.(accepted[0]);
  };

  const message = error ?? rejection;

  return (
    <TooltipProvider>
      <FloatingField
        ids={ids}
        label={label}
        // Same as Select: the label moves up when there is a value (a file)
        floated={files.length > 0}
        floatOnFocus={false}
        labelForGroup
        liveMessage
        error={message}
        description={description}
        required={required}
        disabled={disabled}
        className={className}
      >
        <div
          ref={groupRef}
          // Focus moves into the dialogs while they are open. That is not "leaving" the field.
          onBlur={(event) => {
            if (!dialogOpenRef.current && isLeaving(event)) onBlur?.();
          }}
          role="group"
          aria-labelledby={ids.labelId}
          aria-describedby={message || description ? ids.messageId : undefined}
          data-invalid={Boolean(message)}
          data-disabled={disabled}
          className={cn(
            'flex min-h-12 w-full items-center gap-1 rounded-lg border border-input bg-transparent py-1 pr-1.5 pl-2 transition-colors dark:bg-input/30',
            'focus-within:border-ring',
            'data-[invalid=true]:border-destructive data-[invalid=true]:ring-3 data-[invalid=true]:ring-destructive/20',
            'data-[disabled=true]:bg-input/50',
          )}
        >
          <ul className="flex min-w-0 flex-1 flex-wrap items-center gap-0.5">
            {files.map((file) => {
              const { icon: Icon, className: iconClassName } = getFileKind(file.contentType);
              const deleting = inDeleteMode && canDelete(file);
              const unavailable = disabled || file.disabled || (inDeleteMode && !canDelete(file));
              const action = deleting
                ? '削除'
                : previewAction && isPreviewable(file.contentType)
                  ? 'プレビュー'
                  : 'ダウンロード';

              return (
                <li key={file.id}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        aria-label={`${file.name} を${action}`}
                        disabled={unavailable}
                        onClick={() => void openFile(file)}
                        className="relative inline-flex size-8 items-center justify-center rounded-md transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Icon aria-hidden className={cn('size-5', iconClassName)} />
                        {deleting && (
                          <XIcon
                            aria-hidden
                            className="absolute top-0 right-0 size-3.5 rounded-full bg-destructive p-0.5 text-white"
                          />
                        )}
                      </button>
                    </TooltipTrigger>
                    <TooltipContent>{file.name}</TooltipContent>
                  </Tooltip>
                </li>
              );
            })}
          </ul>

          {!readOnly && (
            <div className="flex shrink-0 items-center gap-0.5">
              {files.some(canDelete) && (
                <ToolButton
                  label="削除モード"
                  pressed={inDeleteMode}
                  disabled={disabled}
                  onClick={() => setDeleteMode((current) => !current)}
                >
                  {inDeleteMode ? (
                    <CheckIcon className="text-primary" />
                  ) : (
                    <Trash2Icon className="text-destructive" />
                  )}
                </ToolButton>
              )}
              <ToolButton
                label={full ? `ファイルを追加（${maxFiles} 個まで）` : 'ファイルを追加'}
                disabled={disabled || inDeleteMode || full}
                onClick={() => inputRef.current?.click()}
              >
                <FileUpIcon className="text-primary" />
              </ToolButton>
              <input
                ref={inputRef}
                type="file"
                hidden
                accept={accept}
                onChange={(event) => {
                  upload(event.target.files?.[0]);
                  // Allow selecting the same file again
                  event.target.value = '';
                }}
              />
            </div>
          )}
        </div>
      </FloatingField>

      <AlertDialog
        open={Boolean(confirm)}
        onOpenChange={(open) => {
          if (open) return;
          dialogOpenRef.current = false;
          setConfirm(undefined);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirm?.file.name} を{confirm?.type === 'delete' ? '削除' : 'ダウンロード'}します
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirm?.type === 'delete'
                ? '削除したファイルは元に戻せません。'
                : 'ファイルをダウンロードしてよろしいですか？'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>キャンセル</AlertDialogCancel>
            <AlertDialogAction
              variant={confirm?.type === 'delete' ? 'destructive' : 'default'}
              onClick={() => {
                if (!confirm) return;
                if (confirm.type === 'delete') onDelete?.(confirm.file);
                else onDownload?.(confirm.file);
              }}
            >
              {confirm?.type === 'delete' ? '削除' : 'ダウンロード'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog
        open={Boolean(preview)}
        onOpenChange={(open) => {
          if (open) return;
          dialogOpenRef.current = false;
          setPreview(undefined);
        }}
      >
        <DialogContent className="sm:max-w-3xl" aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle className="truncate pr-6">{preview?.file.name}</DialogTitle>
          </DialogHeader>
          <div className="flex min-h-48 items-center justify-center rounded-md bg-muted/50">
            {preview?.error ? (
              <p className="text-sm text-destructive">{preview.error}</p>
            ) : !preview?.url ? (
              <p className="text-sm text-muted-foreground">読み込み中…</p>
            ) : preview.file.contentType.startsWith('image/') ? (
              <img
                src={preview.url}
                alt={preview.file.name}
                className="max-h-[70vh] max-w-full object-contain"
              />
            ) : (
              <iframe src={preview.url} title={preview.file.name} className="h-[70vh] w-full" />
            )}
          </div>
          {onDownload && preview && (
            <DialogFooter>
              <Button variant="outline" onClick={() => onDownload(preview.file)}>
                ダウンロード
              </Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  );
};

const ToolButton = ({
  label,
  pressed,
  disabled,
  onClick,
  children,
}: {
  label: string;
  /** For toggle buttons */
  pressed?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) => (
  <Tooltip>
    <TooltipTrigger asChild>
      <button
        type="button"
        aria-label={label}
        aria-pressed={pressed}
        disabled={disabled}
        onClick={onClick}
        className="inline-flex size-8 items-center justify-center rounded-md transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-40 [&_svg]:size-[18px]"
      >
        {children}
      </button>
    </TooltipTrigger>
    <TooltipContent>{pressed ? `${label}を終わる` : label}</TooltipContent>
  </Tooltip>
);
