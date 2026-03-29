import { DashboardLayout } from "@/components/DashboardLayout";
import { Plus, Trash2, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface TeamMember {
  id: string;
  name: string;
  role: string;
  email: string | null;
  signalsAssigned: number;
}

export default function Team() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState("");
  const [newRole, setNewRole] = useState("");
  const [newEmail, setNewEmail] = useState("");

  useEffect(() => {
    if (!user) return;
    fetchMembers();
  }, [user]);

  async function fetchMembers() {
    setLoading(true);
    const { data: teamData, error } = await supabase
      .from("team_members")
      .select("*")
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Error fetching team:", error);
      setLoading(false);
      return;
    }

    // Count assigned signals per member
    const { data: signals } = await supabase
      .from("signals")
      .select("assigned_to")
      .not("assigned_to", "is", null);

    const assignCounts: Record<string, number> = {};
    (signals ?? []).forEach((s) => {
      if (s.assigned_to) {
        assignCounts[s.assigned_to] = (assignCounts[s.assigned_to] || 0) + 1;
      }
    });

    setMembers(
      (teamData ?? []).map((m) => ({
        id: m.id,
        name: m.name,
        role: m.role,
        email: m.email,
        signalsAssigned: assignCounts[m.id] || 0,
      }))
    );
    setLoading(false);
  }

  async function addMember() {
    if (!newName.trim() || !user) return;
    const { data, error } = await supabase
      .from("team_members")
      .insert({
        user_id: user.id,
        name: newName.trim(),
        role: newRole.trim() || "SDR",
        email: newEmail.trim() || null,
      })
      .select()
      .single();

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return;
    }
    setMembers((prev) => [...prev, { id: data.id, name: data.name, role: data.role, email: data.email, signalsAssigned: 0 }]);
    setNewName("");
    setNewRole("");
    setNewEmail("");
    toast({ title: "Team member added" });
  }

  async function deleteMember(id: string) {
    setMembers((prev) => prev.filter((m) => m.id !== id));
    const { error } = await supabase.from("team_members").delete().eq("id", id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      fetchMembers();
    }
  }

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Team</h1>
        <p className="text-sm text-muted-foreground">Manage team members and track signal assignments</p>
      </div>

      {/* Add member */}
      <div className="mb-6 rounded-lg border border-border bg-card p-5">
        <h2 className="mb-3 text-sm font-medium text-foreground">Add Team Member</h2>
        <div className="flex flex-wrap gap-3">
          <Input placeholder="Name" value={newName} onChange={(e) => setNewName(e.target.value)} className="max-w-[180px]" />
          <Input placeholder="Role (e.g. SDR)" value={newRole} onChange={(e) => setNewRole(e.target.value)} className="max-w-[140px]" />
          <Input placeholder="Email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} className="max-w-[200px]" />
          <Button onClick={addMember} size="sm"><Plus className="mr-1.5 h-4 w-4" /> Add</Button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : members.length === 0 ? (
        <div className="rounded-lg border border-border bg-card p-12 text-center">
          <p className="text-muted-foreground">No team members yet. Add one above to get started.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {members.map((m) => (
            <div key={m.id} className="rounded-lg border border-border bg-card p-5">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                    {m.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{m.name}</p>
                    <p className="text-xs text-muted-foreground">{m.role}</p>
                  </div>
                </div>
                <button onClick={() => deleteMember(m.id)} className="text-muted-foreground hover:text-destructive transition-colors">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Signals Assigned</span>
                  <span className="font-mono text-foreground">{m.signalsAssigned}</span>
                </div>
                {m.email && (
                  <p className="text-xs text-muted-foreground truncate">{m.email}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
