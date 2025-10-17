import { useAppSelector } from "../hooks";

export default function DashboardPage() {
  const { username, role } = useAppSelector((s) => s.auth);

  return (
    <section style={{ padding: 24 }}>
      <h2>Dashboard</h2>
      <p>Role: {role}</p>
    </section>
  );
}
