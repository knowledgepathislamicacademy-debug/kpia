// src/app/maintenance/page.tsx
import type { Metadata } from "next";
import { MaintenanceView } from "@/components/maintenance/maintenance-view";

export const metadata: Metadata = {
  title: "Scheduled Maintenance | Knowledge Path Islamic Academy",
  description:
    "Knowledge Path Islamic Academy (KPIA) is currently undergoing scheduled maintenance. Please check back shortly.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function MaintenancePage() {
  return <MaintenanceView />;
}