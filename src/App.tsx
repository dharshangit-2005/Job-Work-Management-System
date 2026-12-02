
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

function App() {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [newOrderId, setNewOrderId] = useState("");
const [newOrderName, setNewOrderName] = useState("");
const [newOrderVendor, setNewOrderVendor] = useState("");
const [newOrderQty, setNewOrderQty] = useState("");
const [orderMessage, setOrderMessage] = useState("");
  
const [history, setHistory] = useState<
  {
    id: number;
    orderId: string;
    type: string;
    quantity: number;
    date: string;
    details: string;
  }[]
>([]);

  const [active, setActive] = useState("Dashboard");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [dispatchOrder, setDispatchOrder] = useState("JW001");
  const [dispatchQty, setDispatchQty] = useState("");
  const [dispatchDate, setDispatchDate] = useState("");
  const [message, setMessage] = useState("");
  const [returnOrder, setReturnOrder] = useState("JW001");
const [acceptedQty, setAcceptedQty] = useState("");
const [rejectedQty, setRejectedQty] = useState("");
const [reworkQty, setReworkQty] = useState("");
const [scrapQty, setScrapQty] = useState("");
const [returnDate, setReturnDate] = useState("");
const [challanNo, setChallanNo] = useState("");
const [subcontractors, setSubcontractors] = useState([
  {
    id: 1,
    name: "ABC Industries",
    contact: "Ravi",
    phone: "9876543210",
    address: "Chennai"
  },
  {
    id: 2,
    name: "SK Engineering",
    contact: "Kumar",
    phone: "9876543211",
    address: "Coimbatore"
  }
]);

const [subName, setSubName] = useState("");
const [subContact, setSubContact] = useState("");
const [subPhone, setSubPhone] = useState("");
const [subAddress, setSubAddress] = useState("");
const [subMessage, setSubMessage] = useState("");
 
const filtered = orders.filter(o => {
  const matchesSearch =
    `${o.id} ${o.name} ${o.vendor}`
      .toLowerCase()
      .includes(search.toLowerCase());

  const matchesStatus =
    statusFilter === "All" || o.status === statusFilter;

  return matchesSearch && matchesStatus;
});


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
      o.id === dispatchOrder
        ? { ...o, dispatched: o.dispatched + quantity }
        : o
    ));
    setMessage(`Successfully dispatched ${quantity} items for ${dispatchOrder}.`);
    
setHistory(previous => [
  ...previous,
  {
    id: Date.now(),
    orderId: dispatchOrder,
    type: "Dispatch",
    quantity: quantity,
    date: dispatchDate,
    details: `Dispatched ${quantity} items`
  }
]);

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
      o.id === returnOrder
        ? { ...o, returned: o.returned + total }
        : o
    ));

    setMessage("Return submitted successfully!");
    
setHistory(previous => [
  ...previous,
  {
    id: Date.now(),
    orderId: returnOrder,
    type: "Return",
    quantity: total,
    date: returnDate,
    details: `Accepted: ${accepted}, Rejected: ${rejected}, Rework: ${rework}, Scrap: ${scrap}`
  }
]);

    setAcceptedQty("");
    setRejectedQty("");
    setReworkQty("");
    setScrapQty("");
    setChallanNo("");
    setReturnDate("");
  }
  function addOrder() {
  if (!newOrderId || !newOrderName || !newOrderVendor || !newOrderQty) {
    setOrderMessage("Please fill all fields");
    return;
  }

  const quantity = Number(newOrderQty);

  if (!Number.isInteger(quantity) || quantity <= 0) {
    setOrderMessage("Enter valid quantity");
    return;
  }

  if (orders.some(o => o.id === newOrderId.trim())) {
    setOrderMessage("Order ID already exists");
    return;
  }

  setOrders([...orders, {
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
  if (
    !subName.trim() ||
    !subContact.trim() ||
    !subPhone.trim() ||
    !subAddress.trim()
  ) {
    setSubMessage("Please fill all fields");
    return;
  }

  if (!/^\d{10}$/.test(subPhone)) {
    setSubMessage("Enter a valid 10-digit phone number");
    return;
  }

  const newSubcontractor = {
    id: Date.now(),
    name: subName,
    contact: subContact,
    phone: subPhone,
    address: subAddress
  };

  setSubcontractors([...subcontractors, newSubcontractor]);

  setSubName("");
  setSubContact("");
  setSubPhone("");
  setSubAddress("");
  setSubMessage("Subcontractor added successfully!");
}

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "Arial" }}>
      <aside style={{ width: 230, background: "#172554", color: "white", padding: 25 }}>
        <h2>JobWork</h2>
        <p>Management System</p>
        {["Dashboard", "Orders", "Subcontractors", "Dispatch", "Returns"].map(item => (
          <button key={item} onClick={() => { setActive(item); setSelectedOrder(null); setMessage(""); }}
            style={{ display: "block", width: "100%", padding: 14, marginTop: 15,
              textAlign: "left", cursor: "pointer", color: "white", border: 0,
              borderRadius: 8, background: active === item ? "#2563eb" : "transparent" }}>
            {item}
          </button>
        ))}
      </aside>

      <main style={{ flex: 1, padding: 35, background: "#f1f5f9" }}>
        <h1>{selectedOrder ? "Order Details" : active}</h1>
        <p style={{ color: "#64748b", marginTop: 10 }}>Job Work Management System</p>

        {active === "Dashboard" && !selectedOrder && (
          <div style={{ display: "flex", gap: 20, flexWrap: "wrap", marginTop: 30 }}>
            {[["Total Orders", orders.length.toString()],
              ["In Progress", orders.filter(o => o.status === "In Progress").length.toString()],
              ["Completed", orders.filter(o => o.status === "Completed").length.toString()],
              ["Overdue", orders.filter(o => o.status === "Overdue").length.toString()]
            ].map(([a,b]) => (
              <div key={a} style={{ background: "white", padding: 25, borderRadius: 12, flex: 1, minWidth: 150 }}>
                <p>{a}</p><h1 style={{ color: "#2563eb" }}>{b}</h1>
              </div>
            ))}
          </div>
        )}

        {active === "Orders" && !selectedOrder && (
          <div style={{ background: "white", padding: 25, marginTop: 30, borderRadius: 12 }}>
            <h2>All Job Work Orders</h2>
            <div style={{ background: "#f8fafc", padding: 15, borderRadius: 10, marginBottom: 20 }}>
  <h3>Add New Order</h3>

  <input
    placeholder="Order ID"
    value={newOrderId}
    onChange={(e) => setNewOrderId(e.target.value)}
    style={{ padding: 10, margin: 5 }}
  />

  <input
    placeholder="Item Name"
    value={newOrderName}
    onChange={(e) => setNewOrderName(e.target.value)}
    style={{ padding: 10, margin: 5 }}
  />

  <input
    placeholder="Subcontractor"
    value={newOrderVendor}
    onChange={(e) => setNewOrderVendor(e.target.value)}
    style={{ padding: 10, margin: 5 }}
  />

  <input
    type="number"
    placeholder="Quantity"
    value={newOrderQty}
    onChange={(e) => setNewOrderQty(e.target.value)}
    style={{ padding: 10, margin: 5 }}
  />

  <button onClick={addOrder}>Add Order</button>

  {orderMessage && <p>{orderMessage}</p>}
</div>
            
            <input placeholder="Search order..." value={search} onChange={e => setSearch(e.target.value)}
              style={{ padding: 12, width: "100%", maxWidth: 400, margin: "20px 0", border: "1px solid #ccc", borderRadius: 8 }} />
              
<select
  value={statusFilter}
  onChange={e => setStatusFilter(e.target.value)}
  style={{
    padding: 12,
    margin: "10px 0 20px 10px",
    border: "1px solid #ccc",
    borderRadius: 8
  }}
>
  <option value="All">All Status</option>
  <option value="In Progress">In Progress</option>
  <option value="Completed">Completed</option>
  <option value="Overdue">Overdue</option>
</select>

            <div style={{ overflowX: "auto" }}>
              <table width="100%" cellPadding="12" style={{ borderCollapse: "collapse", textAlign: "left" }}>
                <thead><tr style={{ background: "#e2e8f0" }}>
                  <th>Order ID</th><th>Item</th><th>Subcontractor</th><th>Quantity</th><th>Dispatched</th><th>Returned</th><th>Status</th><th>Action</th>
                </tr></thead>
                <tbody>{filtered.map(o => (
                  <tr key={o.id} style={{ borderBottom: "1px solid #ddd" }}>
                    <td>{o.id}</td><td>{o.name}</td><td>{o.vendor}</td><td>{o.qty}</td>
                    <td>{o.dispatched}</td><td>{o.returned}</td><td>{o.status}</td>
                    <td><button onClick={() => setSelectedOrder(o)}>View Details</button></td>
                  </tr>
                ))}</tbody>
              </table>
              {filtered.length === 0 && <p>No orders found.</p>}
            </div>
          </div>
        )}

        {selectedOrder && (
          <div style={{ background: "white", padding: 25, marginTop: 30, borderRadius: 12 }}>
            <button onClick={() => setSelectedOrder(null)}>← Back to Orders</button>
            <h2 style={{ marginTop: 20 }}>{selectedOrder.name}</h2>
            <p>Order ID: {selectedOrder.id}</p>
            <p>Subcontractor: {selectedOrder.vendor}</p>
            <p>Order Quantity: {selectedOrder.qty}</p>
            <p>Dispatched Quantity: {selectedOrder.dispatched}</p>
            <p>Returned Quantity: {selectedOrder.returned}</p>
            <p>Pending Dispatch: {selectedOrder.qty - selectedOrder.dispatched}</p>
            <p>Status: {selectedOrder.status}</p>
            
<div style={{
  marginTop: 20,
  padding: 20,
  background: "#eff6ff",
  borderRadius: 10
}}>
  <h3>Quantity Reconciliation</h3>

  <p>Order Quantity: {selectedOrder.qty}</p>

  <p>Dispatched Quantity: {selectedOrder.dispatched}</p>

  <p>Returned Quantity: {selectedOrder.returned}</p>

  <p>Pending Dispatch: {selectedOrder.qty - selectedOrder.dispatched}</p>

  <p>Pending Return: {selectedOrder.dispatched - selectedOrder.returned}</p>
</div>

<div style={{
  background: "white",
  padding: 20,
  marginTop: 20,
  borderRadius: 10
}}>
  <h3>Order History Timeline</h3>

  {history.filter(item => item.orderId === selectedOrder.id).length === 0 ? (
    <p>No history available yet.</p>
  ) : (
    history
      .filter(item => item.orderId === selectedOrder.id)
      .map(item => (
        <div key={item.id} style={{
          borderLeft: "3px solid #2563eb",
          padding: 15,
          marginTop: 15
        }}>
          <h4>{item.type}</h4>
          <p>{item.details}</p>
          <p>Quantity: {item.quantity}</p>
          <p>Date: {item.date}</p>
        </div>
      ))
  )}
</div>


          </div>
        )}

        {active === "Dispatch" && (
          <div style={{ background: "white", padding: 25, marginTop: 30, borderRadius: 12, maxWidth: 600 }}>
            <h2>New Dispatch</h2>
            <p style={{ marginTop: 15 }}>Select Order</p>
            <select value={dispatchOrder} onChange={e => setDispatchOrder(e.target.value)} style={{ padding: 12, width: "100%", marginTop: 8 }}>
              {orders.map(o => <option key={o.id} value={o.id}>{o.id} - {o.name}</option>)}
            </select>
            <p style={{ marginTop: 15 }}>Dispatch Quantity</p>
            <input type="number" min="1" value={dispatchQty} onChange={e => setDispatchQty(e.target.value)} placeholder="Enter quantity" style={{ padding: 12, width: "100%", marginTop: 8 }} />
            <p style={{ marginTop: 15 }}>Dispatch Date</p>
            <input type="date" value={dispatchDate} onChange={e => setDispatchDate(e.target.value)} style={{ padding: 12, width: "100%", marginTop: 8 }} />
            <button onClick={saveDispatch} style={{ marginTop: 20, padding: 13, background: "#2563eb", color: "white", border: 0, borderRadius: 8, cursor: "pointer" }}>Save Dispatch</button>
            {message && <p style={{ marginTop: 15, color: message.startsWith("Successfully") ? "green" : "red" }}>{message}</p>}
            <p style={{ marginTop: 15 }}>Remaining quantity: {orders.find(o => o.id === dispatchOrder)!.qty - orders.find(o => o.id === dispatchOrder)!.dispatched}</p>
          </div>
        )}
        
{active === "Subcontractors" && !selectedOrder && (
  <div style={{ padding: "20px" }}>
    <h2>Subcontractor Management</h2>
    <p>Add and manage your subcontractors</p>

    <div style={{
      background: "white",
      padding: "20px",
      borderRadius: "10px",
      marginTop: "20px"
    }}>
      <h3>Add New Subcontractor</h3>

      <input
        placeholder="Company Name"
        value={subName}
        onChange={(e) => setSubName(e.target.value)}
      />

      <input
        placeholder="Contact Person"
        value={subContact}
        onChange={(e) => setSubContact(e.target.value)}
      />

      <input
        placeholder="Phone Number"
        value={subPhone}
        onChange={(e) => setSubPhone(e.target.value)}
      />

      <input
        placeholder="Address"
        value={subAddress}
        onChange={(e) => setSubAddress(e.target.value)}
      />

      <button onClick={addSubcontractor}>
        Add Subcontractor
      </button>

      {subMessage && <p>{subMessage}</p>}
    </div>

    <div style={{
      background: "white",
      padding: "20px",
      borderRadius: "10px",
      marginTop: "20px"
    }}>
      <h3>Subcontractor List</h3>

      <table style={{ width: "100%", textAlign: "left" }}>
        <thead>
          <tr>
            <th>Company</th>
            <th>Contact</th>
            <th>Phone</th>
            <th>Address</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {subcontractors.map((sub) => (
            <tr key={sub.id}>
              <td>{sub.name}</td>
              <td>{sub.contact}</td>
              <td>{sub.phone}</td>
              <td>{sub.address}</td>
              <td>
                <button
                  onClick={() =>
                    setSubcontractors(
                      subcontractors.filter((item) => item.id !== sub.id)
                    )
                  }
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
)}

       {active === "Returns" && !selectedOrder && (
  <div style={{ background: "white", padding: 25, marginTop: 30, borderRadius: 12, maxWidth: 600 }}>
    <h2>New Return</h2>

    <p style={{ marginTop: 15 }}>Select Order</p>
    <select value={returnOrder} onChange={e => setReturnOrder(e.target.value)} style={{ padding: 12, width: "100%" }}>
      {orders.map(o => <option key={o.id} value={o.id}>{o.id} - {o.name}</option>)}
    </select>

    <p style={{ marginTop: 15 }}>Challan Number</p>
    <input value={challanNo} onChange={e => setChallanNo(e.target.value)} placeholder="Enter challan number" style={{ padding: 12, width: "100%" }} />

    <p style={{ marginTop: 15 }}>Return Date</p>
    <input type="date" value={returnDate} onChange={e => setReturnDate(e.target.value)} style={{ padding: 12, width: "100%" }} />

    <p style={{ marginTop: 15 }}>Accepted Quantity</p>
    <input type="number" min="0" value={acceptedQty} onChange={e => setAcceptedQty(e.target.value)} style={{ padding: 12, width: "100%" }} />

    <p style={{ marginTop: 15 }}>Rejected Quantity</p>
    <input type="number" min="0" value={rejectedQty} onChange={e => setRejectedQty(e.target.value)} style={{ padding: 12, width: "100%" }} />

    <p style={{ marginTop: 15 }}>Rework Quantity</p>
    <input type="number" min="0" value={reworkQty} onChange={e => setReworkQty(e.target.value)} style={{ padding: 12, width: "100%" }} />

    <p style={{ marginTop: 15 }}>Scrap Quantity</p>
    <input type="number" min="0" value={scrapQty} onChange={e => setScrapQty(e.target.value)} style={{ padding: 12, width: "100%" }} />

    <p style={{ marginTop: 15 }}>
      Pending Quantity: {Math.max(0, (orders.find(o => o.id === returnOrder)?.dispatched || 0) - (orders.find(o => o.id === returnOrder)?.returned || 0))}
    </p>

    <button onClick={saveReturn} style={{ marginTop: 20, padding: 13, background: "#2563eb", color: "white", border: 0, borderRadius: 8 }}>
      Submit Return
    </button>

    {message && <p style={{ marginTop: 15, color: message.includes("successfully") ? "green" : "red" }}>{message}</p>}
  </div>
)}
      </main>
    </div>
  );
}

export default App;
