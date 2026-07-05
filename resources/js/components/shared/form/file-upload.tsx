import { UploadCloud, X } from 'lucide-react';
import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type FileUploadProps = {
    value?: File | null;
    onChange: (file: File | null) => void;
    accept?: Record<string, string[]>;
    maxSizeMb?: number;
    previewUrl?: string | null;
    className?: string;
};

export function FileUpload({
    value,
    onChange,
    accept = { 'image/*': ['.png', '.jpg', '.jpeg', '.webp'] },
    maxSizeMb = 5,
    previewUrl,
    className,
}: FileUploadProps) {
    const onDrop = useCallback(
        (acceptedFiles: File[]) => {
            onChange(acceptedFiles[0] ?? null);
        },
        [onChange],
    );

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept,
        maxSize: maxSizeMb * 1024 * 1024,
        maxFiles: 1,
    });

    const preview = value ? URL.createObjectURL(value) : previewUrl;

    return (
        <div className={cn('space-y-3', className)}>
            <div
                {...getRootProps()}
                className={cn(
                    'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-md border border-dashed p-6 text-center transition-colors',
                    isDragActive
                        ? 'border-primary bg-accent'
                        : 'border-input hover:bg-accent/50',
                )}
            >
                <input {...getInputProps()} />
                <UploadCloud className="size-6 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                    {isDragActive
                        ? 'Drop the file here...'
                        : 'Drag & drop a file, or click to select'}
                </p>
            </div>

            {preview && (
                <div className="flex items-center gap-3">
                    <img
                        src={preview}
                        alt="Preview"
                        className="size-12 rounded-md object-cover"
                    />
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => onChange(null)}
                    >
                        <X className="size-4" />
                        Remove
                    </Button>
                </div>
            )}
        </div>
    );
}
