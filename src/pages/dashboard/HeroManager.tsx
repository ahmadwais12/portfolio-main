import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BadgeCheck, AlignLeft, Image as ImageIcon, MapPin, MousePointerClick, Pencil, Save, Sparkles, Type, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { MultiImageUploadField } from "@/components/dashboard/MultiImageUploadField";
import { FileUploadField } from "@/components/FileUploadField";
import PageLoader from "@/components/PageLoader";
import { SettingsManagerSkeleton } from "@/components/Skeletons";
import { usePortfolio } from "@/lib/store";
import { saveHeroSettings, useHeroSettings, type HeroSettings } from "@/lib/heroSettings";
import { useUiText } from "@/lib/localization";

const HeroManager = () => {
  const settings = useHeroSettings();
  const { about } = usePortfolio();
  const t = useUiText();
  const [form, setForm] = useState<HeroSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);

  // Keep saved values (including blanks) in the inputs. Profile values belong
  // in placeholders; otherwise blank fields get repopulated and cannot be cleared.
  useEffect(() => setForm(settings), [settings]);

  const update = <K extends keyof HeroSettings>(key: K, value: HeroSettings[K]) =>
    setForm(current => ({ ...current, [key]: value }));

  const save = async () => {
    setSaving(true);
    try {
      await saveHeroSettings(form);
      toast.success("Hero section saved");
      setEditing(false);
      setStep(1);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save the hero section");
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageLoader skeleton={<SettingsManagerSkeleton />}>
      <div className="mx-auto max-w-5xl space-y-6">
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-1 flex items-center gap-3">
              <div className="rounded-xl bg-gradient-primary p-2.5"><Sparkles className="h-5 w-5 text-white" /></div>
              <h1 className="text-3xl font-bold">Hero Section</h1>
            </div>
            <p className="text-muted-foreground">These settings control the home page hero independently from your About profile.</p>
          </div>
          <div className="flex items-center gap-2">
            {editing && <Button type="button" variant="outline" onClick={() => { setForm(settings); setEditing(false); setStep(1); }} disabled={saving} className="gap-2"><X className="h-4 w-4" />Cancel</Button>}
            <Button type="button" variant={editing ? "outline" : "default"} onClick={() => setEditing(true)} disabled={editing || saving} className="gap-2"><Pencil className="h-4 w-4" />Edit</Button>
            <Button type="button" onClick={() => void save()} disabled={!editing || saving} className="gap-2 bg-gradient-primary text-white shadow-glow"><Save className="h-4 w-4" />{saving ? "Saving..." : "Save Changes"}</Button>
          </div>
        </motion.div>

        <Card className="glass-card overflow-hidden border-0 shadow-lg">
          <CardHeader className="border-b border-border/50 bg-muted/20">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <CardTitle>{step === 1 ? "Step 1: Hero content" : "Step 2: Images and details"}</CardTitle>
                <CardDescription className="mt-1">{step === 1 ? "Set the text and buttons visitors see in your home hero." : "Choose the hero images, location, and statistics."}</CardDescription>
              </div>
              <div className="flex items-center gap-2" aria-label={`Step ${step} of 2`}>
                {[1, 2].map(number => <span key={number} className={`grid h-8 w-8 place-items-center rounded-full text-sm font-semibold ${step === number ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>{number}</span>)}
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6 p-5 sm:p-6">
        <fieldset disabled={!editing || saving} className="grid min-w-0 gap-6 border-0 p-0 md:grid-cols-2 disabled:opacity-80">
          {step === 1 && <>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
            <Card className="glass-card h-full border-0">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><BadgeCheck className="h-4 w-4 text-primary" />Availability badge</CardTitle>
                <CardDescription>The small pill above your name.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Badge text</Label>
                  <Input
                    value={form.badge}
                    onChange={e => update("badge", e.target.value)}
                    placeholder={t("hero.available", "Available for freelance & full-time roles")}
                    className="glass-card border-0"
                  />
                </div>
                <div className="flex items-center justify-between rounded-lg bg-muted/30 p-3">
                  <div>
                    <Label>Show badge</Label>
                    <p className="text-sm text-muted-foreground">Hide it to remove the pill from the hero</p>
                  </div>
                  <Switch checked={form.badgeVisible} onCheckedChange={checked => update("badgeVisible", checked)} />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card className="glass-card h-full border-0">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Type className="h-4 w-4 text-primary" />Headline & roles</CardTitle>
                <CardDescription>The big name and the titles that rotate under it.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Headline</Label>
                  <Input
                    value={form.headline}
                    onChange={e => update("headline", e.target.value)}
                    placeholder="Your name or headline"
                    className="glass-card border-0"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Rotating roles</Label>
                  <Textarea
                    value={form.roles}
                    onChange={e => update("roles", e.target.value)}
                    placeholder="Full-Stack Developer\nFlutter Developer"
                    rows={3}
                    className="glass-card resize-y border-0"
                  />
                  <p className="text-xs text-muted-foreground">One per line (commas work too). Leave empty to hide rotating titles.</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="md:col-span-2">
            <Card className="glass-card border-0">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><AlignLeft className="h-4 w-4 text-primary" />Intro text</CardTitle>
                <CardDescription>The short paragraph under the rotating roles.</CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={form.intro}
                  onChange={e => update("intro", e.target.value)}
                  placeholder="A short introduction shown in the hero."
                  rows={3}
                  className="glass-card resize-y border-0"
                />
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="md:col-span-2">
            <Card className="glass-card h-full border-0">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><MousePointerClick className="h-4 w-4 text-primary" />Buttons</CardTitle>
                <CardDescription>Labels and links for the two hero buttons.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Primary label</Label>
                    <Input value={form.primaryLabel} onChange={e => update("primaryLabel", e.target.value)} placeholder={t("hero.aboutMe", "About Me")} className="glass-card border-0" />
                  </div>
                  <div className="space-y-2">
                    <Label>Primary link</Label>
                    <Input value={form.primaryHref} onChange={e => update("primaryHref", e.target.value)} placeholder="#about" className="glass-card border-0" />
                  </div>
                  <div className="space-y-2">
                    <Label>Secondary label</Label>
                    <Input value={form.secondaryLabel} onChange={e => update("secondaryLabel", e.target.value)} placeholder={t("hero.downloadCv", "Download CV")} className="glass-card border-0" />
                  </div>
                  <FileUploadField
                    label="Download CV (PDF)"
                    value={form.secondaryHref}
                    onChange={url => update("secondaryHref", url)}
                    bucket="portfolio-assets"
                    prefix="hero-cv"
                    kind="pdf"
                    deletePreviousOnReplace
                  />
                </div>
                <p className="text-xs text-muted-foreground">The primary button uses “#about” when its link is empty. Upload or paste a PDF URL for the Download CV button.</p>
              </CardContent>
            </Card>
          </motion.div>

          </>}
          {step === 2 && <>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="md:col-span-2">
            <Card className="glass-card h-full border-0">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><ImageIcon className="h-4 w-4 text-primary" />Images</CardTitle>
                <CardDescription>Photos shown in the hero card and the backdrop images behind it. Order matters — images rotate in the order below.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-6 md:grid-cols-2">
                <MultiImageUploadField
                  label="Hero photos"
                  hint="The first photo shows first; the rest rotate every few seconds. Empty shows initials."
                  value={form.photos}
                  onChange={urls => update("photos", urls)}
                  bucket="profile-images"
                  prefix="hero-photo"
                />
                <MultiImageUploadField
                  label="Background images"
                  hint="Crossfade behind the hero in this order. Empty keeps the animated backdrop."
                  value={form.backgrounds}
                  onChange={urls => update("backgrounds", urls)}
                  bucket="portfolio-assets"
                  prefix="hero-background"
                />
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="md:col-span-2">
            <Card className="glass-card border-0">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" />Location & stats</CardTitle>
                  <CardDescription>The location pill and the hero numbers row.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Location text</Label>
                  <Input value={form.location} onChange={e => update("location", e.target.value)} placeholder={about.location || "Kabul, Afghanistan"} className="glass-card border-0" />
                </div>
                <div className="flex items-center justify-between rounded-lg bg-muted/30 p-3">
                  <div>
                    <Label>Show stats</Label>
                    <p className="text-sm text-muted-foreground">Show the hero stats below</p>
                  </div>
                  <Switch checked={form.showStats} onCheckedChange={checked => update("showStats", checked)} />
                </div>
                <Input aria-label="Years experience stat" value={form.yearsExperience} onChange={e => update("yearsExperience", e.target.value)} placeholder="Years experience" className="glass-card border-0" />
                <Input aria-label="Projects completed stat" value={form.projectsCompleted} onChange={e => update("projectsCompleted", e.target.value)} placeholder="Projects completed" className="glass-card border-0" />
                <Input aria-label="Technologies stat" value={form.technologies} onChange={e => update("technologies", e.target.value)} placeholder="Technologies" className="glass-card border-0" />
              </CardContent>
            </Card>
          </motion.div>
          </>}
        </fieldset>

        <div className="flex items-center justify-between border-t border-border/50 pt-5">
          <Button type="button" variant="outline" disabled={step === 1 || saving} onClick={() => setStep(1)}>Back</Button>
          {step === 1 ? <Button type="button" onClick={() => setStep(2)}>Next</Button> : <Button type="button" variant="outline" onClick={() => setStep(1)}>Review step 1</Button>}
        </div>
          </CardContent>
        </Card>

        <p className="text-xs text-muted-foreground">{editing ? "Changes are not published until you save." : "Select Edit to change the home page hero."}</p>
      </div>
    </PageLoader>
  );
};

export default HeroManager;
