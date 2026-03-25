import { DashboardLayout } from "@/components/DashboardLayout";
import { useState } from "react";
import { Save, Plus, X } from "lucide-react";

export default function IcpConfig() {
  const [industries, setIndustries] = useState(["B2B SaaS", "FinTech", "HealthTech"]);
  const [companySizes, setCompanySizes] = useState(["10-50", "50-200", "200-1000"]);
  const [jobTitles, setJobTitles] = useState(["CTO", "VP Engineering", "VP Sales", "Head of Product"]);
  const [regions, setRegions] = useState(["North America", "Europe", "APAC"]);
  const [painVocab, setPainVocab] = useState(["too expensive", "switching from", "looking for alternative", "need better"]);
  const [newItem, setNewItem] = useState<Record<string, string>>({});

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

  return (
    <DashboardLayout>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">ICP Configuration</h1>
          <p className="text-sm text-muted-foreground">Define your Ideal Customer Profile for AI matching</p>
        </div>
        <button className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90">
          <Save className="h-4 w-4" /> Save Profile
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
