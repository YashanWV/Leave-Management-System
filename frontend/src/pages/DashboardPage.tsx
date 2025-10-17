import { useEffect, useState } from "react";

export default function DashboardPage() {
  const [health, setHealth] = useState<string>("...");

  useEffect(() => {
    fetch("http://localhost:8080/api/health")
      .then((r) => r.text())
      .then(setHealth)
      .catch(() => setHealth("unreachable"));
  }, []);

  return (
    <section style={{ padding: 24 }}>
      <h2>Dashboard</h2>
      <p>Backend health: {health}</p>
    </section>
  );
}
