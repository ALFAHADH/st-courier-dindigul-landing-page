import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../lib/api";

const statusOptions = ["New", "In Progress", "Completed", "Cancelled"];

export default function AdminDashboard() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const navigate = useNavigate();

  const fetchRequests = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get("/api/pickup-requests", {
        params: { q: search || undefined, status: status || undefined }
      });
      setItems(response.data.items || []);
    } catch (err) {
      if (err?.response?.status === 401) {
        localStorage.removeItem("st_token");
        navigate("/admin/login");
        return;
      }
      setError("Failed to load requests.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleStatusChange = async (id, newStatus) => {
    try {
      await api.put(`/api/pickup-request/${id}`, { status: newStatus });
      setItems((prev) => prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item)));
    } catch {
      setError("Failed to update status.");
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/api/pickup-request/${id}`);
      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch {
      setError("Failed to delete request.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("st_token");
    navigate("/admin/login");
  };

  return (
    <div className="min-h-screen bg-[#F7F9FC]">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-brandBlue text-white grid place-items-center font-semibold">
              ST
            </div>
            <div className="text-brandBlueDark font-semibold">Admin Dashboard</div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="bg-brandRed text-white px-4 py-2 rounded-lg text-sm"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-brandBlueDark">Pickup Requests</h1>
            <p className="text-sm text-slate-600">Manage and update customer pickup requests.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <input
              className="px-4 py-2 rounded-lg border border-slate-200 bg-white"
              placeholder="Search by name / phone"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              className="px-4 py-2 rounded-lg border border-slate-200 bg-white"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="All">All Status</option>
              {statusOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={fetchRequests}
              className="bg-brandBlue text-white px-4 py-2 rounded-lg text-sm"
              disabled={loading}
            >
              {loading ? "Loading..." : "Refresh"}
            </button>
          </div>
        </div>

        {error ? <p className="text-sm text-red-600 mt-4">{error}</p> : null}

        <div className="mt-6 overflow-x-auto bg-white border border-slate-200 rounded-xl">
          <table className="w-full text-sm">
            <thead className="bg-slate-100 text-brandBlueDark">
              <tr>
                <th className="text-left p-3">ID</th>
                <th className="text-left p-3">Customer</th>
                <th className="text-left p-3">Phone</th>
                <th className="text-left p-3">Pickup</th>
                <th className="text-left p-3">Destination</th>
                <th className="text-left p-3">Courier</th>
                <th className="text-left p-3">Status</th>
                <th className="text-left p-3">Date</th>
                <th className="text-left p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td className="p-6 text-center text-slate-500" colSpan="9">
                    No requests found.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="border-t border-slate-200">
                    <td className="p-3">#{item.id}</td>
                    <td className="p-3">{item.customer_name}</td>
                    <td className="p-3">{item.phone_number}</td>
                    <td className="p-3">{item.pickup_address}</td>
                    <td className="p-3">{item.destination_address}</td>
                    <td className="p-3">{item.courier_type}</td>
                    <td className="p-3">
                      <select
                        className="px-2 py-1 border border-slate-200 rounded-lg"
                        value={item.status}
                        onChange={(e) => handleStatusChange(item.id, e.target.value)}
                      >
                        {statusOptions.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="p-3">
                      {new Date(item.created_at).toLocaleDateString()}
                    </td>
                    <td className="p-3">
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        className="text-red-600 font-semibold"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
