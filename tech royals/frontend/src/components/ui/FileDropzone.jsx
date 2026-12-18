import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Trash2, AlertCircle } from 'lucide-react';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

export function FileDropzone({ file, onChange, error: externalError }) {
  const inputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);
  const [localError, setLocalError] = useState('');
  const [previewUrl, setPreviewUrl] = useState(null);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return undefined;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function validateAndSet(selected) {
    if (!selected) return;
    if (!ALLOWED_TYPES.includes(selected.type)) {
      setLocalError('Unsupported format. Please upload a JPG, PNG, or WEBP image.');
      onChange(null);
      return;
    }
    if (selected.size > MAX_BYTES) {
      setLocalError(
        `File is too large (${(selected.size / (1024 * 1024)).toFixed(1)} MB). Max size is 5 MB.`
      );
      onChange(null);
      return;
    }
    setLocalError('');
    onChange(selected);
  }

  const displayError = localError || externalError;

  return (
    <div>
      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
        Photo Evidence (Optional · JPG, PNG, WEBP up to 5 MB)
      </label>

      {!file ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            validateAndSet(e.dataTransfer.files?.[0]);
          }}
          onClick={() => inputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          className={`flex flex-col items-center justify-center rounded-card border-2 border-dashed px-6 py-7 text-center cursor-pointer transition-colors duration-150 ${
            dragActive
              ? 'border-indigo-500 bg-indigo-50/70'
              : displayError
              ? 'border-rose-300 bg-rose-50/40'
              : 'border-slate-300 bg-slate-50/60 hover:border-indigo-400 hover:bg-slate-50'
          }`}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white border border-slate-200 text-indigo-600 shadow-sm mb-2.5">
            <ImagePlus className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="text-sm font-semibold text-slate-800">
            Drag &amp; drop an image here, or <span className="text-indigo-600">browse</span>
          </p>
          <p className="mt-1 text-xs text-slate-500">JPG, PNG, or WEBP · Max 5 MB</p>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => {
              validateAndSet(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </div>
      ) : (
        <div className="relative overflow-hidden rounded-card border border-slate-200 bg-white p-3 shadow-card">
          <div className="flex items-center gap-3.5">
            {previewUrl && (
              <img
                src={previewUrl}
                alt="Issue upload preview"
                className="h-20 w-28 rounded-control object-cover border border-slate-200 shrink-0"
              />
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-900 truncate">{file.name}</p>
              <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                {(file.size / 1024).toFixed(0)} KB · {file.type.replace('image/', '').toUpperCase()}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setLocalError('');
                onChange(null);
              }}
              aria-label="Remove uploaded image"
              className="inline-flex items-center gap-1 rounded-control border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove
            </button>
          </div>
        </div>
      )}

      {displayError && (
        <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-rose-600">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{displayError}</span>
        </p>
      )}
    </div>
  );
}
