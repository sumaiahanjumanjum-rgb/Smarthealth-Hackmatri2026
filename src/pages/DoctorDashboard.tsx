import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DoctorProfileForm } from "@/components/doctor/DoctorProfileForm";
import { DoctorAvailability } from "@/components/doctor/DoctorAvailability";
import { DoctorLeaves } from "@/components/doctor/DoctorLeaves";
import { DoctorStatusToggle } from "@/components/doctor/DoctorStatusToggle";
import { User, Clock, Calendar, Activity } from "lucide-react";

export default function DoctorDashboard() {
  const { user } = useAuth();
  const [doctor, setDoctor] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchDoctor = async () => {
    if (!user) return;
    const { data } = await supabase.from("doctors").select("*").eq("user_id", user.id).maybeSingle();
    setDoctor(data);
    setLoading(false);
  };

  useEffect(() => { fetchDoctor(); }, [user]);

  if (loading) return <div className="container mx-auto p-8"><div className="h-64 bg-muted animate-pulse rounded-xl" /></div>;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-2xl font-bold mb-6 text-foreground">Doctor Dashboard</h1>
      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="grid grid-cols-4 w-full">
          <TabsTrigger value="profile" className="flex items-center gap-1"><User className="h-4 w-4" />Profile</TabsTrigger>
          <TabsTrigger value="availability" className="flex items-center gap-1"><Clock className="h-4 w-4" />Availability</TabsTrigger>
          <TabsTrigger value="leaves" className="flex items-center gap-1"><Calendar className="h-4 w-4" />Leaves</TabsTrigger>
          <TabsTrigger value="status" className="flex items-center gap-1"><Activity className="h-4 w-4" />Status</TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <DoctorProfileForm doctor={doctor} userId={user?.id || ""} onSave={fetchDoctor} />
        </TabsContent>
        <TabsContent value="availability">
          {doctor ? <DoctorAvailability doctorId={doctor.id} /> : <p className="text-muted-foreground">Please complete your profile first.</p>}
        </TabsContent>
        <TabsContent value="leaves">
          {doctor ? <DoctorLeaves doctorId={doctor.id} /> : <p className="text-muted-foreground">Please complete your profile first.</p>}
        </TabsContent>
        <TabsContent value="status">
          {doctor ? <DoctorStatusToggle doctor={doctor} onUpdate={fetchDoctor} /> : <p className="text-muted-foreground">Please complete your profile first.</p>}
        </TabsContent>
      </Tabs>
    </div>
  );
}
