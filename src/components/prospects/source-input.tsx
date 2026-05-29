"use client";

import { Camera, ScanText, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export type ProspectSourceDraft = {
  sourceType: string;
  url?: string | null;
  screenshotPath?: string | null;
  extractedContent: string;
};

export function SourceInput({
  source,
  onChange,
  onRemove
}: {
  source: ProspectSourceDraft;
  onChange: (source: ProspectSourceDraft) => void;
  onRemove: () => void;
}) {
  async function scrape() {
    if (!source.url) return;
    const response = await fetch("/api/scrape", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: source.url })
    });
    const data = await response.json();
    if (response.ok) {
      onChange({ ...source, sourceType: data.sourceType, extractedContent: data.content });
    }
  }

  async function upload(file?: File) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const response = await fetch("/api/screenshot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: reader.result })
      });
      const data = await response.json();
      if (response.ok) {
        onChange({ ...source, sourceType: "linkedin_screenshot", screenshotPath: file.name, extractedContent: JSON.stringify(data, null, 2) });
      }
    };
    reader.readAsDataURL(file);
  }

  return (
    <div className="card stack" style={{ boxShadow: "none" }}>
      <div className="source-row">
        <select className="select" value={source.sourceType} onChange={(event) => onChange({ ...source, sourceType: event.target.value })}>
          <option value="personal_site">Personal site</option>
          <option value="company_site">Company site</option>
          <option value="github">GitHub</option>
          <option value="linkedin_screenshot">LinkedIn screenshot</option>
          <option value="other_url">Other URL</option>
        </select>
        <Input placeholder="https://..." value={source.url ?? ""} onChange={(event) => onChange({ ...source, url: event.target.value })} />
        <div className="row">
          <Button type="button" className="secondary" onClick={scrape} disabled={!source.url}>
            <ScanText size={16} />
          </Button>
          <label className="button secondary" title="Upload screenshot">
            <Camera size={16} />
            <input hidden type="file" accept="image/*" onChange={(event) => upload(event.target.files?.[0])} />
          </label>
          <Button type="button" className="danger" onClick={onRemove}>
            <Trash2 size={16} />
          </Button>
        </div>
      </div>
      <Textarea placeholder="Extracted source content" value={source.extractedContent} onChange={(event) => onChange({ ...source, extractedContent: event.target.value })} />
    </div>
  );
}
