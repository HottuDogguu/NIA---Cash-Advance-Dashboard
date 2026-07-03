import React from "react";

const DataTable = ({
  data,
  handleDelete,
  handleEdit,
}) => {
  if (!data || data.length === 0) {
    return (
      <p className="text-center text-gray-500 py-4">
        No records found.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-purple-100 shadow-sm">
      <table className="w-full text-sm text-left">
        {/* TABLE HEADER */}
        <thead className="bg-purple-100 text-purple-900 font-bold">
          <tr>
            <th className="p-4 border-b">
              DV Number
            </th>

            <th className="p-4 border-b">
              Official
            </th>

            <th className="p-4 border-b">
              Amount
            </th>

            <th className="p-4 border-b">
              Spent
            </th>

            <th className="p-4 border-b">
              Refund
            </th>

            <th className="p-4 border-b">
              Status
            </th>

            {/* ACTIONS */}
            <th className="p-4 border-b text-center">
              Actions
            </th>
          </tr>
        </thead>

        {/* TABLE BODY */}
        <tbody className="divide-y divide-gray-100">
          {data.map((item) => (
            <tr
              key={item.id}
              className="hover:bg-purple-50 transition-colors"
            >
              <td className="p-4">
                {item.dv_number}
              </td>

              <td className="p-4">
                {item.accountable_official}
              </td>

              <td className="p-4">
                ₱
                {Number(
                  item.amount
                ).toLocaleString()}
              </td>

              <td className="p-4">
                ₱
                {Number(
                  item.spent
                ).toLocaleString()}
              </td>

              <td className="p-4">
                ₱
                {Number(
                  item.refund
                ).toLocaleString()}
              </td>

              <td className="p-4">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    item.status ===
                    "Done" ? "Completed"
                    : item.status}
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {item.status}
                </span>
              </td>

              {/* ACTION BUTTONS */}
              <td className="p-4">
                <div className="flex gap-2 justify-center">
                  {/* EDIT */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      handleEdit(item);
                    }}
                    className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-lg text-xs font-semibold transition"
                  >
                    ✏️ Edit
                  </button>

                  {/* DELETE */}
                  <button
                    onClick={() =>
                      handleDelete(item.id)
                    }
                    className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-lg text-xs font-semibold transition"
                  >
                    🗑 Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DataTable;