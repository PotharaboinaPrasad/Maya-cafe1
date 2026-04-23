import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import jsPDF from 'jspdf';
import './App.css';

// --- DATA: Added Cookies and Sandwich! ---
const menuItems = [
  { id: 1, name: 'Tea', price: 10, icon: '🍵' },
  { id: 2, name: 'Coffee', price: 15, icon: '☕' },
  { id: 3, name: 'Puffs', price: 25, icon: '🥐' },
  { id: 4, name: 'Cookies', price: 20, icon: '🍪' },
  { id: 5, name: 'Sandwich', price: 50, icon: '🥪' },
];

// ==========================================
// PAGE 1: THE CASHIER POS SCREEN
// ==========================================
function POSScreen() {
  const [cart, setCart] = useState({});

  const updateQuantity = (id, delta) => {
    setCart(prev => ({ ...prev, [id]: Math.max(0, (prev[id] || 0) + delta) }));
  };

  const handleCheckout = async () => {
    const orderItems = menuItems
      .filter(item => cart[item.id] > 0)
      .map(item => ({ name: item.name, price: item.price, qty: cart[item.id] }));

    if (orderItems.length === 0) return alert("Please add items to your cart!");

    const total = orderItems.reduce((acc, item) => acc + (item.price * item.qty), 0);
    const dateStr = new Date().toLocaleString();

    generatePDFReceipt(orderItems, total, dateStr);

    try {
      await fetch("https://the-maya-cafe-1.onrender.com/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: orderItems, total: total })
      });
      alert(`🧾 Checkout Complete! Total: $${total}`);
    } catch (error) {
      alert("Error saving to database. Is your Python server running?");
    }

    setCart({}); 
  };

  const generatePDFReceipt = (orderItems, total, date) => {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: [80, 200] });
    let y = 10;
    
    doc.setFont("helvetica", "bold").setFontSize(14);
    doc.text("THE MAYA CAFE", 40, y, { align: "center" }); y += 6;
    doc.setFont("helvetica", "normal").setFontSize(10);
    doc.text("Date: " + date, 5, y); y += 10;
    
    doc.setFont("helvetica", "bold");
    doc.text("Item", 5, y); doc.text("Qty", 45, y); doc.text("Price", 60, y); y += 6;
    doc.setFont("helvetica", "normal");

    orderItems.forEach((item) => {
      doc.text(item.name, 5, y);
      doc.text(item.qty.toString(), 47, y);
      doc.text(`$${(item.price * item.qty).toFixed(2)}`, 60, y);
      y += 6;
    });

    y += 4;
    doc.setFont("helvetica", "bold").setFontSize(12);
    doc.text("TOTAL:", 5, y); doc.text(`$${total.toFixed(2)}`, 60, y);
    doc.save(`MayaCafe_Receipt_${Date.now()}.pdf`);
  };

  return (
    <div className="pos-container">
      <header className="header">
        <h1 className="cafe-title">The Maya Cafe</h1>
      </header>
      
      <div className="menu-grid">
        {menuItems.map(item => (
          <div key={item.id} className="card">
            <div className="pic-placeholder">{item.icon}</div>
            <h3 className="item-name">{item.name}</h3>
            <p className="item-price">${item.price.toFixed(2)}</p>
            <div className="controls">
              <button className="qty-btn" onClick={() => updateQuantity(item.id, -1)}>-</button>
              <span className="qty-display">{cart[item.id] || 0}</span>
              <button className="qty-btn" onClick={() => updateQuantity(item.id, 1)}>+</button>
            </div>
          </div>
        ))}
      </div>

      <button className="print-btn" onClick={handleCheckout}>
        🖨️ Checkout & Print
      </button>
    </div>
  );
}

// ==========================================
// PAGE 2: THE ADMIN DASHBOARD SCREEN
// =========================================// ==========================================
// PAGE 2: THE ADMIN DASHBOARD SCREEN
// ==========================================
function AdminDashboard() {
  const [salesData, setSalesData] = useState([]);

  useEffect(() => {
    // We use "no-store" to force the browser to get fresh data from the Python DB
    fetch("https://the-maya-cafe-1.onrender.com/history", { cache: "no-store" })
      .then((res) => {
        if (!res.ok) throw new Error("Database connection failed");
        return res.json();
      })
      .then((data) => setSalesData(data))
      .catch((err) => console.error("Admin Fetch Error:", err));
  }, []);

  return (
    <div className="admin-container">
      <h2>📊 Admin Sales Dashboard</h2>
      
      <div className="table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Date & Time</th>
              <th>Items Sold</th>
              <th>Total Amount</th>
            </tr>
          </thead>
          <tbody>
            {salesData.length === 0 ? (
              <tr>
                <td colSpan="3" style={{ textAlign: "center", padding: "40px" }}>
                  No transactions found. Go to the Cashier to make a sale!
                </td>
              </tr>
            ) : (
              salesData.map((sale, index) => (
                <tr key={index}>
                  <td>{sale.date}</td>
                  <td>
                    {sale.items.map(i => `${i.name} (x${i.qty})`).join(', ')}
                  </td>
                  <td style={{ fontWeight: "bold" }}>
                    ${sale.total.toFixed(2)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
// ==========================================
// SIDEBAR COMPONENT (The Left Boxes)
// ==========================================
function Sidebar() {
  const location = useLocation(); 
  
  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        ☕ The magic of chai..
      </div>
      <nav className="sidebar-nav">
        <Link 
          to="/" 
          className={`sidebar-box ${location.pathname === '/' ? 'active' : ''}`}
        >
          <span className="icon">🛒</span>
          <span className="text">Cashier</span>
        </Link>
        <Link 
          to="/admin" 
          className={`sidebar-box ${location.pathname === '/admin' ? 'active' : ''}`}
        >
          <span className="icon">📊</span>
          <span className="text">Admin</span>
        </Link>
      </nav>
    </div>
  );
}

// ==========================================
// MAIN APP ROUTER & LAYOUT
// ==========================================
function App() {
  return (
    <BrowserRouter>
      <div className="app-layout">
        <Sidebar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<POSScreen />} />
            <Route path="/admin" element={<AdminDashboard />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;