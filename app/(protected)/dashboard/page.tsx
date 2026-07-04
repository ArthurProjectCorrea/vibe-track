import { LogoutButton } from "./_components/logout-button";

export default function DashboardPage() {
  return (
    <div className="flex flex-1 flex-col p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground mt-2">Welcome to Vibe Track!</p>
        </div>
        <LogoutButton />
      </div>
    </div>
  );
}
