import { StudentDashboardPreview } from "@/components/marketing/student-dashboard-preview";
import { AccountDashboard } from "@/components/account/account-dashboard";

export default function DashboardPage() {
  return (
    <div className="space-y-6 pb-12">
      <StudentDashboardPreview />
      <AccountDashboard />
    </div>
  );
}
