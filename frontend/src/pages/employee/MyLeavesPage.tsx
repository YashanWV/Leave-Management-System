import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../../hooks";
import dayjs from "dayjs";
import { fetchMyLeaves } from "../../features/leaves/leaveSlice";

export default function MyLeavesPage() {
  const dispatch = useAppDispatch();
  const { items } = useAppSelector((s) => s.leaves);
  const { username } = useAppSelector((s) => s.auth);

  useEffect(() => {
    // When backend GET is available, this will fill from DB
    dispatch(fetchMyLeaves());
  }, [dispatch]);

  const rows = items.filter((l) => l.employeeUsername === username);

  return (
    <div className="card shadow-sm">
      <div className="card-header">
        <h5 className="mb-0">My Leaves</h5>
      </div>
      <div className="card-body">
        <div className="table-responsive">
          <table className="table table-sm table-striped align-middle">
            <thead>
              <tr>
                <th>#</th>
                <th>From</th>
                <th>To</th>
                <th>Reason</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((l) => (
                <tr key={l.id}>
                  <td>{l.id}</td>
                  <td>{dayjs(l.fromDate).format("YYYY-MM-DD")}</td>
                  <td>{dayjs(l.toDate).format("YYYY-MM-DD")}</td>
                  <td>{l.reason}</td>
                  <td>
                    <span
                      className={
                        l.status === "APPROVED"
                          ? "badge bg-success"
                          : l.status === "REJECTED"
                          ? "badge bg-danger"
                          : "badge bg-secondary"
                      }
                    >
                      {l.status}
                    </span>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-muted">
                    No leaves yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
