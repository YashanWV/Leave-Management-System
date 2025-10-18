import { useEffect } from "react";
import dayjs from "dayjs";
import { useAppDispatch, useAppSelector } from "../../hooks";
import { fetchMyLeaves } from "../../features/leaves/leaveSlice";

type SortKey = "id" | "fromDate" | "toDate" | "status";

export default function MyLeavesPage() {
  const dispatch = useAppDispatch();
  const { username } = useAppSelector((s) => s.auth);
  const { items, pageMeta, loadingList, listError } = useAppSelector(
    (s) => s.leaves
  );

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
              </tr>
            </thead>
            <tbody>
              {loadingList && (
                <tr>
                  <td colSpan={5} className="text-muted">
                    Loading…
                  </td>
                </tr>
              )}

              {!loadingList && items.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-muted">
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
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="d-flex justify-content-between align-items-center">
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
