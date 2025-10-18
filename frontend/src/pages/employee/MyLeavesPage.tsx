import { useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import { useAppDispatch, useAppSelector } from "../../hooks";
import {
  fetchMyLeaves,
  updateMyLeave,
  deleteMyLeave,
  type Leave,
} from "../../features/leaves/leaveSlice";

type SortKey = "id" | "fromDate" | "toDate" | "status";

export default function MyLeavesPage() {
  const dispatch = useAppDispatch();
  const { username } = useAppSelector((s) => s.auth);
  const { items, pageMeta, loadingList, listError } = useAppSelector(
    (s) => s.leaves
  );

  // --- Local state for modal ---
  const [editing, setEditing] = useState<Leave | null>(null);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (username) {
      dispatch(fetchMyLeaves({ username }));
    }
  }, [dispatch, username]);

  const setPage = (p: number) => {
    if (!username) return;
    dispatch(
      fetchMyLeaves({
        username,
        page: Math.max(0, Math.min(p, pageMeta.totalPages - 1)),
      })
    );
  };

  const toggleSort = (key: SortKey) => {
    if (!username) return;
    const [field = "id", dir = "desc"] = (pageMeta.sort || "id,desc").split(
      ","
    );
    const newDir =
      field === key && dir.toLowerCase() === "asc" ? "desc" : "asc";
    dispatch(fetchMyLeaves({ username, page: 0, sort: `${key},${newDir}` }));
  };

  // --- Open modal with prefilled values ---
  const startEdit = (row: Leave) => {
    setEditing(row);
    setFromDate(dayjs(row.fromDate).format("YYYY-MM-DD"));
    setToDate(dayjs(row.toDate).format("YYYY-MM-DD"));
    setReason(row.reason);
    setFormError(null);
  };

  const closeModal = () => {
    if (submitting) return;
    setEditing(null);
  };

  const canSave = useMemo(() => {
    if (!fromDate || !toDate || !reason.trim()) return false;
    if (dayjs(fromDate).isAfter(dayjs(toDate))) return false;
    return true;
  }, [fromDate, toDate, reason]);

  // --- Submit update ---
  const submit = async () => {
    if (!editing || !username) return;
    if (!canSave) {
      setFormError(
        "Please check dates and reason (fromDate must be before or equal to toDate)."
      );
      return;
    }
    try {
      setSubmitting(true);
      setFormError(null);
      await dispatch(
        updateMyLeave({
          id: editing.id,
          username,
          fromDate,
          toDate,
          reason: reason.trim(),
        })
      ).unwrap();
      setSubmitting(false);
      setEditing(null); // close on success
    } catch (e: any) {
      setSubmitting(false);
      setFormError(e?.message || "Update failed");
    }
  };

  const cancelLeave = async (row: Leave) => {
    if (!username) return;
    if (row.status !== "PENDING") return;
    const ok = window.confirm(
      `Cancel leave #${row.id}? This cannot be undone.`
    );
    if (!ok) return;
    try {
      await dispatch(deleteMyLeave({ id: row.id, username })).unwrap();
      // Optional: If you want server-truth page meta, re-fetch current page:
      // dispatch(fetchMyLeaves({ username, page: pageMeta.page, sort: pageMeta.sort }));
    } catch (e: any) {
      alert(e?.message || "Failed to cancel leave");
    }
  };

  return (
    <div className="card shadow-sm">
      <div className="card-header d-flex align-items-center justify-content-between">
        <h5 className="mb-0">My Leaves</h5>
        <div className="small text-muted">
          Page {pageMeta.page + 1} / {Math.max(1, pageMeta.totalPages)} &middot;
          Total {pageMeta.totalElements}
        </div>
      </div>

      <div className="card-body">
        {listError && <div className="alert alert-danger">{listError}</div>}

        <div className="table-responsive">
          <table className="table table-sm table-striped align-middle">
            <thead>
              <tr>
                <Th
                  label="#"
                  sortKey="id"
                  currentSort={pageMeta.sort}
                  onClick={toggleSort}
                />
                <Th
                  label="From"
                  sortKey="fromDate"
                  currentSort={pageMeta.sort}
                  onClick={toggleSort}
                />
                <Th
                  label="To"
                  sortKey="toDate"
                  currentSort={pageMeta.sort}
                  onClick={toggleSort}
                />
                <th>Reason</th>
                <Th
                  label="Status"
                  sortKey="status"
                  currentSort={pageMeta.sort}
                  onClick={toggleSort}
                />
                <th style={{ width: 120 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loadingList && (
                <tr>
                  <td colSpan={6} className="text-muted">
                    Loading…
                  </td>
                </tr>
              )}

              {!loadingList && items.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-muted">
                    No leaves yet.
                  </td>
                </tr>
              )}

              {!loadingList &&
                items.map((l) => (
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
                    <td className="d-flex gap-2">
                      <button
                        className="btn btn-sm btn-outline-primary"
                        disabled={l.status !== "PENDING"}
                        onClick={() => startEdit(l)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        disabled={l.status !== "PENDING"}
                        onClick={() => cancelLeave(l)}
                      >
                        Cancel
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="d-flex justify-content-between align-items-center mt-2">
          <div className="btn-group">
            <button
              className="btn btn-sm btn-outline-secondary"
              onClick={() => setPage(0)}
              disabled={pageMeta.page <= 0}
            >
              « First
            </button>
            <button
              className="btn btn-sm btn-outline-secondary"
              onClick={() => setPage(pageMeta.page - 1)}
              disabled={pageMeta.page <= 0}
            >
              ‹ Prev
            </button>
            <button
              className="btn btn-sm btn-outline-secondary"
              onClick={() => setPage(pageMeta.page + 1)}
              disabled={pageMeta.page >= pageMeta.totalPages - 1}
            >
              Next ›
            </button>
            <button
              className="btn btn-sm btn-outline-secondary"
              onClick={() => setPage(pageMeta.totalPages - 1)}
              disabled={pageMeta.page >= pageMeta.totalPages - 1}
            >
              Last »
            </button>
          </div>

          <div className="text-muted small">Sorted by: {pageMeta.sort}</div>
        </div>
      </div>

      {/* Modal */}
      {editing && (
        <div
          className="modal fade show"
          style={{ display: "block", background: "rgba(0,0,0,.5)" }}
        >
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Edit Leave #{editing.id}</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={closeModal}
                  disabled={submitting}
                />
              </div>
              <div className="modal-body">
                {formError && (
                  <div className="alert alert-danger">{formError}</div>
                )}
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">From</label>
                    <input
                      type="date"
                      className="form-control"
                      value={fromDate}
                      onChange={(e) => setFromDate(e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">To</label>
                    <input
                      type="date"
                      className="form-control"
                      value={toDate}
                      onChange={(e) => setToDate(e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label">Reason</label>
                    <textarea
                      className="form-control"
                      rows={3}
                      maxLength={500}
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      required
                    />
                    <div className="form-text">Max 100 characters</div>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  className="btn btn-secondary"
                  onClick={closeModal}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  className="btn btn-primary"
                  onClick={submit}
                  disabled={!canSave || submitting}
                >
                  {submitting ? "Saving…" : "Save changes"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Th({
  label,
  sortKey,
  currentSort,
  onClick,
}: {
  label: string;
  sortKey: "id" | "fromDate" | "toDate" | "status";
  currentSort?: string;
  onClick: (k: any) => void;
}) {
  const [field = "id", dir = "desc"] = (currentSort || "id,desc").split(",");
  const isActive = field === sortKey;
  const arrow = !isActive ? "" : dir.toLowerCase() === "asc" ? "▲" : "▼";
  return (
    <th
      role="button"
      onClick={() => onClick(sortKey)}
      className={isActive ? "text-primary" : ""}
    >
      {label} {arrow}
    </th>
  );
}
