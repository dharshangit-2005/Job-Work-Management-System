
import { useState } from "react";
import "./index.css";

type Order = {
  id: string;
  name: string;
  vendor: string;
  qty: number;
  dispatched: number;
  returned: number;
  status: string;
};

const initialOrders: Order[] = [
  { id: "JW001", name: "Steel Components", vendor: "ABC Industries", qty: 100, dispatched: 60, returned: 40, status: "In Progress" },
  { id: "JW002", name: "Metal Parts", vendor: "SK Engineering", qty: 200, dispatched: 200, returned: 150, status: "In Progress" },
  { id: "JW003", name: "Machine Parts", vendor: "RK Industries", qty: 150, dispatched: 150, returned: 150, status: "Completed" },
  { id: "JW004", name: "Iron Sheets", vendor: "Star Works", qty: 300, dispatched: 100, returned: 20, status: "Overdue" },
];

const initialSubs = [
  { id: 1, name: "ABC Industries", contact: "Ravi", phone: "9876543210", address: "Chennai" },
  { id: 2, name: "SK Engineering", contact: "Kumar", phone: "9876543211", address: "Coimbatore" },
];

function App() {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [active, setActive] = useState("Dashboard");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const [newOrderId, setNewOrderId] = useState("");
  const [newOrderName, setNewOrderName] = useState("");
  const [newOrderVendor, setNewOrderVendor] = useState("");
  const [newOrderQty, setNewOrderQty] = useState("");
  const [orderMessage, setOrderMessage] = useState("");

  const [dispatchOrder, setDispatchOrder] = useState("JW001");
  const [dispatchQty, setDispatchQty] = useState("");
  const [dispatchDate, setDispatchDate] = useState("");

  const [returnOrder, setReturnOrder] = useState("JW001");
  const [acceptedQty, setAcceptedQty] = useState("");
  const [rejectedQty, setRejectedQty] = useState("");
  const [reworkQty, setReworkQty] = useState("");
  const [scrapQty, setScrapQty] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [challanNo, setChallanNo] = useState("");

  const [message, setMessage] = useState("");

  const [subcontractors, setSubcontractors] = useState(initialSubs);
  const [subName, setSubName] = useState("");
  const [subContact, setSubContact] = useState("");
  const [subPhone, setSubPhone] = useState("");
  const [subAddress, setSubAddress] = useState("");
  const [subMessage, setSubMessage] = useState("");

  const [history, setHistory] = useState<
    { id: number; orderId: string; type: string; quantity: number; date: string; details: string }[]
  >([]);

  const filtered = orders.filter(o => {
    const matchesSearch = `${o.id} ${o.name} ${o.vendor}`.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "All" || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalOrders = orders.length;
  const inProgress = orders.filter(o => o.status === "In Progress").length;
  const completed = orders.filter(o => o.status === "Completed").length;
  const overdue = orders.filter(o => o.status === "Overdue").length;

  function navigate(page: string) {
    setActive(page);
    setSelectedOrder(null);
    setMessage("");
  }

  function saveDispatch() {
    const quantity = Number(dispatchQty);
    const order = orders.find(o => o.id === dispatchOrder);

    if (!order || !Number.isInteger(quantity) || quantity <= 0) {
      setMessage("Please enter a valid quantity.");
      return;
    }
    if (!dispatchDate) {
      setMessage("Please select dispatch date.");
      return;
    }
    if (quantity > order.qty - order.dispatched) {
      setMessage(`Only ${order.qty - order.dispatched} quantity can be dispatched.`);
      return;
    }

    setOrders(previous => previous.map(o =>
      o.id === dispatchOrder ? { ...o, dispatched: o.dispatched + quantity } : o
    ));

    setHistory(previous => [...previous, {
      id: Date.now(),
      orderId: dispatchOrder,
      type: "Dispatch",
      quantity,
      date: dispatchDate,
      details: `Dispatched ${quantity} items`
    }]);

    setMessage(`Successfully dispatched ${quantity} items for ${dispatchOrder}.`);
    setDispatchQty("");
    setDispatchDate("");
  }

  function saveReturn() {
    const accepted = Number(acceptedQty) || 0;
    const rejected = Number(rejectedQty) || 0;
    const rework = Number(reworkQty) || 0;
    const scrap = Number(scrapQty) || 0;
    const order = orders.find(o => o.id === returnOrder);

    if (!order) {
      setMessage("Please select a valid order.");
      return;
    }
    if (!challanNo.trim() || !returnDate) {
      setMessage("Enter challan number and return date.");
      return;
    }

    const total = accepted + rejected + rework + scrap;
    const pending = order.dispatched - order.returned;

    if ([accepted, rejected, rework, scrap].some(q => !Number.isInteger(q) || q < 0)) {
      setMessage("Enter valid quantities.");
      return;
    }
    if (total <= 0) {
      setMessage("Enter return quantity.");
      return;
    }
    if (total > pending) {
      setMessage(`Only ${pending} quantity can be returned.`);
      return;
    }

    setOrders(previous => previous.map(o =>
      o.id === returnOrder ? { ...o, returned: o.returned + total } : o
    ));

    setHistory(previous => [...previous, {
      id: Date.now(),
      orderId: returnOrder,
      type: "Return",
      quantity: total,
      date: returnDate,
      details: `Challan: ${challanNo}, Accepted: ${accepted}, Rejected: ${rejected}, Rework: ${rework}, Scrap: ${scrap}`
    }]);

    setMessage("Return submitted successfully!");
    setAcceptedQty("");
    setRejectedQty("");
    setReworkQty("");
    setScrapQty("");
    setChallanNo("");
    setReturnDate("");
  }

  function addOrder() {
    if (!newOrderId.trim() || !newOrderName.trim() || !newOrderVendor.trim() || !newOrderQty) {
      setOrderMessage("Please fill all fields.");
      return;
    }

    const quantity = Number(newOrderQty);

    if (!Number.isInteger(quantity) || quantity <= 0) {
      setOrderMessage("Enter valid quantity.");
      return;
    }
    if (orders.some(o => o.id === newOrderId.trim())) {
      setOrderMessage("Order ID already exists.");
      return;
    }

    setOrders(previous => [...previous, {
      id: newOrderId.trim(),
      name: newOrderName,
      vendor: newOrderVendor,
      qty: quantity,
      dispatched: 0,
      returned: 0,
      status: "In Progress"
    }]);

    setNewOrderId("");
    setNewOrderName("");
    setNewOrderVendor("");
    setNewOrderQty("");
    setOrderMessage("New order added successfully!");
  }

  function addSubcontractor() {
    if (!subName.trim() || !subContact.trim() || !subPhone.trim() || !subAddress.trim()) {
      setSubMessage("Please fill all fields.");
      return;
    }
    if (!/^\d{10}$/.test(subPhone)) {
      setSubMessage("Enter a valid 10-digit phone number.");
      return;
    }

    setSubcontractors(previous => [...previous, {
      id: Date.now(),
      name: subName,
      contact: subContact,
      phone: subPhone,
      address: subAddress
    }]);

    setSubName("");
    setSubContact("");
    setSubPhone("");
    setSubAddress("");
    setSubMessage("Subcontractor added successfully!");
  }

  const inputStyle: React.CSSProperties = {
    padding: "12px 14px",
    border: "1px solid #e2e8f0",
    borderRadius: 9,
    width: "100%",
    outline: "none",
    background: "#fff",
    marginTop: 7
  };

  const primaryButton: React.CSSProperties = {
    padding: "12px 20px",
    background: "#315efb",
    color: "white",
    border: 0,
    borderRadius: 9,
    fontWeight: 600,
    cursor: "pointer"
  };

  const panel: React.CSSProperties = {
  background: "#151c2c",
  borderRadius: 15,
  padding: 24,
  border: "1px solid #26354d",
  marginTop: 22,
  color: "#e2e8f0"
};

  const labelStyle: React.CSSProperties = {
    display: "block",
    marginTop: 15,
    fontSize: 13,
    fontWeight: 600,
    color: "#475569"
  };

  const navItems = [
    { name: "Dashboard", icon: "▦" },
    { name: "Orders", icon: "▤" },
    { name: "Subcontractors", icon: "♙" },
    { name: "Dispatch", icon: "➜" },
    { name: "Returns", icon: "↩" }
  ];

  return (
    <div className="app-layout">#0b1f3a
      <style>{`
        * { box-sizing: border-box; }
        body { background: #eff6ff; }
        .app-layout { display:flex; min-height:100vh; background:#080b12; color:#e2e8f0; }
        .sidebar { width:245px; background:#0b1f3a; color:white; padding:27px 17px; flex-shrink:0; }
        .brand { font-size:23px; font-weight:800; padding:0 12px; }
        .brand span { color:#7dd3fc; }
        .side-sub { color:#a5b4d0; font-size:12px; padding:5px 12px 35px; }
        .nav-title { color:#8193b5; font-size:10px; font-weight:700; padding:12px; letter-spacing:1.5px; }
        .nav-button { display:flex; align-items:center; gap:13px; width:100%; border:0; color:#cbd5e1; background:transparent; padding:13px 14px; border-radius:10px; margin:5px 0; text-align:left; font-size:14px; }
        .nav-button:hover,.nav-button.active { background:#2563eb; color:white; }
        .nav-icon { font-size:19px; width:22px; text-align:center; }
        .main-area { flex:1; min-width:0; padding:30px 35px;background:#080b12; }
        .topbar { display:flex; justify-content:space-between; align-items:center; gap:15px; flex-wrap:wrap; }
        .muted { color:#94a3b8; font-size:13px; }
        .page-title { font-size:26px; font-weight:750; color:#7dd3fc; margin:0 0 6px; }
        .profile {
  background:#151c2c;
  border:1px solid #26354d;
  padding:9px 14px;
  border-radius:12px;
  font-size:13px;
  color:#e2e8f0;
}
        .stats { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:18px; margin-top:28px; }
        .stat-card { background:#151c2c; padding:22px; border-radius:15px; border:1px solid #26354d; min-width:0; }
        .stat-top { display:flex; justify-content:space-between; align-items:center; }
        .stat-icon { width:42px; height:42px; border-radius:12px; display:grid; place-items:center; font-size:20px; }
        .stat-value { font-size:29px; font-weight:750; margin-top:18px; color:#7dd3fc; }
        .stat-label { color:#cbd5e1; font-size:13px; }
        .section-heading { font-size:17px; font-weight:700; margin-bottom:7px;  color:#e2e8f0;}
        .table-wrap { overflow-x:auto; margin-top:18px; }
        .data-table { width:100%; min-width:700px; text-align:left; border-collapse:collapse; font-size:13px; }
        .data-table th {
  padding:14px 12px;
  color:#7dd3fc;
  background:#1e293b;
  font-size:11px;
  text-transform:uppercase;
  letter-spacing:.5px;
}
        .data-table td {
  padding:16px 12px;
  border-bottom:1px solid #26354d;
  color:#e2e8f0;
}
        .data-table tr:last-child td { border-bottom:0; }
        .status { display:inline-block; padding:6px 10px; border-radius:20px; font-size:11px; font-weight:700; }
        .progress { background:#fff4df; color:#c17a12; }
        .done { background:#dcfce7; color:#16834a; }
        .late { background:#fee2e2; color:#dc2626; }
        .form-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:15px; }
        .field { min-width:0; }
        .message { margin-top:15px; font-size:13px; color:#16834a; }
        .secondary-button {
  padding:10px 15px;
  border:1px solid #334155;
  background:#1e293b;
  border-radius:8px;
  color:#7dd3fc;
  font-weight:600;
}
input, select, textarea {
  background:#151c2c !important;
  color:#e2e8f0 !important;
  border:1px solid #334155 !important;
  border-radius:8px;
  padding:10px;
}

input::placeholder,
textarea::placeholder {
  color:#94a3b8;
}

input:focus,
select:focus,
textarea:focus {
  outline:2px solid #2563eb;
}
        @media(max-width:850px) {
          .sidebar { width:190px; }
          .main-area { padding:24px 18px; }
          .stats { grid-template-columns:repeat(2,minmax(0,1fr)); }
        }
        @media(max-width:600px) {
          .app-layout { display:block; }
          .sidebar { width:100%; padding:15px; }
          .brand { font-size:20px; }
          .side-sub { padding-bottom:10px; }
          .nav-title { display:none; }
          .nav-list { display:flex; overflow-x:auto; gap:5px; }
          .nav-button { width:auto; flex-shrink:0; padding:10px; font-size:12px; }
          .main-area { padding:20px 14px; }
          .stats { gap:10px; }
          .stat-card { padding:15px; }
          .stat-value { font-size:24px; }
          .form-grid { grid-template-columns:1fr; }
        }
      `}</style>

      <aside className="sidebar">
        <div className="brand">Job<span>Work.</span></div>
        <div className="side-sub">MANAGEMENT SYSTEM</div>

        <div className="nav-title">MAIN MENU</div>
        <div className="nav-list">
          {navItems.map(item => (
            <button
              key={item.name}
              className={`nav-button ${active === item.name ? "active" : ""}`}
              onClick={() => navigate(item.name)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.name}
            </button>
          ))}
        </div>

        <div style={{ marginTop: 55, padding: 14, background: "#243765", borderRadius: 12 }}>
          <div style={{ fontSize: 12, color: "#bfdbfe" }}>WORKSPACE</div>
          <p style={{ fontWeight: 700, marginTop: 8 }}>Job Work Manager</p>
          <p style={{ fontSize: 11, color: "#a5b4d0", marginTop: 5 }}>Manage your daily operations</p>
        </div>
      </aside>

      <main className="main-area">
        <div className="topbar">
          <div>
            <h1 className="page-title">
              {selectedOrder ? "Order Details" : active === "Dashboard" ? "Dashboard Overview" : active}
            </h1>
            <p className="muted">Welcome back! Here's what's happening with your business.</p>
          </div>
          <div className="profile">♙ &nbsp; Admin &nbsp;⌄</div>
        </div>

        {active === "Dashboard" && !selectedOrder && (
          <>
            <div className="stats">
              {[
                { label: "Total Orders", value: totalOrders, icon: "▤", color: "#e9efff", text: "#315efb" },
                { label: "In Progress", value: inProgress, icon: "◷", color: "#fff1d9", text: "#d18a19" },
                { label: "Completed", value: completed, icon: "✓", color: "#dcfce7", text: "#159653" },
                { label: "Overdue", value: overdue, icon: "!", color: "#fee2e2", text: "#dc4545" }
              ].map(card => (
                <div className="stat-card" key={card.label}>
                  <div className="stat-top">
                    <span className="stat-label">{card.label}</span>
                    <span className="stat-icon" style={{ background: card.color, color: card.text }}>{card.icon}</span>
                  </div>
                  <div className="stat-value">{card.value}</div>
                  <p className="muted" style={{ marginTop: 5 }}>Current records</p>
                </div>
              ))}
            </div>

            <div style={panel}>
              <div className="topbar">
                <div>
                  <h2 className="section-heading">Recent Job Work Orders</h2>
                  <p className="muted">Overview of your latest orders</p>
                </div>
                <button style={primaryButton} onClick={() => navigate("Orders")}>View All Orders →</button>
              </div>
              <div className="table-wrap">
                <table className="data-table">
                  <thead><tr><th>Order ID</th><th>Item Name</th><th>Subcontractor</th><th>Quantity</th><th>Status</th><th>Action</th></tr></thead>
                  <tbody>
                    {orders.slice(0, 5).map(o => (
                      <tr key={o.id}>
                        <td><b>{o.id}</b></td><td>{o.name}</td><td>{o.vendor}</td><td>{o.qty}</td>
                        <td><span className={`status ${o.status === "Completed" ? "done" : o.status === "Overdue" ? "late" : "progress"}`}>{o.status}</span></td>
                        <td><button className="secondary-button" onClick={() => setSelectedOrder(o)}>View</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div style={panel}>
              <h2 className="section-heading">Quick Actions</h2>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 16 }}>
                <button style={primaryButton} onClick={() => navigate("Orders")}>+ Add New Order</button>
                <button className="secondary-button" onClick={() => navigate("Dispatch")}>+ New Dispatch</button>
                <button className="secondary-button" onClick={() => navigate("Returns")}>+ New Return</button>
              </div>
            </div>
          </>
        )}

        {active === "Orders" && !selectedOrder && (
          <>
            <div style={panel}>
              <h2 className="section-heading">Add New Job Work Order</h2>
              <div className="form-grid">
                <div className="field"><label style={labelStyle}>Order ID</label><input style={inputStyle} placeholder="Example: JW005" value={newOrderId} onChange={e => setNewOrderId(e.target.value)} /></div>
                <div className="field"><label style={labelStyle}>Item Name</label><input style={inputStyle} placeholder="Enter item name" value={newOrderName} onChange={e => setNewOrderName(e.target.value)} /></div>
                <div className="field"><label style={labelStyle}>Subcontractor</label><input style={inputStyle} placeholder="Company name" value={newOrderVendor} onChange={e => setNewOrderVendor(e.target.value)} /></div>
                <div className="field"><label style={labelStyle}>Quantity</label><input type="number" style={inputStyle} placeholder="Enter quantity" value={newOrderQty} onChange={e => setNewOrderQty(e.target.value)} /></div>
              </div>
              <button style={{ ...primaryButton, marginTop: 18 }} onClick={addOrder}>+ Add Order</button>
              {orderMessage && <p className="message">{orderMessage}</p>}
            </div>

            <div style={panel}>
              <h2 className="section-heading">All Job Work Orders</h2>
              <div className="form-grid" style={{ marginTop: 15 }}>
                <input style={inputStyle} placeholder="Search order..." value={search} onChange={e => setSearch(e.target.value)} />
                <select style={inputStyle} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                  <option value="All">All Status</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                  <option value="Overdue">Overdue</option>
                </select>
              </div>
              <div className="table-wrap">
                <table className="data-table">
                  <thead><tr><th>Order ID</th><th>Item</th><th>Subcontractor</th><th>Quantity</th><th>Dispatched</th><th>Returned</th><th>Status</th><th>Action</th></tr></thead>
                  <tbody>
                    {filtered.map(o => (
                      <tr key={o.id}>
                        <td><b>{o.id}</b></td><td>{o.name}</td><td>{o.vendor}</td><td>{o.qty}</td><td>{o.dispatched}</td><td>{o.returned}</td>
                        <td><span className={`status ${o.status === "Completed" ? "done" : o.status === "Overdue" ? "late" : "progress"}`}>{o.status}</span></td>
                        <td><button className="secondary-button" onClick={() => setSelectedOrder(o)}>Details</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filtered.length === 0 && <p className="muted" style={{ padding: 20 }}>No orders found.</p>}
              </div>
            </div>
          </>
        )}

        {selectedOrder && (
          <div style={panel}>
            <button className="secondary-button" onClick={() => setSelectedOrder(null)}>← Back</button>
            <h2 style={{ marginTop: 22, fontSize: 22 }}>{selectedOrder.name}</h2>
            <p className="muted" style={{ marginTop: 7 }}>Order ID: {selectedOrder.id}</p>
            <div className="stats" style={{ gridTemplateColumns: "repeat(2,minmax(0,1fr))" }}>
              {[
                ["Order Quantity", selectedOrder.qty],
                ["Dispatched", selectedOrder.dispatched],
                ["Returned", selectedOrder.returned],
                ["Pending Dispatch", selectedOrder.qty - selectedOrder.dispatched],
                ["Pending Return", selectedOrder.dispatched - selectedOrder.returned]
              ].map(([label, value]) => (
                <div className="stat-card" key={String(label)}>
                  <p className="stat-label">{label}</p>
                  <div className="stat-value">{value}</div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 25 }}>
              <h3 className="section-heading">Order History Timeline</h3>
              {history.filter(h => h.orderId === selectedOrder.id).length === 0 ? <p className="muted" style={{ marginTop: 12 }}>No history available yet.</p> :
                history.filter(h => h.orderId === selectedOrder.id).map(h => (
                  <div key={h.id} style={{ padding: 15, marginTop: 12, borderLeft: "3px solid #315efb", background: "#f8faff", borderRadius: 8 }}>
                    <b>{h.type}</b><p style={{ marginTop: 7 }}>{h.details}</p>
                    <p className="muted" style={{ marginTop: 5 }}>Quantity: {h.quantity} · Date: {h.date}</p>
                  </div>
                ))}
            </div>
          </div>
        )}

        {active === "Dispatch" && (
          <div style={{ ...panel, maxWidth: 650 }}>
            <h2 className="section-heading">New Dispatch</h2>
            <p className="muted">Record items sent to subcontractors</p>
            <label style={labelStyle}>Select Order</label>
            <select style={inputStyle} value={dispatchOrder} onChange={e => setDispatchOrder(e.target.value)}>
              {orders.map(o => <option key={o.id} value={o.id}>{o.id} - {o.name}</option>)}
            </select>
            <label style={labelStyle}>Dispatch Quantity</label>
            <input type="number" min="1" style={inputStyle} placeholder="Enter quantity" value={dispatchQty} onChange={e => setDispatchQty(e.target.value)} />
            <label style={labelStyle}>Dispatch Date</label>
            <input type="date" style={inputStyle} value={dispatchDate} onChange={e => setDispatchDate(e.target.value)} />
            <p className="muted" style={{ marginTop: 16 }}>Remaining quantity: {orders.find(o => o.id === dispatchOrder)?.qty! - (orders.find(o => o.id === dispatchOrder)?.dispatched || 0)}</p>
            <button style={{ ...primaryButton, marginTop: 20 }} onClick={saveDispatch}>Save Dispatch</button>
            {message && <p className="message">{message}</p>}
          </div>
        )}

        {active === "Returns" && (
          <div style={{ ...panel, maxWidth: 750 }}>
            <h2 className="section-heading">New Return</h2>
            <p className="muted">Record returned items and their quantities</p>
            <label style={labelStyle}>Select Order</label>
            <select style={inputStyle} value={returnOrder} onChange={e => setReturnOrder(e.target.value)}>
              {orders.map(o => <option key={o.id} value={o.id}>{o.id} - {o.name}</option>)}
            </select>
            <label style={labelStyle}>Challan Number</label>
            <input style={inputStyle} placeholder="Enter challan number" value={challanNo} onChange={e => setChallanNo(e.target.value)} />
            <label style={labelStyle}>Return Date</label>
            <input type="date" style={inputStyle} value={returnDate} onChange={e => setReturnDate(e.target.value)} />
            <div className="form-grid">
              <div><label style={labelStyle}>Accepted Quantity</label><input type="number" min="0" style={inputStyle} value={acceptedQty} onChange={e => setAcceptedQty(e.target.value)} /></div>
              <div><label style={labelStyle}>Rejected Quantity</label><input type="number" min="0" style={inputStyle} value={rejectedQty} onChange={e => setRejectedQty(e.target.value)} /></div>
              <div><label style={labelStyle}>Rework Quantity</label><input type="number" min="0" style={inputStyle} value={reworkQty} onChange={e => setReworkQty(e.target.value)} /></div>
              <div><label style={labelStyle}>Scrap Quantity</label><input type="number" min="0" style={inputStyle} value={scrapQty} onChange={e => setScrapQty(e.target.value)} /></div>
            </div>
            <p className="muted" style={{ marginTop: 18 }}>Pending Quantity: {Math.max(0, (orders.find(o => o.id === returnOrder)?.dispatched || 0) - (orders.find(o => o.id === returnOrder)?.returned || 0))}</p>
            <button style={{ ...primaryButton, marginTop: 20 }} onClick={saveReturn}>Submit Return</button>
            {message && <p className="message">{message}</p>}
          </div>
        )}

        {active === "Subcontractors" && (
          <>
            <div style={panel}>
              <h2 className="section-heading">Add New Subcontractor</h2>
              <div className="form-grid">
                <div><label style={labelStyle}>Company Name</label><input style={inputStyle} placeholder="Company name" value={subName} onChange={e => setSubName(e.target.value)} /></div>
                <div><label style={labelStyle}>Contact Person</label><input style={inputStyle} placeholder="Contact person" value={subContact} onChange={e => setSubContact(e.target.value)} /></div>
                <div><label style={labelStyle}>Phone Number</label><input style={inputStyle} placeholder="10-digit phone number" value={subPhone} onChange={e => setSubPhone(e.target.value)} /></div>
                <div><label style={labelStyle}>Address</label><input style={inputStyle} placeholder="Address" value={subAddress} onChange={e => setSubAddress(e.target.value)} /></div>
              </div>
              <button style={{ ...primaryButton, marginTop: 18 }} onClick={addSubcontractor}>+ Add Subcontractor</button>
              {subMessage && <p className="message">{subMessage}</p>}
            </div>
            <div style={panel}>
              <h2 className="section-heading">Subcontractor List</h2>
              <div className="table-wrap">
                <table className="data-table">
                  <thead><tr><th>Company</th><th>Contact</th><th>Phone</th><th>Address</th><th>Action</th></tr></thead>
                  <tbody>
                    {subcontractors.map(sub => (
                      <tr key={sub.id}>
                        <td><b>{sub.name}</b></td><td>{sub.contact}</td><td>{sub.phone}</td><td>{sub.address}</td>
                        <td><button className="secondary-button" onClick={() => setSubcontractors(previous => previous.filter(s => s.id !== sub.id))}>Delete</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default App;
