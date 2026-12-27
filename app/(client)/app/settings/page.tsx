import { connection } from "next/server";
import SettingsCards from "../settings-cards";

export default async function Settings() {
  await connection();
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Settings</h1>
      <SettingsCards />
    </div>
  );
}