import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ImageIcon, Loader2, Plus, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { acceptFor, deletePortfolioFile, uploadPortfolioFile, type PortfolioBucket } from "@/lib/uploads";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

type Props = {
  label: string;
  hint?: string;
  value: string[];
  onChange: (urls: string[]) => void;
  bucket: PortfolioBucket;
  prefix: string;
  className?: string;
};

export function MultiImageUploadField({ label, hint, value, onChange, bucket, prefix, className }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [urlInput, setUrlInput] = useState("");

  const handleFiles = async (files: FileList | null) => {
    const picked = Array.from(files ?? []);
    if (!picked.length) return;
    setUploading(true);
    setProgress({ done: 0, total: picked.length });
    const added: string[] = [];
    let firstError: string | null = null;
    let failed = 0;
    for (const file of picked) {
      try {
        added.push(await uploadPortfolioFile(file, bucket, prefix));
      } catch (e) {
        failed += 1;
        if (!firstError) firstError = e instanceof Error ? e.message : "Upload failed";
      }
      setProgress(current => ({ ...current, done: current.done + 1 }));
    }
    if (added.length) onChange([...value, ...added]);
    if (failed) toast.error(failed === 1 ? firstError ?? "Upload failed" : `${failed} of ${picked.length} images failed to upload`);
    else toast.success(`${added.length} image${added.length === 1 ? "" : "s"} uploaded`);
    setUploading(false);
    setProgress({ done: 0, total: 0 });
    if (inputRef.current) inputRef.current.value = "";
  };

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= value.length) return;
    const next = [...value];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  const remove = (index: number) => {
    const url = value[index];
    onChange(value.filter((_, i) => i !== index));
    void deletePortfolioFile(url, bucket).catch(() => {});
  };

  const addUrl = () => {
    const url = urlInput.trim();
    if (!url) return;
    onChange([...value, url]);
    setUrlInput("");
  };

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Label className="text-muted-foreground">{label}</Label>
        <Button type="button" variant="outline" size="sm" onClick={() => inputRef.current?.click()} disabled={uploading} className="gap-2">
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          {uploading ? `Uploading ${progress.done}/${progress.total}` : "Add images"}
        </Button>
        <input ref={inputRef} type="file" accept={acceptFor(bucket, "image")} multiple className="hidden" onChange={e => void handleFiles(e.target.files)} />
      </div>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}

      {value.length > 0 ? (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {value.map((url, index) => (
            <div key={`${url}-${index}`} className="relative overflow-hidden rounded-lg border border-border/60 bg-muted/40">
              <img src={url} alt="" className="aspect-video w-full object-cover" />
              <span className="absolute left-1.5 top-1.5 rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-semibold text-white">{index + 1}</span>
              <div className="absolute inset-x-1 bottom-1 flex items-center justify-between gap-1">
                <div className="flex gap-1">
                  <Button type="button" size="icon" variant="secondary" disabled={index === 0} onClick={() => move(index, -1)} aria-label="Move earlier" className="h-6 w-6 bg-black/60 text-white hover:bg-black/80">
                    <ArrowLeft className="h-3 w-3" />
                  </Button>
                  <Button type="button" size="icon" variant="secondary" disabled={index === value.length - 1} onClick={() => move(index, 1)} aria-label="Move later" className="h-6 w-6 bg-black/60 text-white hover:bg-black/80">
                    <ArrowRight className="h-3 w-3" />
                  </Button>
                </div>
                <Button type="button" size="icon" variant="secondary" onClick={() => remove(index)} aria-label="Remove image" className="h-6 w-6 bg-black/60 text-white hover:bg-red-500/80">
                  <X className="h-3 w-3" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex h-20 items-center justify-center rounded-lg border border-dashed border-border/60 bg-muted/20 text-xs text-muted-foreground">
          <ImageIcon className="mr-2 h-4 w-4" /> No images yet
        </div>
      )}

      <div className="flex items-center gap-2">
        <Input
          value={urlInput}
          onChange={e => setUrlInput(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addUrl(); } }}
          placeholder="Paste an image URL"
          className="glass-card border-0"
        />
        <Button type="button" variant="secondary" onClick={addUrl} disabled={!urlInput.trim()} className="flex-shrink-0 gap-1">
          <Plus className="h-4 w-4" />
          Add
        </Button>
      </div>
    </div>
  );
}
