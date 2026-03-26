import { DashboardLayout } from "@/components/DashboardLayout";
import { useState, useEffect } from "react";
import { Save, Plus, X, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

const defaults = {
  industries: ["B2B SaaS", "FinTech", "HealthTech"],
  company_sizes: ["10-50", "50-200", "200-1000"],
  job_titles: ["CTO", "VP Engineering", "VP Sales", "Head of Product"],
  regions: ["North America", "Europe", "APAC"],
  pain_vocabulary: ["too expensive", "switching from", "looking for alternative", "need better"],
};

export default function IcpConfig() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [configId, setConfigId] = useState<string | null>(null);

  const [industries, setIndustries] = useState(defaults.industries);
  const [companySizes, setCompanySizes] = useState(defaults.company_sizes);
  const [jobTitles, setJobTitles] = useState(defaults.job_titles);
  const [regions, setRegions] = useState(defaults.regions);
  const [painVocab, setPainVocab] = useState(defaults.pain_vocabulary);
  const [newItem, setNewItem] = useState<Record<string, string>>({});

  useEffect(() => {
    async function fetchIcp() {
      if (!user) return;
      setLoading(true);
      const { data, error } = await supabase
        .from("icp_config")
        .select("*")
        .limit(1)
        .maybeSingle();

      if (data) {
        setConfigId(data.id);
        setIndustries(data.industries ?? defaults.industries);
        setCompanySizes(data.company_sizes ?? defaults.company_sizes);
        setJobTitles(data.job_titles ?? defaults.job_titles);
        setRegions(data.regions ?? defaults.regions);
        setPainVocab(data.pain_vocabulary ?? defaults.pain_vocabulary);
      }
      setLoading(false);
    }
    fetchIcp();
  }, [user]);

  const saveProfile = async () => {
    if (!user) return;
    setSaving(true);
    const payload = {
      user_id: user.id,
      industries,
      company_sizes: companySizes,
      job_titles: jobTitles,
      regions,
      pain_vocabulary: painVocab,
    };

    let error;
    if (configId) {
      ({ error } = await supabase.from("icp_config").update(payload).eq("id", configId));
    } else {
      const { data, error: insertError } = await supabase.from("icp_config").insert(payload).select().single();
      error = insertError;
      if (data) setConfigId(data.id);
    }

    if (error) {
      toast({ title: "Error", description: "Failed to save ICP profile", variant: "destructive" });
    } else {
      toast({ title: "Saved", description: "ICP profile updated successfully" });
    }
    setSaving(false);
  };

  const addItem = (key: string, setter: React.Dispatch<React.SetStateAction<string[]>>, items: string[]) => {
    const val = newItem[key]?.trim();
    if (!val || items.includes(val)) return;
    setter((prev) => [...prev, val]);
    setNewItem((prev) => ({ ...prev, [key]: "" }));
  };

  const removeItem = (setter: React.Dispatch<React.SetStateAction<string[]>>, val: string) => {
    setter((prev) => prev.filter((i) => i !== val));
  };

  const renderSection = (
    title: string,
    key: string,
    items: string[],
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    placeholder: string
  ) => (
    <div className="rounded-lg border border-border bg-card p-5">
      <h3 className="mb-3 text-sm font-medium text-foreground">{title}</h3>
      <div className="mb-3 flex flex-wrap gap-1.5">
        {items.map((item) => (
          <span key={item} className="inline-flex items-center gap-1 rounded-md bg-secondary px-2.5 py-1 text-xs text-secondary-foreground">
            {item}
            <button onClick={() => removeItem(setter, item)} className="text-muted-foreground hover:text-destructive">
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          placeholder={placeholder}
          value={newItem[key] || ""}
          onChange={(e) => setNewItem((prev) => ({ ...prev, [key]: e.target.value }))}
          onKeyDown={(e) => e.key === "Enter" && addItem(key, setter, items)}
          className="flex-1 rounded-md border border-input bg-background px-3 py-1.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
        />
        <button
          onClick={() => addItem(key, setter, items)}
          className="rounded-md bg-secondary p-1.5 text-secondary-foreground hover:bg-accent"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
    </div>
  );

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-24">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">ICP Configuration</h1>
          <p className="text-sm text-muted-foreground">Define your Ideal Customer Profile for AI matching</p>
        </div>
        <button
          onClick={saveProfile}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save Profile
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {renderSection("Target Industries", "industries", industries, setIndustries, "Add industry...")}
        {renderSection("Company Size (Employees)", "sizes", companySizes, setCompanySizes, "Add range...")}
        {renderSection("Decision Maker Titles", "titles", jobTitles, setJobTitles, "Add job title...")}
        {renderSection("Geographic Regions", "regions", regions, setRegions, "Add region...")}
        {renderSection("Pain Point Vocabulary", "pain", painVocab, setPainVocab, "Add pain phrase...")}
      </div>
    </DashboardLayout>
  );
}
