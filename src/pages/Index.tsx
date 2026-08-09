import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { DoctorCard } from "@/components/DoctorCard";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Search, Stethoscope, Filter } from "lucide-react";
import { SPECIALIZATIONS, INDIAN_STATES } from "@/lib/constants";
import { useAuth } from "@/contexts/AuthContext";
import Landing from "@/components/Landing";

export default function Index() {
  const { user } = useAuth();
  const [doctors, setDoctors] = useState<any[]>([]);
  const [slots, setSlots] = useState<Record<string, any[]>>({});
  const [leaves, setLeaves] = useState<Record<string, any[]>>({});
  const [search, setSearch] = useState("");
  const [specFilter, setSpecFilter] = useState("all");
  const [stateFilter, setStateFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    if (!user) return;
    const [{ data: docs }, { data: allSlots }, { data: allLeaves }] = await Promise.all([
      supabase.from("doctors").select("*").order("full_name"),
      supabase.from("availability_slots").select("*"),
      supabase.from("doctor_leaves").select("*"),
    ]);

    setDoctors(docs || []);

    const slotMap: Record<string, any[]> = {};
    (allSlots || []).forEach((s) => {
      if (!slotMap[s.doctor_id]) slotMap[s.doctor_id] = [];
      slotMap[s.doctor_id].push(s);
    });
    setSlots(slotMap);

    const leaveMap: Record<string, any[]> = {};
    (allLeaves || []).forEach((l) => {
      if (!leaveMap[l.doctor_id]) leaveMap[l.doctor_id] = [];
      leaveMap[l.doctor_id].push(l);
    });
    setLeaves(leaveMap);
    setLoading(false);
  };

  useEffect(() => {
    if (!user) return;
    fetchData();

    const channel = supabase
      .channel("public-doctors")
      .on("postgres_changes", { event: "*", schema: "public", table: "doctors" }, () => fetchData())
      .on("postgres_changes", { event: "*", schema: "public", table: "availability_slots" }, () => fetchData())
      .on("postgres_changes", { event: "*", schema: "public", table: "doctor_leaves" }, () => fetchData())
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [user]);

  if (!user) {
    return <Landing />;
  }

  const filtered = doctors.filter((d) => {
    if (search && !d.full_name?.toLowerCase().includes(search.toLowerCase()) && !d.specialization?.toLowerCase().includes(search.toLowerCase())) return false;
    if (specFilter !== "all" && d.specialization !== specFilter) return false;
    if (stateFilter !== "all" && d.state !== stateFilter) return false;
    if (statusFilter !== "all" && d.status !== statusFilter) return false;
    return true;
  });

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Hero */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 gradient-primary text-primary-foreground px-4 py-2 rounded-full text-sm font-medium mb-4">
          <Stethoscope className="h-4 w-4" /> Real-time Doctor Availability
        </div>
        <h1 className="text-4xl font-bold text-foreground mb-2">Find Available Doctors</h1>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">Check doctor availability instantly. No booking needed — just find who's available right now.</p>
      </div>

      {/* Filters */}
      <div className="bg-card rounded-xl shadow-sm border p-4 mb-8">
        <div className="flex items-center gap-2 mb-3 text-sm text-muted-foreground">
          <Filter className="h-4 w-4" /> Filters
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search doctors..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={specFilter} onValueChange={setSpecFilter}>
            <SelectTrigger><SelectValue placeholder="Specialization" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Specializations</SelectItem>
              {SPECIALIZATIONS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={stateFilter} onValueChange={setStateFilter}>
            <SelectTrigger><SelectValue placeholder="State" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All States</SelectItem>
              {INDIAN_STATES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="available">Available</SelectItem>
              <SelectItem value="not_available">Not Available</SelectItem>
              <SelectItem value="on_leave">On Leave</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Results */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-muted-foreground">{filtered.length} doctor{filtered.length !== 1 ? "s" : ""} found</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-40 bg-muted animate-pulse rounded-xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <Stethoscope className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p className="text-lg">No doctors found</p>
          <p className="text-sm">Try adjusting your filters</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((d) => (
            <DoctorCard key={d.id} doctor={d} slots={slots[d.id] || []} leaves={leaves[d.id] || []} />
          ))}
        </div>
      )}
    </div>
  );
}
