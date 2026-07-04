'use client';

export default function Home() {
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Web Dashboard</h2>
      <div className="p-4 border rounded-md shadow-sm">
        <h3 className="font-semibold text-lg border-b pb-2 mb-2">API Health Placeholder</h3>
        <p>Dashboard UI</p>
      </div>
      <div className="p-4 border rounded-md shadow-sm">
        <h3 className="font-semibold text-lg border-b pb-2 mb-2">Protected Endpoint Placeholder</h3>
        <p>Tenant Data</p>
      </div>
    </div>
  );
}
