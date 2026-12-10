import { useEffect, useState } from "react";
import { Globe, Save, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { FileUploadField } from "@/components/FileUploadField";
import PageLoader from "@/components/PageLoader";
import { SettingsManagerSkeleton } from "@/components/Skeletons";
import { LocalizedField } from "@/components/dashboard/LocalizedField";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { saveSiteSettings, useSiteSettings, type SiteSettings } from "@/lib/siteSettings";

export default function SiteManagement() {
  const settings = useSiteSettings();
  const [form, setForm] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);

  useEffect(() => setForm(settings), [settings]);

  const update = (key: keyof SiteSettings, val: string) =>
    setForm(current => ({ ...current, [key]: val }));

  const updateLauncherText = (_language: "en", value: string) => {
    update("launcherText_en", value);
    update("launcherText", value);
  };

  const save = async () => {
    setSaving(true);
    try {
      await saveSiteSettings(form);
      toast.success("Site branding saved");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save site branding");
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageLoader skeleton={<SettingsManagerSkeleton />}>
      <div className="mx-auto max-w-5xl space-y-6">
        <div>
          <div className="mb-1 flex items-center gap-3">
            <div className="rounded-xl bg-gradient-primary p-2.5">
              <Globe className="h-5 w-5 text-white" />
            </div>
            <h1 className="text-3xl font-bold">Site Management</h1>
          </div>
          <p className="text-muted-foreground">
            Change the splash screen, favicon, website logo, and browser title dynamically.
          </p>
        </div>

        <Card className="glass-card border-0">
          <CardHeader>
            <CardTitle>Splash screen</CardTitle>
            <CardDescription>
              Image shown on the loading splash when visitors open the website. Leave empty to show only the name.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FileUploadField
              label="Splash logo / image"
              value={form.splashLogo}
              onChange={v => update("splashLogo", v)}
              bucket="portfolio-assets"
              prefix="splash-logo"
              deletePreviousOnReplace
            />
          </CardContent>
        </Card>

        <Card className="glass-card border-0">
          <CardHeader>
            <CardTitle>Favicon</CardTitle>
            <CardDescription>
              Browser tab icon and Apple touch icon. Updates live after you save.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FileUploadField
              label="Favicon image"
              value={form.launcherLogo}
              onChange={v => update("launcherLogo", v)}
              bucket="portfolio-assets"
              prefix="favicon"
              deletePreviousOnReplace
            />
          </CardContent>
        </Card>

        <Card className="glass-card border-0">
          <CardHeader>
            <CardTitle>Website logo</CardTitle>
            <CardDescription>Shown in the website navigation bar and dashboard sidebar.</CardDescription>
          </CardHeader>
          <CardContent>
            <FileUploadField
              label="Website logo"
              value={form.websiteLogo}
              onChange={v => update("websiteLogo", v)}
              bucket="portfolio-assets"
              prefix="website-logo"
              deletePreviousOnReplace
            />
          </CardContent>
        </Card>

        <Card className="glass-card border-0">
          <CardHeader>
            <CardTitle>Browser title</CardTitle>
            <CardDescription>Used in page titles in the browser tab.</CardDescription>
          </CardHeader>
          <CardContent>
            <LocalizedField
              label="Site title"
              value={{ en: form.launcherText_en || form.launcherText }}
              onChange={updateLauncherText}
              placeholder="My Portfolio"
            />
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button
            onClick={() => void save()}
            disabled={saving || !form.launcherText.trim()}
            className="gap-2 bg-gradient-primary text-white"
          >
            <Save className="h-4 w-4" />
            {saving ? "Saving…" : "Save changes"}
            <Sparkles className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </PageLoader>
  );
}
