import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Users, Stethoscope, Trash2, Database } from "lucide-react";
import { SPECIALIZATIONS, INDIAN_STATES, LANGUAGES } from "@/lib/constants";

export default function AdminDashboard() {
  const [doctors, setDoctors] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = async () => {
    const [{ data: docs }, { data: rls }] = await Promise.all([
      supabase.from("doctors").select("*").order("full_name"),
      supabase.from("user_roles").select("*"),
    ]);
    setDoctors(docs || []);
    setRoles(rls || []);
    setLoading(false);
  };

  useEffect(() => { fetchAll(); }, []);

  const updateDoctorStatus = async (id: string, status: string) => {
    const { error } = await supabase.from("doctors").update({ status }).eq("id", id);
    if (error) toast.error(error.message); else toast.success("Status updated");
    fetchAll();
  };

  const deleteDoctor = async (id: string) => {
    const { error } = await supabase.from("doctors").delete().eq("id", id);
    if (error) toast.error(error.message); else toast.success("Doctor deleted");
    fetchAll();
  };

  const seedDemoData = async () => {
    const demoNames = ["Dr. Amit Sharma", "Dr. Priya Patel", "Dr. Rajesh Kumar", "Dr. Sneha Reddy", "Dr. Vikram Singh"];
    const specs = SPECIALIZATIONS.slice(0, 5);
    const states = INDIAN_STATES.slice(0, 5);

    // Create demo auth users and doctors (simplified: just insert doctor records with random UUIDs)
    // In real use, these would be actual auth users. For demo, we'll insert directly.
    for (let i = 0; i < demoNames.length; i++) {
      // We can't create auth users directly, so just insert into doctors if a user exists
      // This is for demo purposes - admin would need actual doctor accounts
    }
    toast.success("Demo seeding requires actual user accounts. Create doctor accounts via signup.");
  };

  const statusBadge = (status: string) => {
    if (status === "available") return <Badge className="bg-success text-success-foreground">Available</Badge>;
    if (status === "on_leave") return <Badge className="bg-warning text-warning-foreground">On Leave</Badge>;
    return <Badge variant="secondary">Not Available</Badge>;
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <h1 className="text-2xl font-bold mb-6 text-foreground">Admin Dashboard</h1>

      <Tabs defaultValue="doctors">
        <TabsList className="grid grid-cols-3 w-full max-w-md">
          <TabsTrigger value="doctors"><Stethoscope className="h-4 w-4 mr-1" />Doctors</TabsTrigger>
          <TabsTrigger value="users"><Users className="h-4 w-4 mr-1" />Users</TabsTrigger>
          <TabsTrigger value="seed"><Database className="h-4 w-4 mr-1" />Seed</TabsTrigger>
        </TabsList>

        <TabsContent value="doctors" className="mt-6">
          <Card>
            <CardHeader><CardTitle>All Doctors ({doctors.length})</CardTitle></CardHeader>
            <CardContent>
              {loading ? <div className="h-32 bg-muted animate-pulse rounded-lg" /> : doctors.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">No doctors registered yet</p>
              ) : (
                <div className="space-y-3">
                  {doctors.map((d) => (
                    <div key={d.id} className="flex items-center justify-between bg-muted/50 rounded-lg px-4 py-3">
                      <div>
                        <p className="font-medium text-foreground">{d.full_name}</p>
                        <p className="text-sm text-muted-foreground">{d.specialization} • {d.state}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        {statusBadge(d.status)}
                        <Select defaultValue={d.status} onValueChange={(v) => updateDoctorStatus(d.id, v)}>
                          <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="available">Available</SelectItem>
                            <SelectItem value="not_available">Not Available</SelectItem>
                            <SelectItem value="on_leave">On Leave</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button variant="ghost" size="icon" onClick={() => deleteDoctor(d.id)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users" className="mt-6">
          <Card>
            <CardHeader><CardTitle>User Roles ({roles.length})</CardTitle></CardHeader>
            <CardContent>
              {roles.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">No users yet</p>
              ) : (
                <div className="space-y-2">
                  {roles.map((r) => (
                    <div key={r.id} className="flex items-center justify-between bg-muted/50 rounded-lg px-4 py-2">
                      <span className="text-sm font-mono text-muted-foreground">{r.user_id.slice(0, 8)}...</span>
                      <Badge>{r.role}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="seed" className="mt-6">
          <Card>
            <CardHeader><CardTitle>Seed Demo Data</CardTitle></CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-sm mb-4">Create demo doctor accounts by signing up with the doctor role, then populate their profiles.</p>
              <Button onClick={seedDemoData}><Database className="h-4 w-4 mr-1" />Seed Demo</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
