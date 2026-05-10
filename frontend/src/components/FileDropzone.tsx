import { FileImage, FileVideo, UploadCloud, X } from "lucide-react";

interface FileDropzoneProps {
  acceptedTypes: string;
  helperText: string;
  label: string;
  file: File | null;
  previewUrl: string | null;
  onFileSelect: (file: File | null, previewUrl: string | null) => void;
}

function isVideo(file: File | null) {
  return Boolean(file?.type.startsWith("video/"));
}

export function FileDropzone({
  acceptedTypes,
  helperText,
  label,
  file,
  previewUrl,
  onFileSelect,
}: FileDropzoneProps) {
  const handleFile = (nextFile: File | null) => {
    if (!nextFile) {
      onFileSelect(null, null);
      return;
    }

    const nextPreview = URL.createObjectURL(nextFile);
    onFileSelect(nextFile, nextPreview);
  };

  return (
    <div className="glass-panel rounded-[28px] p-5 shadow-panel">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="ops-label">{label}</div>
          <p className="mt-2 text-sm text-slate-400">{helperText}</p>
        </div>
        {file ? (
          <button
            type="button"
            onClick={() => handleFile(null)}
            className="rounded-full border border-white/10 p-2 text-slate-300 transition hover:border-danger/50 hover:text-danger"
            aria-label={`Remove ${label}`}
          >
            <X size={16} />
          </button>
        ) : null}
      </div>

      <label className="mt-5 block cursor-pointer">
        <input
          className="hidden"
          type="file"
          accept={acceptedTypes}
          onChange={(event) => handleFile(event.target.files?.[0] ?? null)}
        />

        <div className="group relative overflow-hidden rounded-[24px] border border-dashed border-white/12 bg-white/[0.025] px-4 py-8 text-center transition hover:border-brand-400/35 hover:bg-brand-400/[0.05]">
          <div className="absolute inset-0 ops-grid opacity-50" />

          {file && previewUrl ? (
            <div className="relative space-y-4">
              <div className="mx-auto flex max-w-sm justify-center">
                {isVideo(file) ? (
                  <video
                    className="max-h-56 rounded-2xl border border-white/10 object-cover shadow-panel"
                    src={previewUrl}
                    controls
                  />
                ) : (
                  <img
                    className="max-h-56 rounded-2xl border border-white/10 object-cover shadow-panel"
                    src={previewUrl}
                    alt={`${label} preview`}
                  />
                )}
              </div>
              <div className="flex items-center justify-center gap-3 text-sm text-slate-200">
                {isVideo(file) ? <FileVideo size={18} /> : <FileImage size={18} />}
                <span>{file.name}</span>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-slate-400">
                <span className="rounded-full border border-white/10 px-3 py-1">
                  {(file.size / (1024 * 1024)).toFixed(2)} MB
                </span>
                <span className="rounded-full border border-white/10 px-3 py-1">
                  {isVideo(file) ? "Video evidence" : "Image evidence"}
                </span>
              </div>
            </div>
          ) : (
            <div className="relative flex flex-col items-center gap-4">
              <div className="rounded-full border border-white/10 bg-white/5 p-4 text-brand-300 shadow-glow">
                <UploadCloud size={28} />
              </div>
              <div>
                <div className="font-display text-xl font-semibold text-white">Attach proof of load</div>
                <p className="mt-2 text-sm text-slate-400">Choose a file from mobile gallery, desktop, or dispatch folder.</p>
              </div>
            </div>
          )}
        </div>
      </label>
    </div>
  );
}
