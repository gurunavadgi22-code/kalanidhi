import { Mail, MapPin, Phone } from "lucide-react";

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="space-y-2">
        <h1 className="font-display text-3xl font-bold text-[#2B1D14] sm:text-4xl">
          Contact Kalaasetu Support
        </h1>
        <p className="text-base text-[#685547]">
          Need help onboarding an artisan, coordinating a bulk order, or verifying a delivery? Reach out to our Belagavi pilot team.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-3xl border border-[#E5DACA] bg-white p-5 shadow-sm space-y-2">
          <MapPin className="h-6 w-6 text-[#B85A3A]" />
          <h2 className="font-bold text-[#2B1D14]">Pilot Region</h2>
          <p className="text-sm text-[#685547]">Belagavi District, Karnataka, India</p>
        </div>
        <div className="rounded-3xl border border-[#E5DACA] bg-white p-5 shadow-sm space-y-2">
          <Mail className="h-6 w-6 text-[#1F3A5F]" />
          <h2 className="font-bold text-[#2B1D14]">Email Support</h2>
          <p className="text-sm text-[#685547]">support@kalaasetu.example (configure SMTP for auto-replies)</p>
        </div>
        <div className="rounded-3xl border border-[#E5DACA] bg-white p-5 shadow-sm space-y-2">
          <Phone className="h-6 w-6 text-[#2C5E3B]" />
          <h2 className="font-bold text-[#2B1D14]">Coordinator Desk</h2>
          <p className="text-sm text-[#685547]">Visit /coordinator/dashboard for authorized field onboarding.</p>
        </div>
      </div>
    </div>
  );
}
