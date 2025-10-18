import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../../hooks";
import { fetchAllLeaves } from "../../features/leaves/leaveSlice";
import dayjs from "dayjs";

export default function AllLeavesPage() {
  const dispatch = useAppDispatch();
  const { items } = useAppSelector((s) => s.leaves);

  useEffect(() => {
    // When backend GET exists, load everything here
    dispatch(fetchAllLeaves());
  }, [dispatch]);

  return (
    <div className="card shadow-sm">
      <div className="card-header">
        <h5 className="mb-0">All Leave Requests</h5>
      </div>
      <div className="card-body">
        <div className="table-responsive">
          <table className="table table-sm table-hover align-middle">
            <thead>
              <tr>
                <th>#</th>
                <th>User</th>
                <th>From</th>
                <th>To</th>
                <th>Reason</th>
                <th>Status</th>
                <th style={{ width: 180 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((l) => (
                <tr key={l.id}>
                  <td>{l.id}</td>
                  <td>{l.employeeUsername}</td>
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
                  <td className="d-flex gap-2">
                    {/* Wire these once backend endpoints exist */}
                    <button
                      className="btn btn-sm btn-outline-success"
                      disabled={l.status !== "PENDING"}
                    >
                      Approve
                    </button>
                    <button
                      className="btn btn-sm btn-outline-danger"
                      disabled={l.status !== "PENDING"}
                    >
                      Reject
                    </button>
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-muted">
                    No data.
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
