import { type FormEvent, useState } from "react";
import dayjs from "dayjs";
import { useAppDispatch, useAppSelector } from "../../hooks";
import { createLeave } from "../../features/leaves/leaveSlice";

export default function RequestLeavePage() {
  const dispatch = useAppDispatch();
  const { username } = useAppSelector((s) => s.auth);
  const { creating, createError } = useAppSelector((s) => s.leaves);

  const [fromDate, setFromDate] = useState(dayjs().format("YYYY-MM-DD"));
  const [toDate, setToDate] = useState(
    dayjs().add(1, "day").format("YYYY-MM-DD")
  );
  const [reason, setReason] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!username) return;

    dispatch(
      createLeave({
        employeeUsername: username,
        fromDate,
        toDate,
        reason: reason.trim(),
      })
    )
      .unwrap()
      .then(() => {
        // simple reset/feedback
        setReason("");
        alert("Leave request submitted!");
      })
      .catch(() => {});
  };

  return (
    <div className="card shadow-sm">
      <div className="card-header">
        <h5 className="mb-0">Request Leave</h5>
      </div>
      <div className="card-body">
        <form onSubmit={submit} className="row g-3">
          <div className="col-md-4">
            <label className="form-label">From</label>
            <input
              type="date"
              className="form-control"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              required
            />
          </div>
          <div className="col-md-4">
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
              maxLength={100}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
            />
            <div className="form-text">Max 100 characters</div>
          </div>

          <div className="col-12 d-flex gap-2">
            <button
              className="btn btn-primary"
              type="submit"
              disabled={creating}
            >
              {creating ? "Submitting…" : "Submit Request"}
            </button>
            {createError && <span className="text-danger">{createError}</span>}
          </div>
        </form>
      </div>
    </div>
  );
}
