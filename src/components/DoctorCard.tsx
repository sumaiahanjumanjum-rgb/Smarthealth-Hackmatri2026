import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MapPin, Clock, Stethoscope, Building2, DoorOpen, IndianRupee, Languages, BriefcaseMedical } from "lucide-react";
import { Link } from "react-router-dom";
import { isAvailableToday, isAvailableNow } from "@/lib/availability";

interface DoctorCardProps {
  doctor: any;
  slots: any[];
  leaves: any[];
}

export function DoctorCard({ doctor, slots, leaves }: DoctorCardProps) {
  const availToday = isAvailableToday(slots, leaves, doctor.status);
  const availNow = isAvailableNow(slots, leaves, doctor.status);

  const statusColor = doctor.status === "available" ? "bg-success text-success-foreground" :
    doctor.status === "on_leave" ? "bg-warning text-warning-foreground" :
    "bg-muted text-muted-foreground";

  const statusLabel = doctor.status === "available" ? "Available" :
    doctor.status === "on_leave" ? "On Leave" : "Not Available";

  return (
    <Link to={`/doctors/${doctor.id}`}>
      <Card className="hover:shadow-lg transition-all duration-200 hover:-translate-y-1 cursor-pointer h-full">
        <CardContent className="p-5">
          <div className="flex items-start gap-4">
            <Avatar className="h-14 w-14 shrink-0 border-2 border-primary/10">
              <AvatarImage src={doctor.profile_image_url} alt={doctor.full_name} />
              <AvatarFallback className="gradient-primary text-primary-foreground font-bold text-lg">
                {doctor.full_name?.charAt(0) || "D"}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-semibold text-foreground truncate">{doctor.full_name}</h3>
                <Badge className={statusColor + " text-xs"}>{statusLabel}</Badge>
                {availNow && <Badge className="bg-success text-success-foreground text-xs animate-pulse">Now</Badge>}
                {!availNow && availToday && <Badge variant="outline" className="text-xs border-success text-success">Today</Badge>}
              </div>

              {doctor.specialization && (
                <p className="text-sm text-primary flex items-center gap-1 mt-1">
                  <Stethoscope className="h-3.5 w-3.5" />
                  {doctor.specialization}
                </p>
              )}

              <div className="mt-3 grid grid-cols-2 gap-y-1.5 gap-x-4 text-xs text-muted-foreground">
                {doctor.hospital_name && (
                  <span className="flex items-center gap-1"><Building2 className="h-3 w-3" />{doctor.hospital_name}</span>
                )}
                {(doctor.state || doctor.district) && (
                  <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{[doctor.area, doctor.district, doctor.state].filter(Boolean).join(", ")}</span>
                )}
                {doctor.room_number && (
                  <span className="flex items-center gap-1"><DoorOpen className="h-3 w-3" />Room {doctor.room_number}</span>
                )}
                {doctor.experience_years != null && (
                  <span className="flex items-center gap-1"><BriefcaseMedical className="h-3 w-3" />{doctor.experience_years} yrs exp</span>
                )}
                {doctor.consultation_fee != null && (
                  <span className="flex items-center gap-1"><IndianRupee className="h-3 w-3" />₹{doctor.consultation_fee}</span>
                )}
                {doctor.languages?.length > 0 && (
                  <span className="flex items-center gap-1"><Languages className="h-3 w-3" />{doctor.languages.join(", ")}</span>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
