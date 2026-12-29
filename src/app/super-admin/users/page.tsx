import type { Metadata } from "next";

import {
  UserManagementView,
} from "@/components/super-admin-users/UserManagementView";

export const metadata: Metadata = {
  title: "User Management | EcoPartnerHub",
  description: "Manage EcoPartnerHub platform users and administrators.",
};

export default function UserManagementPage() {
  return <UserManagementView />;
}
