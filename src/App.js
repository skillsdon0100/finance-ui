import React, { useState, useEffect } from "react";
import { Line, Pie } from "react-chartjs-2";
import "chart.js/auto";

function App() {
  const [role, setRole] = useState("viewer");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("latest");

  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem("transactions");
    return saved
      ? JSON.parse(saved)
      : [
          { id: 1, date: "2026-04-01", amount: 5000, category: "Salary", type: "income" },
          { id: 2, date: "2026-04-02", amount: 200, category: "Food", type: "expense" },
          { id: 3, date: "2026-04-03", amount: 1000, category: "Freelance", type: "income" },
          { id: 4, date: "2026-04-04", amount: 300, category: "Shopping", type: "expense" },
        ];
  });

  const [newTx, setNewTx] = useState({
    date: "",
    amount: "",
    category: "",
    type: "expense",
  });
  const [editId, setEditId] = useState(null);
  // Save to localStorage
  useEffect(() => {
    localStorage.setItem("transactions", JSON.stringify(transactions));
  }, [transactions]);

  // Calculations
  const income = transactions.filter(t => t.type === "income").reduce((a, b) => a + b.amount, 0);
  const expense = transactions.filter(t => t.type === "expense").reduce((a, b) => a + b.amount, 0);
  const balance = income - expense;

  // Add Transaction
  const addTransaction = () => {
  if (!newTx.date || !newTx.amount || !newTx.category) {
    alert("Fill all fields");
    return;
  }

  if (editId) {
    // UPDATE
    setTransactions(transactions.map(t =>
      t.id === editId
        ? { ...newTx, id: editId, amount: Number(newTx.amount) }
        : t
    ));
    setEditId(null);
  } else {
    // ADD
    const tx = {
      id: Date.now(),
      ...newTx,
      amount: Number(newTx.amount),
    };
    setTransactions([tx, ...transactions]);
  }

  setNewTx({ date: "", amount: "", category: "", type: "expense" });
};

  // Delete Transaction
  const deleteTransaction = (id) => {
    setTransactions(transactions.filter(t => t.id !== id));
  };

  // Filter + Search + Sort
  let filtered = transactions.filter(t =>
    (filter === "all" || t.type === filter) &&
    t.category.toLowerCase().includes(search.toLowerCase())
  );

  if (sort === "latest") {
    filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
  } else if (sort === "amount") {
    filtered.sort((a, b) => b.amount - a.amount);
  }

  // Chart Data
  const lineData = {
    labels: ["Jan", "Feb", "Mar", "Apr"],
    datasets: [{ label: "Balance", data: [1000, 2000, 1500, 3000] }],
  };

  const categoryTotals = {};
  transactions.forEach(t => {
    if (t.type === "expense") {
      categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
    }
  });

  const pieData = {
    labels: Object.keys(categoryTotals),
    datasets: [{ data: Object.values(categoryTotals) }],
  };

  return (
    <div className="bg-gray-100 min-h-screen p-6">

      {/* Header */}
      <div className="flex justify-between mb-6">
        <h1 className="text-3xl font-bold">Finance Dashboard</h1>

        <select
          className="border p-2 rounded"
          onChange={(e) => setRole(e.target.value)}
        >
          <option value="viewer">Viewer</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      {/* Cards */}
      <div className="grid md:grid-cols-3 gap-4 mb-6">
        <div className="bg-blue-500 text-white p-4 rounded-xl shadow">
          Balance ₹{balance}
        </div>
        <div className="bg-green-500 text-white p-4 rounded-xl shadow">
          Income ₹{income}
        </div>
        <div className="bg-red-500 text-white p-4 rounded-xl shadow">
          Expense ₹{expense}
        </div>
      </div>

      {/* Charts */}
      <div className="grid md:grid-cols-2 gap-6 mb-6">
        <div className="bg-white p-4 rounded-xl shadow">
          <Line data={lineData} />
        </div>
        <div className="bg-white p-4 rounded-xl shadow">
          <Pie data={pieData} />
        </div>
      </div>

      {/* Transactions */}
      <div className="bg-white p-4 rounded-xl shadow mb-6">
        <h2 className="font-bold mb-3">Transactions</h2>

        {/* Admin Form */}
        {role === "admin" && (
          <div className="grid md:grid-cols-5 gap-2 mb-4">
            <input type="date" value={newTx.date}
              onChange={e => setNewTx({ ...newTx, date: e.target.value })}
              className="border p-2 rounded" />

            <input type="number" placeholder="Amount"
              value={newTx.amount}
              onChange={e => setNewTx({ ...newTx, amount: e.target.value })}
              className="border p-2 rounded" />

            <input type="text" placeholder="Category"
              value={newTx.category}
              onChange={e => setNewTx({ ...newTx, category: e.target.value })}
              className="border p-2 rounded" />

            <select value={newTx.type}
              onChange={e => setNewTx({ ...newTx, type: e.target.value })}
              className="border p-2 rounded">
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>

            <button onClick={addTransaction}
              conClick={addTransaction}
              className="bg-blue-500 text-white rounded px-3"
>
              {editId ? "Update" : "Add"}
            </button>
          </div>
        )}

        {/* Search + Sort */}
        <div className="flex gap-2 mb-3">
          <input
            placeholder="Search category..."
            className="border p-2 rounded w-full"
            onChange={(e) => setSearch(e.target.value)}
          />

          <select onChange={(e) => setSort(e.target.value)} className="border p-2 rounded">
            <option value="latest">Latest</option>
            <option value="amount">Amount</option>
          </select>
        </div>

        {/* Filter */}
        <div className="mb-3 space-x-2">
          <button onClick={() => setFilter("all")} className="bg-gray-200 px-2 rounded">All</button>
          <button onClick={() => setFilter("income")} className="bg-green-200 px-2 rounded">Income</button>
          <button onClick={() => setFilter("expense")} className="bg-red-200 px-2 rounded">Expense</button>
        </div>

        {/* Table */}
        <table className="w-full text-left">
          <thead>
            <tr className="border-b">
              <th>Date</th>
              <th>Category</th>
              <th>Amount</th>
              <th>Type</th>
              {role === "admin" && <th>Action</th>}
            </tr>
          </thead>

          <tbody>
            {filtered.map(t => (
              <tr key={t.id} className="border-b">
                <td>{t.date}</td>
                <td>{t.category}</td>
                <td>₹{t.amount}</td>
                <td>{t.type}</td>

                {role === "admin" && (
                  <td>
                    <button
                      onClick={() => {
                        setNewTx(t);
                        setEditId(t.id);
                      }}
                      className="text-blue-500 mr-2"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => deleteTransaction(t.id)}
                      className="text-red-500"
                    >
                      Delete
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Insights */}
      <div className="bg-white p-4 rounded-xl shadow">
  <h2 className="font-bold">Insights</h2>

 

  
 <p>
  Top category: {
    Object.entries(
      transactions
        .filter(t => t.type === "expense")
        .reduce((acc, t) => {
          acc[t.category] = (acc[t.category] || 0) + t.amount;
          return acc;
        }, {})
    ).sort((a, b) => b[1] - a[1])[0]?.[0] || "N/A"
  }
</p>

<p>
  {income > expense
    ? "You are saving money 👍"
    : "Your expenses are higher ⚠️"}
</p>
  
</div>

    </div>
  );
}

export default App;