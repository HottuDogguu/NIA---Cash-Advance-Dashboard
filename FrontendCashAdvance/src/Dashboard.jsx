import React, { useEffect, useState } from "react";
import axios from "axios";

import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
 CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

import DataTable from "./DataTable";
import AppBar from "./shellroute/AppBar";
import Sidebar from "./shellroute/sidebar";

const Dashboard = () => {
  /* STATES */
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  /* MODAL */
  const [showModal, setShowModal] =
    useState(false);

  /* EDIT MODE */
  const [isEditing, setIsEditing] =
    useState(false);

  const [editId, setEditId] = useState(null);

  /* FORM DATA */
  const [formData, setFormData] = useState({
    dv_date: "",
    dv_number: "",
    accountable_official: "",
    amount: "",
    spent: "",
    refund: "",
    status: "",
  });

  /* FETCH DATA */
  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = () => {
    axios
      .get(
        "http://localhost:3000/api/cash_advance_dashboard"
      )
      .then((res) => {
        setData(res.data || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  };

  /* HANDLE CHANGE */
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  /* HANDLE SUBMIT */
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      /* UPDATE */
      if (isEditing) {
        await axios.put(
          `http://localhost:3000/api/cash_advance_dashboard/${editId}`,
          formData
        );

        alert("Updated successfully!");
      }

      /* CREATE */
      else {
        await axios.post(
          "http://localhost:3000/api/cash_advance_dashboard",
          formData
        );

        alert("Cash Advance Added!");
      }

      /* RESET */
      setShowModal(false);

      setIsEditing(false);

      setEditId(null);

      setFormData({
        dv_date: "",
        dv_number: "",
        accountable_official: "",
        amount: "",
        spent: "",
        refund: "",
        status: "",
      });

      /* REFRESH */
      fetchDashboardData();
    } catch (error) {
      console.log(error);
    }
  };

  /* DELETE */
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Delete this cash advance?"
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(
        `http://localhost:3000/api/cash_advance_dashboard/${id}`
      );

      fetchDashboardData();
    } catch (error) {
      console.log(error);
    }
  };

  /* EDIT */
  const handleEdit = (item) => {
    setIsEditing(true);

    setEditId(item.id);

    setFormData({
      dv_date: item.dv_date?.split("T")[0],
      dv_number: item.dv_number,
      accountable_official:
        item.accountable_official,
      amount: item.amount,
      spent: item.spent,
      refund: item.refund,
      status: item.status,
    });

    setShowModal(true);
  };

  return (
    <div className="flex h-screen bg-[#F1E2F4] overflow-hidden">
      
      {/* SIDEBAR */}
      <Sidebar />

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col pt-3 px-8 pb-10 gap-6 overflow-auto">

        {/* APPBAR */}
        <AppBar />

        {/* CHARTS */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* LINE CHART */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-purple-100 h-80">
            <h2 className="font-semibold mb-4">
              Recent Cash Advances
            </h2>

            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" />

                <XAxis dataKey="dv_number" />

                <YAxis />

                <Tooltip />

                <Legend />

                <Line
                  type="monotone"
                  dataKey="amount"
                  stroke="#ec4899"
                  strokeWidth={3}
                />

                <Line
                  type="monotone"
                  dataKey="spent"
                  stroke="#0f766e"
                  strokeWidth={3}
                />

                <Line
                  type="monotone"
                  dataKey="refund"
                  stroke="#4338ca"
                  strokeWidth={3}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* BAR CHART */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-purple-100 h-80">
            <h2 className="font-semibold mb-4">
              Monthly Summary
            </h2>

            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" />

                <XAxis dataKey="dv_number" />

                <YAxis />

                <Tooltip />

                <Legend />

                <Bar
                  dataKey="amount"
                  fill="#d8b4fe"
                />

                <Bar
                  dataKey="spent"
                  fill="#d946ef"
                />

                <Bar
                  dataKey="refund"
                  fill="#581c87"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* TABLE */}
        <section className="bg-white rounded-3xl p-6 shadow-sm border border-purple-100 flex-1">

          {/* HEADER */}
          <div className="flex items-center justify-between mb-4">

            <h2 className="text-xl font-bold text-purple-900">
              Recent Cash Advances
            </h2>

            {/* ADD BUTTON */}
            <button
              type="button"
              onClick={() => {
                setIsEditing(false);

                setEditId(null);

                setFormData({
                  dv_date: "",
                  dv_number: "",
                  accountable_official: "",
                  amount: "",
                  spent: "",
                  refund: "",
                  status: "",
                });

                setShowModal(true);
              }}
              className="bg-purple-600 hover:bg-purple-700 text-white px-5 py-2 rounded-xl shadow-md transition font-semibold"
            >
              + Add Cash Advance
            </button>
          </div>

          {/* TABLE */}
          {loading ? (
            <div className="text-center py-10">
              Loading...
            </div>
          ) : (
            <DataTable
              data={data}
              handleDelete={handleDelete}
              handleEdit={handleEdit}
            />
          )}
        </section>

        {/* MODAL */}
        {showModal && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">

            <div className="bg-white rounded-3xl p-8 w-full max-w-2xl shadow-2xl">

              {/* MODAL HEADER */}
              <div className="flex justify-between items-center mb-6">

                <h2 className="text-2xl font-bold text-purple-900">
                  {isEditing
                    ? "Edit Cash Advance"
                    : "Add Cash Advance"}
                </h2>

                <button
                  type="button"
                  onClick={() =>
                    setShowModal(false)
                  }
                  className="text-3xl text-gray-500 hover:text-red-500"
                >
                  ×
                </button>
              </div>

              {/* FORM */}
              <form
                onSubmit={handleSubmit}
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
              >

                <input
                  type="date"
                  name="dv_date"
                  value={formData.dv_date}
                  onChange={handleChange}
                  className="border p-3 rounded-xl"
                  required
                />

                <input
                  type="text"
                  name="dv_number"
                  placeholder="DV Number"
                  value={formData.dv_number}
                  onChange={handleChange}
                  className="border p-3 rounded-xl"
                  required
                />

                <input
                  type="text"
                  name="accountable_official"
                  placeholder="Official Name"
                  value={formData.accountable_official}
                  onChange={handleChange}
                  className="border p-3 rounded-xl"
                  required
                />

                <input
                  type="number"
                  name="amount"
                  placeholder="Amount"
                  value={formData.amount}
                  onChange={handleChange}
                  className="border p-3 rounded-xl"
                  required
                />

                <input
                  type="number"
                  name="spent"
                  placeholder="Spent"
                  value={formData.spent}
                  onChange={handleChange}
                  className="border p-3 rounded-xl"
                  required
                />

                <input
                  type="number"
                  name="refund"
                  placeholder="Refund"
                  value={formData.refund}
                  onChange={handleChange}
                  className="border p-3 rounded-xl"
                  required
                />

                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="border p-3 rounded-xl"
                  required
                >
                  <option value="">
                    Select Status
                  </option>

                  <option value="Ongoing">
                    Ongoing
                  </option>

                  <option value="Done">
                    Completed
                  </option>
                </select>

                <button
                  type="submit"
                  className="bg-purple-600 hover:bg-purple-700 text-white rounded-xl p-3 font-semibold"
                >
                  {isEditing
                    ? "Update"
                    : "Save Cash Advance"}
                </button>

              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;