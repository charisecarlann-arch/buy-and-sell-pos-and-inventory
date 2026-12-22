import React, { useEffect, useMemo, useRef, useState } from "react";
import JsBarcode from "jsbarcode";

const initialProducts = [
  { id: 1, name: "Organic Whole Milk", sku: "DRK-001", category: "Beverages", unit: "piece", stock: 24, price: 4.25, cost: 2.80, emoji: "🥛" },
  { id: 2, name: "Fresh Sourdough", sku: "BKR-012", category: "Bakery", unit: "piece", stock: 12, price: 5.50, cost: 2.90, emoji: "🍞" },
  { id: 3, name: "Greek Yogurt", sku: "DRY-024", category: "Dairy", unit: "piece", stock: 18, price: 3.75, cost: 2.10, emoji: "🥣" },
  { id: 4, name: "Free Range Eggs", sku: "DRY-031", category: "Grocery", unit: "piece", stock: 8, price: 6.25, cost: 4.20, emoji: "🥚" },
  { id: 5, name: "Orange Juice", sku: "DRK-108", category: "Beverages", unit: "piece", stock: 32, price: 4.80, cost: 2.75, emoji: "🧃" },
  { id: 6, name: "Columbia Coffee", sku: "DRK-201", category: "Beverages", unit: "piece", stock: 15, price: 12.50, cost: 8.10, emoji: "☕" },
  { id: 7, name: "Chocolate Chip Cookies", sku: "SNK-044", category: "Snacks", unit: "piece", stock: 3, price: 3.50, cost: 1.75, emoji: "🍪" },
  { id: 8, name: "Avocado", sku: "FRT-118", category: "Grocery", unit: "piece", stock: 22, price: 2.25, cost: 1.10, emoji: "🥑" },
  { id: 9, name: "Sparkling Water", sku: "DRK-304", category: "Beverages", unit: "piece", stock: 0, price: 1.75, cost: 0.90, emoji: "🥤" },
  { id: 10, name: "Pasta Sauce", sku: "GRY-122", category: "Grocery", unit: "piece", stock: 19, price: 5.25, cost: 3.00, emoji: "🍅" },
  { id: 11, name: "Hand Soap", sku: "PCC-051", category: "Personal Care", unit: "piece", stock: 5, price: 4.50, cost: 2.25, emoji: "🧴" },
  { id: 12, name: "Potato Chips", sku: "SNK-209", category: "Snacks", unit: "piece", stock: 28, price: 3.25, cost: 1.60, emoji: "🥔" }
];
const initialCategories = [...new Set(initialProducts.map(product => product.category))];

const localDateKey = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const formatDateKey = value => {
  if (!value) return "Not scheduled";
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return value;
  return new Date(year, month - 1, day).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};
const getNetSales = sale => sale.netSubtotal ?? sale.subtotal ?? sale.amount;
const initialCustomers = [
  { id: 1, name: "Maria Santos", email: "maria@example.com", phone: "555-0101" },
  { id: 2, name: "John Reyes", email: "john@example.com", phone: "555-0102" },
  { id: 3, name: "Anna Cruz", email: "anna@example.com", phone: "555-0103" },
  { id: 4, name: "Daniel Kim", email: "daniel@example.com", phone: "555-0104" }
];
const initialSuppliers = [
  { id: 1, name: "Fresh Farms Inc.", contact: "Produce supplier", email: "orders@freshfarms.example" },
  { id: 2, name: "Metro Foods", contact: "Grocery supplier", email: "sales@metrofoods.example" },
  { id: 3, name: "Daily Drinks Co.", contact: "Beverage supplier", email: "orders@dailydrinks.example" }
];
const defaultSettings = { storeName: "Himaya's Construction Materials & Himaya's Agri Trading", currency: "USD", taxRate: 8, receiptFooter: "Thank you for shopping!" };
const getMemberStatus = user => user.applicationStatus || "approved";

const initialSales = [
  { id: "TXN-1048", customer: "Maria Santos", items: 4, amount: 42.75, cogs: 25.65, payment: "Card", status: "Completed", date: new Date().toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }), dateKey: localDateKey(new Date()) },
  { id: "TXN-1047", customer: "Walk-in", items: 2, amount: 18.50, cogs: 11.10, payment: "Cash", status: "Completed", date: new Date().toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }), dateKey: localDateKey(new Date()) },
  { id: "TXN-1046", customer: "John Reyes", items: 6, amount: 67.20, cogs: 40.32, payment: "Card", status: "Completed", date: new Date().toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }), dateKey: localDateKey(new Date()) }
];

function usePersistentState(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved === null ? initialValue : JSON.parse(saved);
    } catch (error) {
      console.error(`Could not load ${key} from local storage.`, error);
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Could not save ${key} to local storage.`, error);
    }
  }, [key, value]);

  return [value, setValue];
}

function BarcodeGraphic({ value, compact = false }) {
  const svgRef = useRef(null);

  useEffect(() => {
    if (!svgRef.current) return;
    JsBarcode(svgRef.current, value, {
      format: "CODE128",
      width: compact ? 1.4 : 2,
      height: compact ? 30 : 54,
      displayValue: true,
      fontSize: compact ? 10 : 13,
      margin: compact ? 4 : 8,
      background: "#fff",
      lineColor: "#172235"
    });
  }, [value, compact]);

  return <svg ref={svgRef} className={`barcode-graphic ${compact ? "compact" : ""}`} role="img" aria-label={`Barcode ${value}`} />;
}

function ProductThumbnail({ product }) {
  return <div className="product-thumb">{product.image ? <img src={product.image} alt="" /> : product.emoji}</div>;
}

function TrashIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m5 5v5m4-5v5" />
  </svg>;
}

async function processProductImage(file) {
  if (!file || !file.size) return "";
  if (!file.type.startsWith("image/")) throw new Error("Choose an image file.");
  if (file.size > 5 * 1024 * 1024) throw new Error("Choose an image smaller than 5 MB.");
  if (!window.createImageBitmap) throw new Error("This browser cannot process product images.");

  const bitmap = await window.createImageBitmap(file);
  try {
    const scale = Math.min(1, 560 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Could not prepare the product image.");
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.72);
  } finally {
    bitmap.close();
  }
}

async function hashPassword(password, salt) {
  const encoded = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await window.crypto.subtle.digest("SHA-256", encoded);
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}

const roundCurrency = amount => Math.round((amount + Number.EPSILON) * 100) / 100;
const getProductUnit = product => String(product?.unit || "piece").trim() || "piece";
function getBalanceTotals(account) {
  const credits = account.credits || [];
  const payments = account.payments || [];
  const borrowed = roundCurrency(credits.reduce((sum, credit) => sum + Number(credit.principal || 0), 0));
  const interest = roundCurrency(credits.reduce((sum, credit) => sum + Number(credit.interest || 0), 0));
  const credited = roundCurrency(credits.reduce((sum, credit) => sum + Number(credit.totalCredited ?? Number(credit.principal || 0) + Number(credit.interest || 0)), 0));
  const paid = roundCurrency(payments.reduce((sum, payment) => sum + Number(payment.amount || 0), 0));
  return { borrowed, interest, credited, paid, balance: Math.max(0, roundCurrency(credited - paid)) };
}

function SignatureCapture({ value, onChange, onError }) {
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    context.clearRect(0, 0, canvas.width, canvas.height);
    if (!value) return;
    const image = new Image();
    image.onload = () => {
      const scale = Math.min(canvas.width / image.width, canvas.height / image.height);
      const width = image.width * scale;
      const height = image.height * scale;
      context.drawImage(image, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
    };
    image.src = value;
  }, [value]);

  function pointFromEvent(event) {
    const canvas = canvasRef.current;
    const bounds = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - bounds.left) * canvas.width / bounds.width,
      y: (event.clientY - bounds.top) * canvas.height / bounds.height
    };
  }

  function startDrawing(event) {
    const context = canvasRef.current?.getContext("2d");
    if (!context) return;
    event.preventDefault();
    drawingRef.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    const point = pointFromEvent(event);
    context.beginPath();
    context.moveTo(point.x, point.y);
    context.lineWidth = 2.5;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.strokeStyle = "#1d2939";
  }

  function draw(event) {
    if (!drawingRef.current) return;
    const context = canvasRef.current?.getContext("2d");
    if (!context) return;
    const point = pointFromEvent(event);
    context.lineTo(point.x, point.y);
    context.stroke();
  }

  function finishDrawing() {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    const canvas = canvasRef.current;
    if (canvas) onChange(canvas.toDataURL("image/png"));
  }

  async function uploadPicture(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      onChange(await processProductImage(file));
    } catch (error) {
      console.error("Could not process the customer signature picture.", error);
      onError(error.message || "Could not process the customer signature picture.");
    }
    event.target.value = "";
  }

  function clearSignature() {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (canvas && context) context.clearRect(0, 0, canvas.width, canvas.height);
    onChange("");
  }

  return <div className="signature-capture">
    <canvas ref={canvasRef} width="500" height="150" aria-label="Draw customer signature" onPointerDown={startDrawing} onPointerMove={draw} onPointerUp={finishDrawing} onPointerCancel={finishDrawing} />
    <div className="signature-actions"><label className="secondary-button">Upload picture<input type="file" accept="image/*" onChange={uploadPicture} /></label><button type="button" className="text-button" onClick={clearSignature}>Clear signature</button></div>
  </div>;
}

function CreditEntryModal({ account, creditToEdit = null, onClose, onSave, formatMoney }) {
  const [name, setName] = useState(account?.name || "");
  const [address, setAddress] = useState(account?.address || "");
  const [phone, setPhone] = useState(account?.phone || "");
  const [date, setDate] = useState(() => creditToEdit?.date || localDateKey(new Date()));
  const [rate, setRate] = useState(() => String(creditToEdit?.interestRate ?? account?.credits?.[account.credits.length - 1]?.interestRate ?? 0));
  const [cashBorrowed, setCashBorrowed] = useState(() => creditToEdit?.cashBorrowed ? String(creditToEdit.cashBorrowed) : "");
  const [signature, setSignature] = useState(creditToEdit?.signature || account?.signature || "");
  const [items, setItems] = useState(() => creditToEdit?.items?.length
    ? creditToEdit.items.map(item => ({ ...item, id: Date.now() + Math.random(), unit: item.unit || "pieces", quantity: String(item.quantity), unitPrice: String(item.unitPrice) }))
    : [{ id: Date.now(), description: "", unit: "pieces", quantity: "1", unitPrice: "" }]);
  const [error, setError] = useState("");
  const cashAmount = Number(cashBorrowed || 0);
  const cashPrincipal = Number.isFinite(cashAmount) && cashAmount >= 0 ? roundCurrency(cashAmount) : 0;
  const itemPrincipal = items.reduce((sum, item) => sum + Number(item.quantity || 0) * Number(item.unitPrice || 0), 0);
  const principal = roundCurrency(itemPrincipal + cashPrincipal);
  const interestRate = Number(rate);
  const interest = roundCurrency(principal * (Number.isFinite(interestRate) && interestRate >= 0 ? interestRate : 0) / 100);
  const totalCredited = roundCurrency(principal + interest);

  function updateItem(index, field, value) {
    setItems(current => current.map((item, itemIndex) => itemIndex === index ? { ...item, [field]: value } : item));
  }

  function submit(event) {
    event.preventDefault();
    const normalizedItems = items.filter(item => item.description.trim() || item.unitPrice !== "").map(item => ({
      description: item.description.trim(),
      unit: item.unit,
      quantity: Number(item.quantity),
      unitPrice: Number(item.unitPrice)
    }));
    if (!name.trim() || !address.trim() || !phone.trim()) return setError("Enter the customer name, address, and phone number.");
    if (!date || date > localDateKey(new Date())) return setError("Choose a borrowing date that is not in the future.");
    if (!Number.isFinite(interestRate) || interestRate < 0) return setError("Enter a valid non-negative interest rate.");
    if (!Number.isFinite(cashAmount) || cashAmount < 0) return setError("Enter a valid non-negative cash borrowed amount.");
    if (normalizedItems.some(item => !item.description || !Number.isInteger(item.quantity) || item.quantity < 1 || !Number.isFinite(item.unitPrice) || item.unitPrice < 0)) {
      return setError("Enter a description, quantity, and valid unit price for every item.");
    }
    if (principal <= 0) return setError("The borrowed amount must be greater than zero.");
    onSave({
      accountId: account?.id,
      creditId: creditToEdit?.id,
      name: name.trim(),
      address: address.trim(),
      phone: phone.trim(),
      signature,
      credit: {
        id: creditToEdit?.id || Date.now(),
        date,
        items: normalizedItems,
        cashBorrowed: cashPrincipal,
        principal,
        interestRate,
        interest,
        totalCredited,
        signature
      }
    });
  }

  return <div className="modal-backdrop open" onMouseDown={event => event.target === event.currentTarget && onClose()}>
    <form className="modal credit-entry-modal" onSubmit={submit}>
      <div className="modal-header"><h2>{creditToEdit ? "Edit borrowing entry" : account ? "Add customer borrowing" : "Create customer balance account"}</h2><button className="icon-button" type="button" aria-label="Close credit account form" onClick={onClose}>×</button></div>
      <div className="credit-entry-body">
        <div className="form-grid credit-customer-fields">
          <label>Customer name<input value={name} onChange={event => setName(event.target.value)} required /></label>
          <label>Phone number<input type="tel" value={phone} onChange={event => setPhone(event.target.value)} required /></label>
          <label className="credit-address-field">Address<input value={address} onChange={event => setAddress(event.target.value)} required /></label>
          <label>Borrowing date<input type="date" max={localDateKey(new Date())} value={date} onChange={event => setDate(event.target.value)} required /></label>
        </div>
        <div className="credit-items-section">
          <div className="credit-section-heading"><div><strong>Borrowed items</strong><span>Item totals and cash borrowed make up the principal.</span></div><button type="button" className="secondary-button" onClick={() => setItems(current => [...current, { id: Date.now() + Math.random(), description: "", unit: "pieces", quantity: "1", unitPrice: "" }])}>＋ Add item</button></div>
          <label className="credit-cash-field">Cash borrowed<input aria-label="Cash borrowed" type="number" min="0" step="0.01" value={cashBorrowed} onChange={event => setCashBorrowed(event.target.value)} /></label>
          <div className="table-wrap"><table className="credit-item-table">
            <thead><tr><th>Item description</th><th>Unit</th><th>Qty</th><th>Unit price</th><th>Line total</th><th></th></tr></thead>
            <tbody>{items.map((item, index) => <tr key={item.id}>
              <td><input aria-label={`Item ${index + 1} description`} value={item.description} onChange={event => updateItem(index, "description", event.target.value)} /></td>
              <td><select aria-label={`Item ${index + 1} unit`} value={item.unit} onChange={event => updateItem(index, "unit", event.target.value)}><option>Sack</option><option>pieces</option><option>sachet</option><option>Litters</option><option>Gallon</option><option>Box</option></select></td>
              <td><input aria-label={`Item ${index + 1} quantity`} type="number" min="1" step="1" value={item.quantity} onChange={event => updateItem(index, "quantity", event.target.value)} /></td>
              <td><input aria-label={`Item ${index + 1} unit price`} type="number" min="0" step="0.01" value={item.unitPrice} onChange={event => updateItem(index, "unitPrice", event.target.value)} /></td>
              <td>{formatMoney(roundCurrency(Number(item.quantity || 0) * Number(item.unitPrice || 0)))}</td>
              <td>{items.length > 1 && <button type="button" className="remove-line" aria-label={`Remove item ${index + 1}`} onClick={() => setItems(current => current.filter((_, itemIndex) => itemIndex !== index))}>×</button>}</td>
            </tr>)}</tbody>
          </table></div>
        </div>
        <div className="credit-calculation">
          <label>One-time interest rate (%)<input type="number" min="0" step="0.01" value={rate} onChange={event => setRate(event.target.value)} required /></label>
          <p>Interest is calculated once: borrowed amount × rate ÷ 100.</p>
          <dl><div><dt>Borrowed amount</dt><dd>{formatMoney(principal)}</dd></div><div><dt>Interest</dt><dd>{formatMoney(interest)}</dd></div><div className="credited-total"><dt>Total credited amount</dt><dd>{formatMoney(totalCredited)}</dd></div></dl>
        </div>
        <label className="signature-label">Customer signature or picture<SignatureCapture value={signature} onChange={setSignature} onError={setError} /></label>
        {error && <p className="auth-error credit-form-error">{error}</p>}
      </div>
      <div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button type="submit" className="primary-button">{creditToEdit ? "Save changes" : account ? "Add borrowing" : "Create account"}</button></div>
    </form>
  </div>;
}

function BalancePaymentModal({ account, balance, payment = null, onClose, onSave, formatMoney }) {
  const [date, setDate] = useState(() => payment?.date || localDateKey(new Date()));
  const [amount, setAmount] = useState(() => payment ? String(payment.amount) : "");
  const [method, setMethod] = useState(payment?.method || "Cash");
  const [otherMethod, setOtherMethod] = useState(payment?.otherMethod || "");
  const [reference, setReference] = useState(payment?.reference || "");
  const [error, setError] = useState("");

  function submit(event) {
    event.preventDefault();
    const paymentAmount = Number(amount);
    if (!date || date > localDateKey(new Date())) return setError("Choose a payment date that is not in the future.");
    if (!Number.isFinite(paymentAmount) || paymentAmount <= 0) return setError("Enter a payment amount greater than zero.");
    if (paymentAmount > balance) return setError("Payment cannot exceed the outstanding balance.");
    if (method === "Others" && !otherMethod.trim()) return setError("Describe the other payment method.");
    onSave({ id: payment?.id || Date.now(), date, amount: roundCurrency(paymentAmount), method, otherMethod: otherMethod.trim(), reference: reference.trim() });
  }

  return <div className="modal-backdrop open" onMouseDown={event => event.target === event.currentTarget && onClose()}>
    <form className="modal balance-payment-modal" onSubmit={submit}>
      <div className="modal-header"><h2>{payment ? "Edit customer payment" : "Record customer payment"}</h2><button className="icon-button" type="button" aria-label="Close payment form" onClick={onClose}>×</button></div>
      <div className="payment-form-body"><p><strong>{account.name}</strong><span>Outstanding balance: {formatMoney(balance)}</span></p>
        <div className="form-grid"><label>Payment date<input type="date" max={localDateKey(new Date())} value={date} onChange={event => setDate(event.target.value)} required /></label><label>Amount<input type="number" min="0.01" max={balance} step="0.01" value={amount} onChange={event => setAmount(event.target.value)} required /></label><label>Payment method<select value={method} onChange={event => setMethod(event.target.value)}><option>Cash</option><option>Bank</option><option>Others</option></select></label>{method === "Others" && <label>Other method<input value={otherMethod} onChange={event => setOtherMethod(event.target.value)} required /></label>}<label className="payment-reference-field">Reference / note<input value={reference} onChange={event => setReference(event.target.value)} /></label></div>
        {error && <p className="auth-error credit-form-error">{error}</p>}
      </div>
      <div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button type="submit" className="primary-button">{payment ? "Save changes" : "Save payment"}</button></div>
    </form>
  </div>;
}

function BalanceAccountEditModal({ account, onClose, onSave }) {
  const [name, setName] = useState(account.name);
  const [address, setAddress] = useState(account.address || "");
  const [phone, setPhone] = useState(account.phone || "");

  function submit(event) {
    event.preventDefault();
    onSave({ id: account.id, name: name.trim(), address: address.trim(), phone: phone.trim() });
  }

  return <div className="modal-backdrop open" onMouseDown={event => event.target === event.currentTarget && onClose()}>
    <form className="modal balance-payment-modal" onSubmit={submit}>
      <div className="modal-header"><h2>Edit customer balance account</h2><button className="icon-button" type="button" aria-label="Close account editor" onClick={onClose}>×</button></div>
      <div className="form-grid balance-account-edit-form">
        <label>Customer name<input value={name} onChange={event => setName(event.target.value)} required /></label>
        <label>Phone number<input type="tel" value={phone} onChange={event => setPhone(event.target.value)} required /></label>
        <label className="credit-address-field">Address<input value={address} onChange={event => setAddress(event.target.value)} required /></label>
      </div>
      <div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button type="submit" className="primary-button">Save changes</button></div>
    </form>
  </div>;
}

function FinancialReport({ sales, onExport, currency }) {
  const [range, setRange] = useState(7);
  const end = new Date();
  end.setHours(0, 0, 0, 0);
  const start = new Date(end);
  start.setDate(start.getDate() - range + 1);
  const startKey = localDateKey(start);
  const endKey = localDateKey(end);
  const includedSales = sales.filter(s => s.status === "Completed" && s.dateKey >= startKey && s.dateKey <= endKey);
  const revenue = includedSales.reduce((sum, sale) => sum + getNetSales(sale), 0);
  const cogs = includedSales.reduce((sum, sale) => sum + (sale.cogs ?? 0), 0);
  const grossProfit = revenue - cogs;
  const margin = revenue ? (grossProfit / revenue) * 100 : 0;
  const formatMoney = value => new Intl.NumberFormat("en-US", { style: "currency", currency }).format(value);
  const paymentTotals = includedSales.reduce((totals, sale) => {
    totals[sale.payment] = (totals[sale.payment] || 0) + getNetSales(sale);
    return totals;
  }, {});
  const paymentEntries = Object.entries(paymentTotals).sort((a, b) => b[1] - a[1]);
  const maxPayment = Math.max(...paymentEntries.map(([, amount]) => amount), 1);
  const chartDays = Array.from({ length: range }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    const key = localDateKey(date);
    const daySales = includedSales.filter(sale => sale.dateKey === key);
    return {
      label: range === 7 ? date.toLocaleDateString("en-US", { weekday: "short" }) : date.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      revenue: daySales.reduce((sum, sale) => sum + getNetSales(sale), 0),
      profit: daySales.reduce((sum, sale) => sum + getNetSales(sale) - (sale.cogs ?? 0), 0)
    };
  });
  const maxRevenue = Math.max(...chartDays.map(day => day.revenue), 1);

  return (
    <section className="view active finance-view">
      <div className="finance-toolbar">
        <div><h2>Financial performance</h2><p>Revenue and gross profit from completed sales</p></div>
        <div className="finance-actions">
          <label className="range-select">Reporting period
            <select value={range} onChange={event => setRange(Number(event.target.value))}>
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="90">Last 90 days</option>
            </select>
          </label>
          <button className="secondary-button" onClick={() => onExport(includedSales, range)}>Export report</button>
        </div>
      </div>

      <div className="metrics-grid finance-metrics">
        <article className="metric-card"><div className="metric-heading"><span>Net Sales</span><span className="metric-icon green">↗</span></div><strong>{formatMoney(revenue)}</strong><small>Before sales tax</small></article>
        <article className="metric-card"><div className="metric-heading"><span>Cost of Goods Sold</span><span className="metric-icon orange">−</span></div><strong>{formatMoney(cogs)}</strong><small>Product costs for sold items</small></article>
        <article className="metric-card"><div className="metric-heading"><span>Gross Profit</span><span className="metric-icon blue">◆</span></div><strong>{formatMoney(grossProfit)}</strong><small>Net sales less product costs</small></article>
        <article className="metric-card"><div className="metric-heading"><span>Gross Margin</span><span className="metric-icon purple">%</span></div><strong>{margin.toFixed(1)}%</strong><small>Gross profit as a share of sales</small></article>
      </div>

      <div className="finance-grid">
        <article className="panel finance-chart-panel">
          <div className="panel-header"><div><h2>Revenue &amp; profit</h2><p>{start.toLocaleDateString("en-US", { month: "short", day: "numeric" })} – {end.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</p></div><div className="chart-legend"><span><i className="legend-revenue" />Revenue</span><span><i className="legend-profit" />Gross profit</span></div></div>
          <div className="finance-chart">
            {chartDays.map((day, index) => <div className="finance-bar-column" key={`${day.label}-${index}`} title={`${day.label}: revenue ${formatMoney(day.revenue)}, profit ${formatMoney(day.profit)}`}>
              <div className="finance-bars"><div className="finance-bar revenue-bar" style={{ height: `${Math.max((day.revenue / maxRevenue) * 100, day.revenue ? 5 : 0)}%` }} /><div className="finance-bar profit-bar" style={{ height: `${Math.max((day.profit / maxRevenue) * 100, day.profit ? 5 : 0)}%` }} /></div>
              {(range === 7 || index % (range === 30 ? 5 : 15) === 0 || index === range - 1) && <span>{day.label}</span>}
            </div>)}
          </div>
        </article>
        <article className="panel payment-panel">
          <div className="panel-header"><div><h2>Payment breakdown</h2><p>Sales by payment method</p></div></div>
          {paymentEntries.length ? <div className="payment-list">{paymentEntries.map(([method, amount]) => <div className="payment-row" key={method}><div className="payment-label"><strong>{method}</strong><span>{formatMoney(amount)}</span></div><div className="payment-track"><div style={{ width: `${(amount / maxPayment) * 100}%` }} /></div></div>)}</div> : <div className="report-empty">No completed sales in this period.</div>}
          <div className="payment-total"><span>Transactions</span><strong>{includedSales.length}</strong></div>
        </article>
      </div>

      <article className="panel transactions-panel finance-transactions">
        <div className="panel-header"><div><h2>Transaction profitability</h2><p>Sales and product cost by transaction</p></div></div>
        <div className="table-wrap"><table><thead><tr><th>Transaction</th><th>Customer</th><th>Net sales</th><th>Product cost</th><th>Gross profit</th><th>Margin</th><th>Date</th></tr></thead><tbody>
          {includedSales.length ? includedSales.map(sale => {
            const saleRevenue = getNetSales(sale);
            const saleCost = sale.cogs ?? 0;
            return <tr key={sale.id}><td><strong>{sale.id}</strong></td><td>{sale.customer}</td><td>{formatMoney(saleRevenue)}</td><td>{formatMoney(saleCost)}</td><td><strong>{formatMoney(saleRevenue - saleCost)}</strong></td><td><span className="status">{saleRevenue ? `${(((saleRevenue - saleCost) / saleRevenue) * 100).toFixed(1)}%` : "0.0%"}</span></td><td>{sale.date}</td></tr>;
          }) : <tr><td colSpan="7" className="report-empty">No completed sales in this period.</td></tr>}
        </tbody></table></div>
      </article>
      <p className="report-disclaimer">Demo transactions use estimated product costs. New POS sales use the actual cost recorded for each item. Operating expenses are not included in gross profit.</p>
    </section>
  );
}

function PurchasingPortal({ products, suppliers, orders, onCreateOrder, onReceiveOrder, formatMoney, searchTerm }) {
  const [filter, setFilter] = useState("all");
  const [creating, setCreating] = useState(false);
  const [supplier, setSupplier] = useState(suppliers[0]?.name ?? "");
  const [expectedDate, setExpectedDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return localDateKey(tomorrow);
  });
  const [lines, setLines] = useState(() => products.length ? [{ productId: products[0].id, quantity: 1, unitCost: products[0].cost }] : []);
  const receivedOrders = orders.filter(order => order.status === "Received");
  const openOrders = orders.filter(order => order.status === "Ordered");
  const receivedSpend = receivedOrders.reduce((sum, order) => sum + order.total, 0);
  const openValue = openOrders.reduce((sum, order) => sum + order.total, 0);
  const visibleOrders = orders.filter(order =>
    (filter === "all" || order.status.toLowerCase() === filter) &&
    (!searchTerm || `${order.id} ${order.supplier} ${order.expectedDate || ""} ${order.items.map(item => item.name).join(" ")}`.toLowerCase().includes(searchTerm))
  );

  function updateLine(index, field, value) {
    setLines(current => current.map((line, lineIndex) => {
      if (lineIndex !== index) return line;
      if (field === "productId") {
        const product = products.find(item => item.id === Number(value));
        return { ...line, productId: Number(value), unitCost: product?.cost ?? 0 };
      }
      return { ...line, [field]: value };
    }));
  }

  function submitOrder(event) {
    event.preventDefault();
    const items = lines.map(line => {
      const product = products.find(item => item.id === Number(line.productId));
      return product ? { productId: product.id, name: product.name, sku: product.sku, emoji: product.emoji, quantity: Number(line.quantity), unitCost: Number(line.unitCost) } : null;
    }).filter(Boolean);
    if (!items.length || items.some(item => item.quantity < 1 || item.unitCost < 0)) return;
    if (!expectedDate || expectedDate < localDateKey(new Date())) return;
    onCreateOrder({ supplier, items, expectedDate });
    setLines(products.length ? [{ productId: products[0].id, quantity: 1, unitCost: products[0].cost }] : []);
    setCreating(false);
  }

  return (
    <section className="view active purchasing-view">
      <div className="purchase-toolbar">
        <div><h2>Supplier purchasing</h2><p>Create purchase orders and receive stock into inventory.</p></div>
        <button className="primary-button" disabled={!products.length} onClick={() => setCreating(true)}>＋ New Purchase Order</button>
      </div>
      <div className="metrics-grid purchase-metrics">
        <article className="metric-card"><div className="metric-heading"><span>Open Orders</span><span className="metric-icon orange">◷</span></div><strong>{openOrders.length}</strong><small>{formatMoney(openValue)} awaiting receipt</small></article>
        <article className="metric-card"><div className="metric-heading"><span>Received Orders</span><span className="metric-icon green">✓</span></div><strong>{receivedOrders.length}</strong><small>{formatMoney(receivedSpend)} received value</small></article>
        <article className="metric-card"><div className="metric-heading"><span>Suppliers</span><span className="metric-icon blue">▰</span></div><strong>{suppliers.length}</strong><small>Active supplier accounts</small></article>
        <article className="metric-card"><div className="metric-heading"><span>Catalog Items</span><span className="metric-icon purple">▱</span></div><strong>{products.length}</strong><small>Available to order</small></article>
      </div>
      <article className="panel purchase-orders-panel">
        <div className="panel-header"><div><h2>Purchase orders</h2><p>Track supplier orders and incoming stock</p></div><div className="segmented purchase-filters">{[["all","All"],["ordered","Open"],["received","Received"]].map(([key,label]) => <button key={key} className={filter === key ? "active" : ""} onClick={() => setFilter(key)}>{label}</button>)}</div></div>
        <div className="table-wrap"><table><thead><tr><th>Order</th><th>Supplier</th><th>Items</th><th>Order total</th><th>Created</th><th>Expected delivery</th><th>Status</th><th>Action</th></tr></thead><tbody>
          {visibleOrders.length ? visibleOrders.map(order => <tr key={order.id}>
            <td><strong>{order.id}</strong></td>
            <td>{order.supplier}</td>
            <td><div className="purchase-item-summary">{order.items.map(item => <span key={`${order.id}-${item.productId}`}>{item.name} × {item.quantity}</span>)}</div></td>
            <td><strong>{formatMoney(order.total)}</strong></td>
            <td>{order.date}</td>
            <td>{formatDateKey(order.expectedDate)}</td>
            <td><span className={`status ${order.status === "Ordered" ? order.expectedDate && order.expectedDate < localDateKey(new Date()) ? "out" : "low" : ""}`}>{order.status === "Ordered" && order.expectedDate && order.expectedDate < localDateKey(new Date()) ? "Overdue" : order.status}</span></td>
            <td>{order.status === "Ordered" ? <button className="receive-button" onClick={() => onReceiveOrder(order.id)}>Receive stock</button> : <span className="received-label">✓ Received</span>}</td>
          </tr>) : <tr><td colSpan="8" className="report-empty">{filter === "all" ? "No purchase orders yet. Create one to start restocking." : `No ${filter} purchase orders.`}</td></tr>}
        </tbody></table></div>
      </article>

      {creating && <div className="modal-backdrop open" onMouseDown={event => event.target === event.currentTarget && setCreating(false)}>
        <div className="modal purchase-modal"><div className="modal-header"><h2>New Purchase Order</h2><button className="icon-button" onClick={() => setCreating(false)}>×</button></div>
          <form onSubmit={submitOrder}>
            <div className="purchase-form-body">
              <label>Supplier<select value={supplier} onChange={event => setSupplier(event.target.value)} required>{suppliers.map(item => <option key={item.id} value={item.name}>{item.name}</option>)}</select></label>
              <label>Expected delivery date<input type="date" min={localDateKey(new Date())} value={expectedDate} onChange={event => setExpectedDate(event.target.value)} required /></label>
              <div className="purchase-lines-heading"><strong>Order items</strong><button type="button" className="text-button" onClick={() => products.length && setLines(current => [...current, { productId: products[0].id, quantity: 1, unitCost: products[0].cost }])}>＋ Add item</button></div>
              {lines.map((line, index) => <div className="purchase-form-line" key={index}>
                <label>Product<select value={line.productId} onChange={event => updateLine(index, "productId", event.target.value)}>{products.map(product => <option key={product.id} value={product.id}>{product.name} ({product.sku})</option>)}</select></label>
                <label>Quantity<input type="number" min="1" step="1" required value={line.quantity} onChange={event => updateLine(index, "quantity", event.target.value)} /></label>
                <label>Unit cost<input type="number" min="0" step="0.01" required value={line.unitCost} onChange={event => updateLine(index, "unitCost", event.target.value)} /></label>
                {lines.length > 1 && <button type="button" className="remove-line" aria-label="Remove item" onClick={() => setLines(current => current.filter((_, lineIndex) => lineIndex !== index))}>×</button>}
              </div>)}
              <div className="purchase-order-total"><span>Estimated order total</span><strong>{formatMoney(lines.reduce((sum, line) => sum + Number(line.quantity || 0) * Number(line.unitCost || 0), 0))}</strong></div>
            </div>
            <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setCreating(false)}>Cancel</button><button type="submit" className="primary-button" disabled={!lines.length}>Create order</button></div>
          </form>
        </div>
      </div>}
    </section>
  );
}

function AuthScreen({ onLogin, users, setUsers }) {
  const [mode, setMode] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [applicationSubmitted, setApplicationSubmitted] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (mode === "forgot") {
      const username = String(data.get("username")).trim().toLowerCase();
      const password = String(data.get("password"));
      if (password.length < 8) {
        setError("Use a password with at least 8 characters.");
        return;
      }
      if (password !== data.get("confirm")) {
        setError("Passwords do not match.");
        return;
      }
      try {
        const index = users.findIndex(user => user.username === username);
        if (index < 0 && username !== "admin" && username !== "member") {
          setError("No local account was found with that username or email.");
          return;
        }
        if (!window.crypto?.subtle || !window.crypto?.getRandomValues) throw new Error("Secure browser password storage is unavailable.");
        const salt = Array.from(window.crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, "0")).join("");
        const role = index < 0 ? (username === "admin" ? "admin" : "member") : (users[index].role === "admin" ? "admin" : "member");
        const user = { ...(index < 0 ? {} : users[index]), username, name: index < 0 ? username === "admin" ? "Alex Chen" : "Member User" : users[index].name, role, salt, hash: await hashPassword(password, salt) };
        if (index < 0) setUsers(current => [...current, user]);
        else setUsers(current => current.map(existing => existing.username === username ? user : existing));
        setError("");
        setSent(true);
      } catch (resetError) {
        console.error("Could not reset the local account password.", resetError);
        setError(resetError.message || "Password reset failed. Please try again.");
      }
      return;
    }
    if (String(data.get("password")).length < 8) {
      setError("Use a password with at least 8 characters.");
      return;
    }
    if (mode === "signup" && data.get("password") !== data.get("confirm")) {
      setError("Passwords do not match.");
      return;
    }
    const username = String(data.get("username")).trim().toLowerCase();
    const password = String(data.get("password"));
    const remember = data.get("remember") === "on";
    try {
      if (mode === "signup") {
        if (username === "admin" || users.some(user => user.username === username)) {
          setError("An account with this email already exists.");
          return;
        }
        if (!window.crypto?.subtle || !window.crypto?.getRandomValues) throw new Error("Secure browser password storage is unavailable.");
        const salt = Array.from(window.crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, "0")).join("");
        const user = { username, name: String(data.get("name")).trim(), role: "member", applicationStatus: "pending", createdAt: new Date().toISOString(), salt, hash: await hashPassword(password, salt) };
        setUsers(current => [...current, user]);
        setApplicationSubmitted(true);
        return;
      }

      const registeredUser = users.find(user => user.username === username);
      const isDemoAdmin = !registeredUser && username === "admin" && password === "admin123";
      const isDemoMember = !registeredUser && username === "member" && password === "member123";
      const isRegisteredLogin = registeredUser && await hashPassword(password, registeredUser.salt) === registeredUser.hash;
      if (!isDemoAdmin && !isDemoMember && !isRegisteredLogin) {
        setError("Incorrect username or password.");
        return;
      }
      if (registeredUser && registeredUser.role !== "admin" && registeredUser.applicationStatus && registeredUser.applicationStatus !== "approved") {
        const statusMessage = {
          pending: "Your application is awaiting administrator approval.",
          declined: "Your application was declined. Contact the administrator for assistance.",
          suspended: "Your account is suspended. Contact the administrator for assistance."
        };
        setError(statusMessage[registeredUser.applicationStatus] || "This account is not approved to sign in.");
        return;
      }
      const role = username === "admin" || isDemoAdmin || registeredUser?.role === "admin" ? "admin" : "member";
      const name = isDemoAdmin ? "Alex Chen" : isDemoMember ? "Member User" : registeredUser.name;
      if (registeredUser && registeredUser.role !== role) {
        setUsers(current => current.map(user => user.username === username ? { ...user, role } : user));
      }
      onLogin(remember, name, role, username);
    } catch (submitError) {
      console.error("Could not complete local authentication.", submitError);
      setError(submitError.message || "Authentication failed. Please try again.");
    }
  }

  const title = mode === "signup" ? "Apply for a member account" : mode === "forgot" ? "Reset your password" : "Welcome back";
  return (
    <main className="auth-page">
      <section className="auth-showcase">
        <div className="auth-brand"><div className="brand-mark">H</div><div><strong>Himaya's Construction Materials</strong><span>Himaya's Agri Trading · POS</span></div></div>
        <div className="auth-copy"><span className="auth-kicker">SMART RETAIL MANAGEMENT</span><h2>Run your store.<br />Own every sale.</h2><p>Inventory, customers, and transactions in one beautifully simple workspace.</p></div>
        <div className="auth-stats"><div><strong>12.5%</strong><span>Sales growth</span></div><div><strong>856</strong><span>Customers</span></div><div><strong>24/7</strong><span>Store access</span></div></div>
      </section>
      <section className="auth-panel">
        <form className="auth-card" onSubmit={submit}>
          <div className="auth-mobile-brand"><div className="brand-mark">H</div><strong>Himaya's POS</strong></div>
          <h1>{title}</h1>
          <p className="auth-subtitle">{mode === "forgot" ? "Reset the password for a local browser account." : mode === "signup" ? "Submit your application. An administrator must approve it before you can sign in." : "Sign in to continue to your workspace."}</p>
          {mode === "login" && <p className="demo-login-hint">Admin: <strong>admin</strong> / <strong>admin123</strong><br />Member: <strong>member</strong> / <strong>member123</strong></p>}
          {(sent || applicationSubmitted) ? (
            <div className="success-state"><div>✓</div><strong>{applicationSubmitted ? "Application submitted" : "Password updated"}</strong><p>{applicationSubmitted ? "Your application is pending administrator review. You can sign in after it is approved." : "Your local account password was changed successfully."}</p><button type="button" className="auth-submit" onClick={() => { setMode("login"); setSent(false); setApplicationSubmitted(false); }}>Back to sign in</button></div>
          ) : (
            <>
              {mode === "signup" && <label>Full name<div className="auth-input"><span>♙</span><input name="name" placeholder="Alex Chen" required /></div></label>}
              <label>{mode === "signup" ? "Email address" : mode === "forgot" ? "Username or account email" : "Username or email"}<div className="auth-input"><span>@</span><input name="username" type={mode === "signup" ? "email" : "text"} placeholder={mode === "signup" ? "alex@store.com" : mode === "forgot" ? "Enter account username or email" : "Enter username"} required /></div></label>
              <label>{mode === "forgot" ? "New password" : "Password"}<div className="auth-input"><span>●</span><input name="password" type={showPassword ? "text" : "password"} placeholder={mode === "forgot" ? "Choose a new password" : "Enter password"} minLength="8" required /><button type="button" onClick={() => setShowPassword(!showPassword)}>{showPassword ? "Hide" : "Show"}</button></div></label>
              {(mode === "signup" || mode === "forgot") && <label>Confirm password<div className="auth-input"><span>●</span><input name="confirm" type="password" placeholder="Confirm password" minLength="8" required /></div></label>}
              {mode === "login" && <div className="auth-options"><label><input type="checkbox" name="remember" /> Remember me</label><button type="button" onClick={() => { setMode("forgot"); setSent(false); }}>Forgot password?</button></div>}
              {error && <p className="auth-error">{error}</p>}
              <button className="auth-submit" type="submit">{mode === "forgot" ? "Reset password" : mode === "signup" ? "Submit application" : "Sign in"} <span>→</span></button>
              {mode !== "forgot" && <p className="auth-switch">{mode === "login" ? "New to Himaya's?" : "Already have an account?"} <button type="button" onClick={() => { setMode(mode === "login" ? "signup" : "login"); setError(""); setSent(false); setApplicationSubmitted(false); }}>{mode === "login" ? "Apply for an account" : "Sign in"}</button></p>}
              {mode === "forgot" && <p className="auth-switch"><button type="button" onClick={() => setMode("login")}>← Back to sign in</button></p>}
            </>
          )}
        </form>
      </section>
    </main>
  );
}

function App() {
  const [authenticated, setAuthenticated] = useState(() => localStorage.getItem("stockhubAuth") === "true" || sessionStorage.getItem("stockhubAuth") === "true");
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const profile = JSON.parse(localStorage.getItem("stockhubProfile") || sessionStorage.getItem("stockhubProfile") || "null");
      return profile ? { ...profile, role: profile.role === "admin" ? "admin" : "member" } : { name: "Alex Chen", role: "member" };
    } catch (error) {
      console.error("Could not load the saved user profile.", error);
      return { name: "Alex Chen", role: "member" };
    }
  });
  const [view, setView] = useState("dashboard");
  const [users, setUsers] = usePersistentState("stockhubUsers", []);
  const [products, setProducts] = usePersistentState("stockhubProducts", initialProducts);
  const [sales, setSales] = usePersistentState("stockhubSales", initialSales);
  const [purchaseOrders, setPurchaseOrders] = usePersistentState("stockhubPurchaseOrders", []);
  const [deliverySale, setDeliverySale] = useState(null);
  const [customers, setCustomers] = usePersistentState("stockhubCustomers", initialCustomers);
  const [creditAccounts, setCreditAccounts] = usePersistentState("stockhubCreditAccounts", []);
  const [suppliers, setSuppliers] = usePersistentState("stockhubSuppliers", initialSuppliers);
  const [savedCategories, setSavedCategories] = usePersistentState("stockhubCategories", initialCategories);
  const [settings, setSettings] = usePersistentState("stockhubSettings", defaultSettings);
  const [darkMode, setDarkMode] = usePersistentState("stockhubDarkMode", false);
  const [cart, setCart] = useState([]);
  const [discountAmount, setDiscountAmount] = useState("0");
  const [receipt, setReceipt] = usePersistentState("stockhubLastReceipt", null);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [inventoryFilter, setInventoryFilter] = useState("all");
  const [selectedProductIds, setSelectedProductIds] = useState([]);
  const [modal, setModal] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [barcodeProduct, setBarcodeProduct] = useState(null);
  const [imageProduct, setImageProduct] = useState(null);
  const [imageDraft, setImageDraft] = useState("");
  const [stockProduct, setStockProduct] = useState(null);
  const [stockEditMode, setStockEditMode] = useState("add");
  const [stockQuantity, setStockQuantity] = useState("");
  const [directoryModal, setDirectoryModal] = useState("");
  const [creditEntryOpen, setCreditEntryOpen] = useState(false);
  const [creditEntryAccountId, setCreditEntryAccountId] = useState(null);
  const [creditEntryToEdit, setCreditEntryToEdit] = useState(null);
  const [balanceAccountEditId, setBalanceAccountEditId] = useState(null);
  const [paymentToEdit, setPaymentToEdit] = useState(null);
  const [selectedCreditAccountId, setSelectedCreditAccountId] = useState(null);
  const [printRequestedAccountId, setPrintRequestedAccountId] = useState(null);
  const [selectedCreditAccountIds, setSelectedCreditAccountIds] = useState([]);
  const [selectedCreditEntryIds, setSelectedCreditEntryIds] = useState([]);
  const [paymentAccountId, setPaymentAccountId] = useState(null);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scannerValue, setScannerValue] = useState("");
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [dashboardRange, setDashboardRange] = useState(7);
  const [cartCustomer, setCartCustomer] = useState("Walk-in Customer");
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [settingsDraft, setSettingsDraft] = useState(settings);
  const [sidebar, setSidebar] = useState(false);
  const [toast, setToast] = useState("");
  const isAdmin = currentUser.role === "admin";

  useEffect(() => {
    if (settings.storeName === "StockHub Convenience") {
      const storeName = defaultSettings.storeName;
      setSettings(current => current.storeName === "StockHub Convenience" ? { ...current, storeName } : current);
      setSettingsDraft(current => current.storeName === "StockHub Convenience" ? { ...current, storeName } : current);
    }
  }, [settings.storeName, setSettings, setSettingsDraft]);

  useEffect(() => {
    if (products.some(product => !product.barcode)) {
      setProducts(current => current.map(product => ({ ...product, barcode: product.barcode || String(product.sku || product.id) })));
    }
  }, [products, setProducts]);

  useEffect(() => {
    if (authenticated && !isAdmin && view !== "pos" && view !== "inventory") setView("pos");
  }, [authenticated, isAdmin, view]);

  useEffect(() => {
    setSelectedCreditEntryIds([]);
  }, [selectedCreditAccountId]);

  useEffect(() => {
    if (printRequestedAccountId === null || selectedCreditAccountId !== printRequestedAccountId) return;
    const timeoutId = window.setTimeout(() => {
      window.print();
      setPrintRequestedAccountId(null);
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [printRequestedAccountId, selectedCreditAccountId]);

  function printCreditAccount(accountId) {
    setPrintRequestedAccountId(accountId);
    setSelectedCreditAccountId(accountId);
  }

  function notify(message) { setToast(message); window.setTimeout(() => setToast(""), 2200); }
  const formatMoney = value => new Intl.NumberFormat("en-US", { style: "currency", currency: settings.currency }).format(value);
  function updateMemberStatus(username, applicationStatus) {
    setUsers(current => current.map(user => user.username === username ? { ...user, applicationStatus } : user));
    const messages = { approved: "Member application accepted.", declined: "Member application declined.", suspended: "Member account suspended.", pending: "Application returned to pending review." };
    notify(messages[applicationStatus]);
  }
  function deleteMemberAccount(user) {
    if (!window.confirm(`Delete the member account for ${user.name} (${user.username})? This cannot be undone.`)) return;
    setUsers(current => current.filter(member => member.username !== user.username));
    notify("Member account deleted.");
  }
  function saveSaleDelivery(event) {
    event.preventDefault();
    if (!deliverySale) return;
    const data = new FormData(event.currentTarget);
    const expectedDate = String(data.get("expectedDate") || "");
    if (!expectedDate || expectedDate < localDateKey(new Date())) {
      notify("Choose a delivery date today or later.");
      return;
    }
    const delivery = {
      status: "Scheduled",
      expectedDate,
      recipient: String(data.get("recipient")).trim(),
      phone: String(data.get("phone")).trim(),
      address: String(data.get("address")).trim()
    };
    setSales(current => current.map(sale => sale.id === deliverySale.id ? { ...sale, delivery } : sale));
    setDeliverySale(null);
    notify(`Delivery scheduled for ${formatDateKey(expectedDate)}.`);
  }
  function markSaleDelivered(saleId) {
    const sale = sales.find(item => item.id === saleId);
    if (!sale || sale.delivery?.status !== "Scheduled") return;
    setSales(current => current.map(item => item.id === saleId
      ? { ...item, delivery: { ...item.delivery, status: "Delivered", deliveredDate: localDateKey(new Date()) } }
      : item));
    notify("Customer delivery marked as delivered.");
  }
  function login(remember = false, name = "Alex Chen", role = "admin", username = "admin") {
    const userRole = role === "admin" ? "admin" : "member";
    const profile = JSON.stringify({ name, role: userRole, username });
    if (remember) {
      localStorage.setItem("stockhubAuth", "true");
      localStorage.setItem("stockhubProfile", profile);
      sessionStorage.removeItem("stockhubAuth");
      sessionStorage.removeItem("stockhubProfile");
    } else {
      localStorage.removeItem("stockhubAuth");
      localStorage.removeItem("stockhubProfile");
      sessionStorage.setItem("stockhubAuth", "true");
      sessionStorage.setItem("stockhubProfile", profile);
    }
    setCurrentUser({ name, role: userRole, username });
    setView(userRole === "admin" ? "dashboard" : "pos");
    setAuthenticated(true);
  }
  function navigate(next) {
    const destination = isAdmin || next === "pos" || next === "inventory" ? next : "pos";
    setView(destination);
    setSidebar(false);
  }

  const visibleProducts = useMemo(() => products.filter(p =>
    (category === "All" || p.category === category) &&
    (!search || `${p.name} ${p.sku} ${p.barcode || p.sku}`.toLowerCase().includes(search.toLowerCase()))
  ), [products, category, search]);

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const requestedDiscount = Number(discountAmount);
  const discount = Math.min(subtotal, Math.max(0, Number.isFinite(requestedDiscount) ? requestedDiscount : 0));
  const netSubtotal = subtotal - discount;
  const tax = netSubtotal * (Number(settings.taxRate) || 0) / 100;
  const total = netSubtotal + tax;
  const lowStock = products.filter(p => p.stock <= 8);
  const inventoryProducts = products.filter(p =>
    (inventoryFilter === "all" || (inventoryFilter === "low" && p.stock > 0 && p.stock <= 8) || (inventoryFilter === "out" && p.stock === 0)) &&
    (!search || `${p.name} ${p.sku} ${p.barcode || p.sku} ${p.category}`.toLowerCase().includes(search.toLowerCase()))
  );
  const allVisibleProductsSelected = inventoryProducts.length > 0 && inventoryProducts.every(product => selectedProductIds.includes(product.id));
  const todayKey = localDateKey(new Date());
  const todayTransactions = sales.filter(sale => sale.status === "Completed" && sale.dateKey === todayKey);
  const todayRevenue = todayTransactions.reduce((sum, sale) => sum + getNetSales(sale), 0);
  const dashboardEnd = new Date();
  dashboardEnd.setHours(0, 0, 0, 0);
  const dashboardStart = new Date(dashboardEnd);
  dashboardStart.setDate(dashboardStart.getDate() - dashboardRange + 1);
  const dashboardDays = Array.from({ length: dashboardRange }, (_, index) => {
    const date = new Date(dashboardStart);
    date.setDate(dashboardStart.getDate() + index);
    const dateKey = localDateKey(date);
    const value = sales.filter(sale => sale.status === "Completed" && sale.dateKey === dateKey)
      .reduce((sum, sale) => sum + getNetSales(sale), 0);
    return { label: dashboardRange === 7 ? date.toLocaleDateString("en-US", { weekday: "short" }) : date.toLocaleDateString("en-US", { month: "numeric", day: "numeric" }), value };
  });
  const dashboardTotal = dashboardDays.reduce((sum, day) => sum + day.value, 0);
  const dashboardMax = Math.max(...dashboardDays.map(day => day.value), 1);
  const searchTerm = search.trim().toLowerCase();
  const filteredSales = sales.filter(sale => !searchTerm || `${sale.id} ${sale.customer} ${sale.payment} ${sale.delivery?.recipient || ""} ${sale.delivery?.address || ""}`.toLowerCase().includes(searchTerm));
  const filteredCustomers = customers.filter(customer => !searchTerm || `${customer.name} ${customer.email} ${customer.phone}`.toLowerCase().includes(searchTerm));
  const filteredSuppliers = suppliers.filter(supplier => !searchTerm || `${supplier.name} ${supplier.email} ${supplier.contact}`.toLowerCase().includes(searchTerm));
  const filteredCreditAccounts = visibleBalanceAccounts(creditAccounts, searchTerm);
  const customerBalanceSummary = creditAccounts.reduce((summary, account) => {
    const totals = getBalanceTotals(account);
    return {
      borrowed: summary.borrowed + totals.borrowed,
      interest: summary.interest + totals.interest,
      credited: summary.credited + totals.credited,
      paid: summary.paid + totals.paid,
      balance: summary.balance + totals.balance
    };
  }, { borrowed: 0, interest: 0, credited: 0, paid: 0, balance: 0 });
  const selectedCreditAccount = creditAccounts.find(account => account.id === selectedCreditAccountId);
  const selectedCreditAccountTotals = selectedCreditAccount ? getBalanceTotals(selectedCreditAccount) : null;
  const selectedCreditEntries = selectedCreditAccount?.credits || [];
  const balanceAccountBeingEdited = creditAccounts.find(account => account.id === balanceAccountEditId);
  const allCreditEntriesSelected = selectedCreditEntries.length > 0 && selectedCreditEntries.every(credit => selectedCreditEntryIds.includes(credit.id));
  const creditEntryAccount = creditEntryAccountId === null ? null : creditAccounts.find(account => account.id === creditEntryAccountId);
  const paymentAccount = creditAccounts.find(account => account.id === paymentAccountId);
  const paymentEditBalance = paymentAccount
    ? roundCurrency(getBalanceTotals(paymentAccount).balance + (paymentToEdit?.accountId === paymentAccount.id ? Number(paymentToEdit.payment.amount || 0) : 0))
    : 0;
  const memberAccounts = users.filter(user => user.role !== "admin");
  const filteredMemberAccounts = memberAccounts.filter(user => !searchTerm || `${user.name} ${user.username} ${getMemberStatus(user)}`.toLowerCase().includes(searchTerm));
  const pendingMemberCount = memberAccounts.filter(user => getMemberStatus(user) === "pending").length;
  const approvedMemberCount = memberAccounts.filter(user => getMemberStatus(user) === "approved").length;
  const suspendedMemberCount = memberAccounts.filter(user => getMemberStatus(user) === "suspended").length;
  const notificationOrders = isAdmin ? purchaseOrders.filter(order => order.status === "Ordered") : [];
  const scheduledDeliveries = isAdmin ? sales.filter(sale => sale.delivery?.status === "Scheduled") : [];
  const notificationCount = lowStock.length + notificationOrders.length + scheduledDeliveries.length;

  function addToCart(product) {
    if (product.stock < 1) return notify("This product is out of stock");
    const found = cart.find(item => item.id === product.id);
    if (found && found.quantity >= product.stock) return notify("Cart quantity cannot exceed available stock");
    setCart(found
      ? cart.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)
      : [...cart, { ...product, quantity: 1 }]);
  }

  function changeQuantity(id, amount) {
    const line = cart.find(item => item.id === id);
    if (!line) return;
    const product = products.find(item => item.id === id);
    if (amount > 0 && line.quantity >= (product?.stock ?? line.stock)) return notify("Cart quantity cannot exceed available stock");
    setCart(current => current.map(item => item.id === id ? { ...item, quantity: item.quantity + amount } : item).filter(item => item.quantity > 0));
  }

  function checkout() {
    if (!cart.length) return;
    const soldAt = new Date();
    const sale = { id: `TXN-${1049 + sales.length}`, customer: cartCustomer, items: cart.reduce((sum, item) => sum + item.quantity, 0), amount: total, subtotal, discount, netSubtotal, tax, cogs: cart.reduce((sum, item) => sum + item.cost * item.quantity, 0), payment: paymentMethod, status: "Completed", date: soldAt.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }), dateKey: localDateKey(soldAt) };
    setSales(current => [sale, ...current]);
    setReceipt({ ...sale, lines: cart.map(item => ({ ...item })), storeName: settings.storeName, receiptFooter: settings.receiptFooter });
    setReceiptOpen(true);
    setProducts(current => current.map(p => {
      const line = cart.find(item => item.id === p.id);
      return line ? { ...p, stock: Math.max(0, p.stock - line.quantity) } : p;
    }));
    setCart([]);
    setCartCustomer("Walk-in Customer");
    setDiscountAmount("0");
    notify("Sale completed successfully");
  }

  async function addProduct(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const sku = String(data.get("sku")).trim();
    if (products.some(product => product.sku.toLowerCase() === sku.toLowerCase())) {
      notify("A product with this SKU already exists");
      return;
    }
    const enteredBarcode = String(data.get("barcode")).trim();
    const barcode = enteredBarcode || sku;
    if (!/^[\x20-\x7E]{1,80}$/.test(barcode)) {
      notify("Barcode must contain 1-80 printable ASCII characters");
      return;
    }
    if (products.some(product => product.sku.toLowerCase() === barcode.toLowerCase() || String(product.barcode || product.sku).toLowerCase() === barcode.toLowerCase())) {
      notify("A product with this barcode already exists");
      return;
    }
    let image = "";
    try {
      image = await processProductImage(data.get("image"));
    } catch (error) {
      console.error("Could not process the product image.", error);
      notify(error.message || "Could not process the product image.");
      return;
    }
    const unit = String(data.get("unit")).trim();
    setProducts(current => [...current, { id: Date.now(), name: data.get("name").trim(), sku, barcode, image, category: data.get("category"), unit: unit || "piece", stock: Number(data.get("stock")), price: Number(data.get("price")), cost: Number(data.get("cost")), emoji: "📦" }]);
    setModal(false);
    notify("Product added");
  }

  function openProductImageEditor(product) {
    setImageProduct(product);
    setImageDraft(product.image || "");
  }

  function closeProductImageEditor() {
    setImageProduct(null);
    setImageDraft("");
  }

  async function selectProductImage(event) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    try {
      setImageDraft(await processProductImage(file));
    } catch (error) {
      console.error("Could not process the product image.", error);
      notify(error.message || "Could not process the product image.");
      input.value = "";
    }
  }

  function saveProductImage(event) {
    event.preventDefault();
    if (!imageProduct || !imageDraft) {
      notify("Choose an image before saving.");
      return;
    }
    setProducts(current => current.map(product => product.id === imageProduct.id ? { ...product, image: imageDraft } : product));
    setImageProduct(null);
    setImageDraft("");
    notify("Product image saved");
  }

  function removeProductImage() {
    if (!imageProduct) return;
    setProducts(current => current.map(product => product.id === imageProduct.id ? { ...product, image: "" } : product));
    setImageProduct(null);
    setImageDraft("");
    notify("Product image removed");
  }

  function addCategory(event) {
    event.preventDefault();
    const name = String(new FormData(event.currentTarget).get("name")).trim();
    if (name.toLowerCase() === "all" || categories.some(categoryName => categoryName.toLowerCase() === name.toLowerCase())) {
      return notify("That category already exists or is reserved");
    }
    setSavedCategories(current => [...current, name]);
    setNewCategoryName("");
    notify(`Category "${name}" added`);
  }

  function renameCategory(event, currentName) {
    event.preventDefault();
    const name = String(new FormData(event.currentTarget).get("name")).trim();
    if (!name) return;
    if (name.toLowerCase() === "all" || categories.some(categoryName => categoryName !== currentName && categoryName.toLowerCase() === name.toLowerCase())) {
      return notify("That category already exists or is reserved");
    }
    if (name === currentName) return;
    setSavedCategories(current => [...new Set([...current.filter(categoryName => categoryName !== currentName), name])]);
    setProducts(current => current.map(product => product.category === currentName ? { ...product, category: name } : product));
    if (category === currentName) setCategory(name);
    notify(`Category renamed to "${name}"`);
  }

  function deleteCategory(name) {
    if (products.some(product => product.category === name)) return notify("Reassign products before deleting this category");
    setSavedCategories(current => current.filter(categoryName => categoryName !== name));
    if (category === name) setCategory("All");
    notify(`Category "${name}" deleted`);
  }

  function addDirectoryEntry(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name")).trim();
    if (directoryModal === "customer") {
      const email = String(data.get("email")).trim();
      if (customers.some(customer => customer.email.toLowerCase() === email.toLowerCase())) return notify("A customer with this email already exists");
      setCustomers(current => [...current, { id: Date.now(), name, email, phone: String(data.get("phone")).trim() }]);
    } else {
      const email = String(data.get("email")).trim();
      if (suppliers.some(supplier => supplier.email.toLowerCase() === email.toLowerCase())) return notify("A supplier with this email already exists");
      setSuppliers(current => [...current, { id: Date.now(), name, email, contact: String(data.get("contact")).trim() }]);
    }
    setDirectoryModal("");
    notify(`${directoryModal === "customer" ? "Customer" : "Supplier"} added`);
  }

  function saveSettings(event) {
    event.preventDefault();
    const taxRate = Number(settingsDraft.taxRate);
    if (!Number.isFinite(taxRate) || taxRate < 0 || taxRate > 100) return notify("Tax rate must be between 0 and 100");
    setSettings({ ...settingsDraft, taxRate });
    notify("Settings saved");
  }

  function openCreditEntry(accountId = null, creditToEdit = null) {
    setSelectedCreditAccountId(null);
    setCreditEntryAccountId(accountId);
    setCreditEntryToEdit(creditToEdit);
    setCreditEntryOpen(true);
  }

  function closeCreditEntry() {
    setCreditEntryOpen(false);
    setCreditEntryAccountId(null);
    setCreditEntryToEdit(null);
  }

  function openPaymentEdit(account, payment) {
    setPaymentToEdit({ accountId: account.id, payment });
    setPaymentAccountId(account.id);
  }

  function closeBalancePayment() {
    setPaymentAccountId(null);
    setPaymentToEdit(null);
  }

  function saveCreditEntry(entry) {
    const creditAccount = entry.accountId
      ? creditAccounts.find(account => account.id === entry.accountId)
      : null;
    if (entry.accountId && !creditAccount) return notify("Customer balance account was not found.");
    if (entry.creditId && !creditAccount?.credits?.some(credit => credit.id === entry.creditId)) {
      return notify("Borrowing entry was not found.");
    }

    const savedCredit = { ...entry.credit, id: entry.creditId || entry.credit.id };
    const updatedCredits = creditAccount
      ? entry.creditId
        ? (creditAccount.credits || []).map(credit => credit.id === entry.creditId ? savedCredit : credit)
        : [...(creditAccount.credits || []), savedCredit]
      : [savedCredit];
    if (creditAccount && entry.creditId && getBalanceTotals({ ...creditAccount, credits: updatedCredits }).paid > getBalanceTotals({ ...creditAccount, credits: updatedCredits }).credited) {
      return notify("This borrowing change cannot reduce the credited total below payments already recorded.");
    }

    if (creditAccount) {
      setCreditAccounts(current => current.map(account => account.id === entry.accountId
        ? {
          ...account,
          name: entry.name,
          address: entry.address,
          phone: entry.phone,
          signature: entry.signature || account.signature || "",
          credits: updatedCredits
        }
        : account));
    } else {
      const newAccount = {
        id: Date.now(),
        name: entry.name,
        address: entry.address,
        phone: entry.phone,
        signature: entry.signature,
        createdDate: entry.credit.date,
        credits: updatedCredits,
        payments: []
      };
      setCreditAccounts(current => [newAccount, ...current]);
    }

    setCustomers(current => {
      const previousName = creditAccount?.name || entry.name;
      const existing = current.find(customer => customer.name.toLowerCase() === previousName.toLowerCase())
        || current.find(customer => customer.name.toLowerCase() === entry.name.toLowerCase());
      if (!existing) return [...current, { id: Date.now(), name: entry.name, email: "", phone: entry.phone, address: entry.address }];
      return current.map(customer => customer.id === existing.id ? { ...customer, name: entry.name, phone: entry.phone, address: entry.address } : customer);
    });
    closeCreditEntry();
    notify(entry.creditId ? "Borrowing entry updated." : creditAccount ? "Borrowing added to customer account." : "Customer balance account created.");
  }

  function saveBalanceAccountDetails(details) {
    const account = creditAccounts.find(item => item.id === details.id);
    if (!account) return notify("Customer balance account was not found.");
    if (creditAccounts.some(item => item.id !== account.id && item.name.toLowerCase() === details.name.toLowerCase())) {
      return notify("A customer balance account with this name already exists.");
    }
    setCreditAccounts(current => current.map(item => item.id === account.id ? { ...item, ...details } : item));
    setCustomers(current => {
      const existing = current.find(customer => customer.name.toLowerCase() === account.name.toLowerCase());
      return existing
        ? current.map(customer => customer.id === existing.id ? { ...customer, name: details.name, phone: details.phone, address: details.address } : customer)
        : current;
    });
    setBalanceAccountEditId(null);
    notify("Customer balance account updated.");
  }

  function toggleCreditAccountSelection(accountId) {
    setSelectedCreditAccountIds(current => current.includes(accountId)
      ? current.filter(id => id !== accountId)
      : [...current, accountId]);
  }

  function toggleAllVisibleCreditAccounts() {
    const visibleIds = new Set(filteredCreditAccounts.map(account => account.id));
    const allVisibleSelected = filteredCreditAccounts.length > 0 && filteredCreditAccounts.every(account => selectedCreditAccountIds.includes(account.id));
    setSelectedCreditAccountIds(current => allVisibleSelected
      ? current.filter(id => !visibleIds.has(id))
      : [...new Set([...current, ...visibleIds])]);
  }

  function deleteSelectedCreditAccounts() {
    const selectedAccounts = creditAccounts.filter(account => selectedCreditAccountIds.includes(account.id));
    if (!selectedAccounts.length) return;
    if (!window.confirm(`Delete ${selectedAccounts.length} selected customer balance account${selectedAccounts.length === 1 ? "" : "s"} and all their borrowing and repayment history?`)) return;
    const deletedIds = new Set(selectedAccounts.map(account => account.id));
    setCreditAccounts(current => current.filter(account => !deletedIds.has(account.id)));
    setSelectedCreditAccountIds([]);
    if (deletedIds.has(selectedCreditAccountId)) setSelectedCreditAccountId(null);
    if (deletedIds.has(creditEntryAccountId)) {
      setCreditEntryOpen(false);
      setCreditEntryAccountId(null);
    }
    if (deletedIds.has(paymentAccountId)) setPaymentAccountId(null);
    if (paymentToEdit && deletedIds.has(paymentToEdit.accountId)) setPaymentToEdit(null);
    if (deletedIds.has(balanceAccountEditId)) setBalanceAccountEditId(null);
    notify(`${selectedAccounts.length} customer balance account${selectedAccounts.length === 1 ? "" : "s"} deleted.`);
  }

  function deleteCreditAccount(account) {
    if (!window.confirm(`Delete the balance account for ${account.name}? This permanently removes all borrowing and repayment history.`)) return;
    setCreditAccounts(current => current.filter(item => item.id !== account.id));
    setSelectedCreditAccountIds(current => current.filter(id => id !== account.id));
    if (selectedCreditAccountId === account.id) setSelectedCreditAccountId(null);
    if (creditEntryAccountId === account.id) {
      setCreditEntryOpen(false);
      setCreditEntryAccountId(null);
    }
    if (paymentAccountId === account.id) setPaymentAccountId(null);
    if (balanceAccountEditId === account.id) setBalanceAccountEditId(null);
    if (paymentToEdit?.accountId === account.id) setPaymentToEdit(null);
    notify("Customer balance account deleted.");
  }

  function deleteCreditEntries(accountId, creditIds) {
    const account = creditAccounts.find(item => item.id === accountId);
    if (!account) return notify("Customer balance account was not found.");
    const deletedIds = new Set(creditIds);
    const deletedCredits = (account.credits || []).filter(item => deletedIds.has(item.id));
    if (!deletedCredits.length) return notify("Borrowing entry was not found.");
    const remainingCredits = (account.credits || []).filter(item => !deletedIds.has(item.id));
    const remainingCredited = getBalanceTotals({ ...account, credits: remainingCredits }).credited;
    if (getBalanceTotals(account).paid > remainingCredited) {
      return notify("These entries cannot be deleted because recorded payments would exceed the remaining credited total.");
    }
    const total = deletedCredits.reduce((sum, credit) => sum + Number(credit.totalCredited ?? Number(credit.principal || 0) + Number(credit.interest || 0)), 0);
    if (!window.confirm(`Delete ${deletedCredits.length} selected borrowing entr${deletedCredits.length === 1 ? "y" : "ies"} (${formatMoney(total)})? The account totals will be recalculated.`)) return;
    setCreditAccounts(current => current.map(item => item.id === accountId
      ? { ...item, credits: (item.credits || []).filter(entry => !deletedIds.has(entry.id)) }
      : item));
    setSelectedCreditEntryIds(current => current.filter(id => !deletedIds.has(id)));
    notify(`${deletedCredits.length === 1 ? "Borrowing entry" : "Borrowing entries"} deleted.`);
  }

  function deleteCreditEntry(accountId, credit) {
    deleteCreditEntries(accountId, [credit.id]);
  }

  function toggleCreditEntrySelection(creditId) {
    setSelectedCreditEntryIds(current => current.includes(creditId)
      ? current.filter(id => id !== creditId)
      : [...current, creditId]);
  }

  function toggleAllCreditEntries(account) {
    const entryIds = new Set((account.credits || []).map(credit => credit.id));
    const allSelected = entryIds.size > 0 && [...entryIds].every(id => selectedCreditEntryIds.includes(id));
    setSelectedCreditEntryIds(current => allSelected
      ? current.filter(id => !entryIds.has(id))
      : [...new Set([...current, ...entryIds])]);
  }

  function saveBalancePayment(payment) {
    const account = creditAccounts.find(item => item.id === paymentAccountId);
    if (!account) return notify("Customer balance account was not found.");
    const existingPayment = paymentToEdit?.accountId === account.id
      ? (account.payments || []).find(item => item.id === paymentToEdit.payment.id)
      : null;
    if (paymentToEdit && !existingPayment) return notify("Customer payment was not found.");
    const paymentsWithoutEdited = (account.payments || []).filter(item => item.id !== existingPayment?.id);
    const balance = roundCurrency(getBalanceTotals(account).credited - paymentsWithoutEdited.reduce((sum, item) => sum + Number(item.amount || 0), 0));
    if (payment.amount <= 0 || payment.amount > balance) return notify("Payment must be greater than zero and no more than the outstanding balance.");
    setCreditAccounts(current => current.map(item => item.id === paymentAccountId
      ? {
        ...item,
        payments: existingPayment
          ? (item.payments || []).map(existing => existing.id === payment.id ? payment : existing)
          : [...(item.payments || []), payment]
      }
      : item));
    closeBalancePayment();
    notify(existingPayment ? "Customer payment updated." : "Customer payment recorded.");
  }

  function visibleBalanceAccounts(accounts, searchTerm) {
    return accounts.filter(account => !searchTerm || `${account.name} ${account.address} ${account.phone}`.toLowerCase().includes(searchTerm));
  }

  function scanProduct(event) {
    event.preventDefault();
    const value = scannerValue.trim().toLowerCase();
    const scanned = products.find(product => product.sku.toLowerCase() === value || String(product.barcode || product.sku).toLowerCase() === value);
    if (!scanned) return notify("No product found for that barcode or SKU");
    addToCart(scanned);
    setScannerValue("");
    setScannerOpen(false);
  }

  function openStockEditor(product, mode) {
    setStockProduct(product);
    setStockEditMode(mode);
    setStockQuantity(mode === "set" ? String(product.stock) : "");
  }

  function closeStockEditor() {
    setStockProduct(null);
    setStockQuantity("");
  }

  function saveStockAdjustment(event) {
    event.preventDefault();
    if (!isAdmin || !stockProduct) return;
    const quantity = Number(stockQuantity);
    if (!Number.isSafeInteger(quantity) || quantity < (stockEditMode === "add" ? 1 : 0)) {
      notify(stockEditMode === "add" ? "Enter a whole number of units to add." : "Enter a valid whole-number stock quantity.");
      return;
    }
    if (stockEditMode === "add" && !Number.isSafeInteger(stockProduct.stock + quantity)) {
      notify("The resulting stock quantity is too large.");
      return;
    }
    const reservedQuantity = cart.find(item => item.id === stockProduct.id)?.quantity ?? 0;
    if (stockEditMode === "set" && quantity < reservedQuantity) {
      notify(`Stock cannot be set below the ${reservedQuantity} unit${reservedQuantity === 1 ? "" : "s"} in the current sale.`);
      return;
    }
    setProducts(current => current.map(product => product.id === stockProduct.id
      ? { ...product, stock: stockEditMode === "add" ? product.stock + quantity : quantity }
      : product));
    closeStockEditor();
    notify(stockEditMode === "add" ? "Stock added" : "Stock quantity updated");
  }

  function deleteProduct(product) {
    if (!window.confirm(`Delete "${product.name}" from inventory?`)) return;
    setProducts(current => current.filter(item => item.id !== product.id));
    setCart(current => current.filter(item => item.id !== product.id));
    setSelectedProductIds(current => current.filter(id => id !== product.id));
    notify("Product deleted");
  }

  function toggleInventorySelection(productId) {
    setSelectedProductIds(current => current.includes(productId)
      ? current.filter(id => id !== productId)
      : [...current, productId]);
  }

  function toggleSelectAllVisible() {
    setSelectedProductIds(current => allVisibleProductsSelected
      ? current.filter(id => !inventoryProducts.some(product => product.id === id))
      : [...new Set([...current, ...inventoryProducts.map(product => product.id)])]);
  }

  function deleteSelectedProducts() {
    const selected = products.filter(product => selectedProductIds.includes(product.id));
    if (!selected.length) return;
    if (!window.confirm(`Delete ${selected.length} selected product${selected.length === 1 ? "" : "s"} from inventory?`)) return;
    const deletedIds = new Set(selected.map(product => product.id));
    setProducts(current => current.filter(product => !deletedIds.has(product.id)));
    setCart(current => current.filter(item => !deletedIds.has(item.id)));
    setSelectedProductIds([]);
    notify(`${selected.length} product${selected.length === 1 ? "" : "s"} deleted`);
  }

  function createPurchaseOrder({ supplier, items, expectedDate }) {
    if (!expectedDate || expectedDate < localDateKey(new Date())) {
      notify("Choose an expected delivery date today or later.");
      return;
    }
    const now = new Date();
    const order = {
      id: `PO-${String(Date.now()).slice(-8)}`,
      supplier,
      items,
      total: items.reduce((sum, item) => sum + item.quantity * item.unitCost, 0),
      status: "Ordered",
      expectedDate,
      date: now.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      dateKey: localDateKey(now)
    };
    setPurchaseOrders(current => [order, ...current]);
    notify(`${order.id} created`);
  }

  function receivePurchaseOrder(orderId) {
    const order = purchaseOrders.find(item => item.id === orderId);
    if (!order || order.status !== "Ordered") return;
    if (!window.confirm(`Receive all items from ${order.id}? Inventory quantities will be updated.`)) return;
    const receivedQuantities = order.items.reduce((quantities, item) => {
      quantities.set(item.productId, (quantities.get(item.productId) || 0) + item.quantity);
      return quantities;
    }, new Map());
    const latestCosts = new Map(order.items.map(item => [item.productId, item.unitCost]));
    setProducts(current => current.map(product => receivedQuantities.has(product.id)
      ? { ...product, stock: product.stock + receivedQuantities.get(product.id), cost: latestCosts.get(product.id) }
      : product));
    setPurchaseOrders(current => current.map(item => item.id === orderId ? { ...item, status: "Received", receivedDate: localDateKey(new Date()) } : item));
    notify(`${order.id} received and inventory updated`);
  }

  function exportSales() {
    const rows = [["Transaction", "Customer", "Items", "Amount", "Payment", "Status", "Date", "Delivery status", "Delivery date", "Recipient", "Phone", "Address"], ...sales.map(s => [s.id, s.customer, s.items, s.amount, s.payment, s.status, s.date, s.delivery?.status || "Not scheduled", s.delivery?.expectedDate || "", s.delivery?.recipient || "", s.delivery?.phone || "", s.delivery?.address || ""])];
    const csv = rows.map(row => row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const link = document.createElement("a"); link.href = url; link.download = "sales.csv"; link.click(); URL.revokeObjectURL(url);
  }

  function exportFinancialReport(reportSales, range) {
    const rows = [
      ["Transaction", "Customer", "Net sales", "Product cost", "Gross profit", "Payment", "Date"],
      ...reportSales.map(sale => {
        const revenue = getNetSales(sale);
        const cogs = sale.cogs ?? 0;
        return [sale.id, sale.customer, revenue.toFixed(2), cogs.toFixed(2), (revenue - cogs).toFixed(2), sale.payment, sale.date];
      })
    ];
    const csv = rows.map(row => row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `financial-report-${range}-days.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  if (!authenticated) return <AuthScreen onLogin={login} users={users} setUsers={setUsers} />;

  const nav = isAdmin
    ? [
      ["dashboard", "▦", "Dashboard"], ["pos", "⊞", "Point of Sale"], ["inventory", "▱", "Inventory"],
      ["purchasing", "⇄", "Purchasing"], ["sales", "↗", "Sales"], ["finance", "$", "Financial Report"], ["members", "♙", "Members"], ["customers", "♙", "Customers"], ["customer-balance", "$", "Customer Balance"], ["suppliers", "▰", "Suppliers"]
    ]
    : [["pos", "⊞", "Point of Sale"], ["inventory", "▱", "Inventory"]];
  const categories = [...new Set([...savedCategories, ...products.map(product => product.category).filter(Boolean)])];
  const posCategories = ["All", ...categories];

  return (
    <div className={`app-shell ${darkMode ? "dark-mode" : ""}`}>
      <aside className={`sidebar ${sidebar ? "open" : ""}`}>
        <div className="brand"><div className="brand-mark">H</div><div><strong>Himaya's Construction Materials</strong><span>Himaya's Agri Trading · POS</span></div></div>
        <nav className="nav-list">{nav.map(([key, icon, label]) => <button key={key} className={`nav-item ${view === key ? "active" : ""}`} onClick={() => navigate(key)}><span className="nav-icon">{icon}</span><span>{label}</span>{key === "inventory" && <span className="nav-count">{lowStock.length}</span>}{key === "members" && users.some(user => user.role !== "admin" && getMemberStatus(user) === "pending") && <span className="nav-count">{users.filter(user => user.role !== "admin" && getMemberStatus(user) === "pending").length}</span>}</button>)}</nav>
        <div className="sidebar-footer">{isAdmin && <button className={`nav-item ${view === "settings" ? "active" : ""}`} onClick={() => navigate("settings")}><span className="nav-icon">⚙</span><span>Settings</span></button>}<div className="profile"><div className="avatar">{currentUser.name.split(/\s+/).map(part => part[0]).slice(0,2).join("").toUpperCase()}</div><div className="profile-copy"><strong>{currentUser.name}</strong><span>{isAdmin ? "Administrator" : "Member"}</span></div><button className="icon-button" aria-label="Sign out" title="Sign out" onClick={() => { localStorage.removeItem("stockhubAuth"); sessionStorage.removeItem("stockhubAuth"); localStorage.removeItem("stockhubProfile"); sessionStorage.removeItem("stockhubProfile"); setCurrentUser({ name: "Alex Chen", role: "member" }); setAuthenticated(false); }}>⇥</button></div></div>
      </aside>
      <main className="main">
        <header className="topbar">
          <button className="mobile-menu" aria-label="Toggle navigation" onClick={() => setSidebar(!sidebar)}>☰</button>
          <div>
            <p className="eyebrow">{new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</p>
            <h1>{view === "pos" ? "Point of Sale" : view === "finance" ? "Financial Report" : view === "purchasing" ? "Purchasing" : view === "customer-balance" ? "Customer Balance" : view[0].toUpperCase() + view.slice(1)}</h1>
          </div>
          <button className="secondary-button home-button" aria-label="Go to home" onClick={() => navigate(isAdmin ? "dashboard" : "pos")}><span aria-hidden="true">⌂</span><span>Home</span></button>
          <div className="topbar-actions">
            {view !== "settings" && <label className="search"><span>⌕</span><input value={search} onChange={event => setSearch(event.target.value)} type="search" placeholder={view === "sales" || view === "dashboard" || view === "finance" ? "Search transactions..." : view === "purchasing" ? "Search orders..." : view === "members" ? "Search member accounts..." : view === "customer-balance" ? "Search customer balances..." : view === "customers" ? "Search customers..." : view === "suppliers" ? "Search suppliers..." : "Search products..."} /></label>}
            <div className="notification-wrap">
              <button className="icon-button notification" aria-label="Notifications" aria-expanded={notificationOpen} onClick={() => setNotificationOpen(!notificationOpen)}>♢{notificationCount > 0 && <span>{notificationCount > 9 ? "9+" : notificationCount}</span>}</button>
              {notificationOpen && <div className="notification-popover">
                <div className="notification-heading"><strong>Notifications</strong><button className="text-button" onClick={() => setNotificationOpen(false)}>Close</button></div>
                {lowStock.length === 0 && notificationOrders.length === 0 && scheduledDeliveries.length === 0 ? <p className="notification-empty">You're all caught up.</p> : <>
                  {lowStock.slice(0, 5).map(product => <button className="notification-row" key={`stock-${product.id}`} onClick={() => { setNotificationOpen(false); navigate("inventory"); }}><span className="notification-dot" /><span><strong>Low stock: {product.name}</strong><small>{product.stock} units remaining</small></span></button>)}
                  {notificationOrders.slice(0, 4).map(order => <button className="notification-row" key={order.id} onClick={() => { setNotificationOpen(false); navigate("purchasing"); }}><span className="notification-dot order-dot" /><span><strong>Order awaiting receipt</strong><small>{order.id} · expected {formatDateKey(order.expectedDate)}</small></span></button>)}
                  {scheduledDeliveries.slice(0, 4).map(sale => <button className="notification-row" key={`delivery-${sale.id}`} onClick={() => { setNotificationOpen(false); navigate("sales"); }}><span className="notification-dot delivery-dot" /><span><strong>Customer delivery scheduled</strong><small>{sale.customer} · {formatDateKey(sale.delivery.expectedDate)}</small></span></button>)}
                </>}
              </div>}
            </div>
            <button className="icon-button theme-toggle" type="button" aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"} aria-pressed={darkMode} title={darkMode ? "Switch to light mode" : "Switch to dark mode"} onClick={() => setDarkMode(value => !value)}>{darkMode ? "☀" : "☾"}</button>
            <button id="newSaleButton" className="primary-button" onClick={() => navigate("pos")}><span>＋</span> New Sale</button>
          </div>
        </header>

        {isAdmin && view === "dashboard" && <section className="view active">
          <div className="metrics-grid">
            <article className="metric-card"><div className="metric-heading"><span>Today's Sales</span><span className="metric-icon green">↗</span></div><strong>{formatMoney(todayRevenue)}</strong><small>Completed sales today</small></article>
            <article className="metric-card"><div className="metric-heading"><span>Transactions</span><span className="metric-icon blue">▤</span></div><strong>{todayTransactions.length}</strong><small>Completed sales today</small></article>
            <article className="metric-card"><div className="metric-heading"><span>Products</span><span className="metric-icon purple">▱</span></div><strong>{products.length}</strong><small><b>{lowStock.length}</b> low in stock</small></article>
            <article className="metric-card"><div className="metric-heading"><span>Customers</span><span className="metric-icon orange">♙</span></div><strong>{customers.length}</strong><small>In your customer list</small></article>
          </div>
          <div className="dashboard-grid">
            <article className="panel chart-panel"><div className="panel-header"><div><h2>Sales Overview</h2><p>Revenue for the last {dashboardRange} days</p></div><select value={dashboardRange} aria-label="Sales chart range" onChange={event => setDashboardRange(Number(event.target.value))}><option value="7">Last 7 days</option><option value="30">Last 30 days</option></select></div><div className="chart-summary"><strong>{formatMoney(dashboardTotal)}</strong><span>{todayTransactions.length} today</span></div><div className="chart">{dashboardDays.map((day,index) => <div className="bar-column" key={`${day.label}-${index}`} title={`${day.label}: ${formatMoney(day.value)}`}><div className="bar" style={{height:`${day.value ? Math.max(day.value / dashboardMax * 100, 4) : 0}%`}}></div><span>{dashboardRange === 7 || index % 5 === 0 || index === dashboardRange - 1 ? day.label : ""}</span></div>)}</div></article>
            <article className="panel stock-panel"><div className="panel-header"><div><h2>Low Stock Alerts</h2><p>Products that need restocking</p></div><button className="text-button" onClick={() => navigate("inventory")}>View all</button></div><div className="stock-list">{lowStock.slice(0,4).map(p => <div className="stock-row" key={p.id}><ProductThumbnail product={p} /><div className="stock-copy"><strong>{p.name}</strong><span>{p.stock} units remaining</span></div></div>)}</div></article>
          </div>
          <article className="panel transactions-panel"><div className="panel-header"><div><h2>Recent Transactions</h2><p>Latest sales activity</p></div><button className="text-button" onClick={() => navigate("sales")}>View all</button></div><SalesTable sales={filteredSales.slice(0, 5)} formatMoney={formatMoney} /></article>
        </section>}

        {view === "pos" && <section className="view active pos-view">
          <div className="pos-layout">
            <div className="product-area">
              <div className="pos-toolbar"><div className="category-tabs">{posCategories.map(item => <button key={item} className={category === item ? "active" : ""} onClick={() => setCategory(item)}>{item}</button>)}</div><button className="secondary-button" onClick={() => setScannerOpen(true)}>⌗ Scan / enter barcode or SKU</button></div>
              <div className="product-grid">{visibleProducts.map(product => <button className="product-card" key={product.id} disabled={product.stock < 1} title={product.stock < 1 ? "Out of stock" : `Add ${product.name}`} onClick={() => addToCart(product)}><ProductThumbnail product={product} /><strong>{product.name}</strong><span>{formatMoney(product.price)}</span></button>)}</div>
              {!visibleProducts.length && <div className="report-empty">No products match your search.</div>}
            </div>
            <aside className="cart-panel">
              <div className="cart-header"><div><p>Current Sale</p><span>{cart.reduce((count,item) => count + item.quantity,0)} items</span></div><div className="cart-header-actions"><button className="text-button receipt-reprint-button" disabled={!receipt} aria-label="Reprint last receipt" title="Reprint the most recent completed sale" onClick={() => setReceiptOpen(true)}>▧ Reprint</button><button className="text-button" onClick={() => { setCart([]); setCartCustomer("Walk-in Customer"); setDiscountAmount("0"); }}>Clear</button></div></div>
              <div className="checkout-selects">
                <div className="customer-select"><span>♙</span><select aria-label="Select customer" value={cartCustomer} onChange={event => setCartCustomer(event.target.value)}><option>Walk-in Customer</option>{customers.map(customer => <option key={customer.id}>{customer.name}</option>)}</select></div>
                <div className="customer-select"><span>＄</span><select aria-label="Payment method" value={paymentMethod} onChange={event => setPaymentMethod(event.target.value)}><option>Cash</option><option>Card</option><option>E-Wallet</option><option>Bank Transfer</option><option>Credit</option></select></div>
              </div>
              <div className="cart-items">{cart.length ? cart.map(item => <div className="cart-row" key={item.id}><ProductThumbnail product={item} /><div className="cart-row-copy"><strong>{item.name}</strong><span>{formatMoney(item.price)}</span></div><div className="qty"><button aria-label={`Remove one ${item.name}`} onClick={() => changeQuantity(item.id,-1)}>−</button><span>{item.quantity}</span><button aria-label={`Add one ${item.name}`} onClick={() => changeQuantity(item.id,1)}>＋</button></div></div>) : <div className="empty-cart"><div>▱</div><strong>No items yet</strong><span>Tap a product to add it</span></div>}</div>
              <div className="cart-summary"><div><span>Subtotal</span><strong>{formatMoney(subtotal)}</strong></div><div className="cart-discount-row"><label htmlFor="bill-discount">Discount</label><div className="discount-control"><span>−</span><input id="bill-discount" aria-label={`Discount amount in ${settings.currency}`} title={`Discount in ${settings.currency}`} type="number" min="0" max={subtotal} step="0.01" placeholder="0.00" value={discountAmount} disabled={!cart.length} onChange={event => setDiscountAmount(event.target.value)} /></div></div><div><span>Tax ({Number(settings.taxRate) || 0}%)</span><strong>{formatMoney(tax)}</strong></div><div className="total"><span>Total</span><strong>{formatMoney(total)}</strong></div><button className="checkout-button" disabled={!cart.length} onClick={checkout}><span>Checkout</span><span>{formatMoney(total)}</span></button></div>
            </aside>
          </div>
        </section>}

        {view === "inventory" && <section className="view active">
          <div className="page-actions inventory-actions">
            <div className="segmented">
              {[["all","All Products"],["low","Low Stock"],["out","Out of Stock"]].map(([key,label]) => <button key={key} className={inventoryFilter === key ? "active" : ""} onClick={() => setInventoryFilter(key)}>{label}</button>)}
            </div>
            {isAdmin && <div className="inventory-buttons">
              <button className="secondary-button" onClick={toggleSelectAllVisible} disabled={!inventoryProducts.length}>
                {allVisibleProductsSelected ? "Clear selection" : "Select all"}
              </button>
              <button className="delete-button bulk-delete-button" onClick={deleteSelectedProducts} disabled={!selectedProductIds.length}>
                Delete selected{selectedProductIds.length ? ` (${selectedProductIds.length})` : ""}
              </button>
              <button className="secondary-button" onClick={() => setCategoriesOpen(true)}>Manage categories</button>
              <button className="primary-button" onClick={() => setModal(true)}>＋ Add Product</button>
            </div>}
          </div>
          <article className="panel"><div className="table-wrap"><table>
            <thead><tr>{isAdmin && <th><input className="inventory-checkbox" type="checkbox" aria-label="Select all visible products" checked={allVisibleProductsSelected} onChange={toggleSelectAllVisible} /></th>}<th>Product</th><th>SKU</th><th>Barcode</th><th>Category</th><th>Unit</th><th>Stock</th><th>Price</th>{isAdmin && <th>Cost</th>}<th>Status</th>{isAdmin && <th>Actions</th>}</tr></thead>
            <tbody>{inventoryProducts.map(p => <tr key={p.id}>
              {isAdmin && <td><input className="inventory-checkbox" type="checkbox" aria-label={`Select ${p.name}`} checked={selectedProductIds.includes(p.id)} onChange={() => toggleInventorySelection(p.id)} /></td>}
              <td><div style={{display:"flex",alignItems:"center",gap:9}}><ProductThumbnail product={p} /><strong>{p.name}</strong></div></td>
              <td>{p.sku}</td><td><code>{p.barcode || p.sku}</code></td><td>{p.category}</td><td>{getProductUnit(p)}</td><td>{p.stock} {getProductUnit(p)}</td><td><strong>{formatMoney(p.price)}</strong></td>{isAdmin && <td>{formatMoney(p.cost)}</td>}
              <td><span className={`status ${p.stock === 0 ? "out" : p.stock <= 8 ? "low" : ""}`}>{p.stock === 0 ? "Out of Stock" : p.stock <= 8 ? "Low Stock" : "In Stock"}</span></td>
              {isAdmin && <td><div className="inventory-product-actions"><button className="secondary-button" aria-label={`Add stock for ${p.name}`} title="Increase the current stock quantity" onClick={() => openStockEditor(p, "add")}>Add stock</button><button className="secondary-button" aria-label={`Set stock quantity for ${p.name}`} title="Set the exact stock quantity" onClick={() => openStockEditor(p, "set")}>Set stock</button><button className="secondary-button" aria-label={`Manage image for ${p.name}`} onClick={() => openProductImageEditor(p)}>Image</button><button className="secondary-button" aria-label={`Print barcode label for ${p.name}`} onClick={() => setBarcodeProduct({ ...p, barcode: p.barcode || p.sku })}>Barcode</button><button className="delete-button" aria-label={`Delete ${p.name}`} onClick={() => deleteProduct(p)}>Delete</button></div></td>}
            </tr>)}</tbody>
          </table></div></article>
        </section>}

        {isAdmin && view === "purchasing" && <PurchasingPortal products={products} suppliers={suppliers} orders={purchaseOrders} onCreateOrder={createPurchaseOrder} onReceiveOrder={receivePurchaseOrder} formatMoney={formatMoney} searchTerm={searchTerm} />}

        {isAdmin && view === "sales" && <section className="view active"><article className="panel"><div className="panel-header"><div><h2>Sales History</h2><p>Schedule or track customer deliveries alongside completed sales.</p></div><button className="secondary-button" onClick={exportSales}>Export CSV</button></div><SalesTable sales={filteredSales} formatMoney={formatMoney} onScheduleDelivery={setDeliverySale} onMarkDelivered={markSaleDelivered} /></article></section>}

        {isAdmin && view === "finance" && <FinancialReport sales={filteredSales} onExport={exportFinancialReport} currency={settings.currency} />}

        {isAdmin && view === "members" && <section className="view active">
          <div className="member-summary-grid">
            <article className="metric-card"><div className="metric-heading"><span>Pending applications</span><span className="metric-icon orange">…</span></div><strong>{pendingMemberCount}</strong><small>Waiting for your review</small></article>
            <article className="metric-card"><div className="metric-heading"><span>Approved members</span><span className="metric-icon green">✓</span></div><strong>{approvedMemberCount}</strong><small>Accounts able to sign in</small></article>
            <article className="metric-card"><div className="metric-heading"><span>Suspended accounts</span><span className="metric-icon blue">Ⅱ</span></div><strong>{suspendedMemberCount}</strong><small>Access temporarily disabled</small></article>
          </div>
          <article className="panel member-panel">
            <div className="panel-header"><div><h2>Member applications &amp; accounts</h2><p>{memberAccounts.length} member {memberAccounts.length === 1 ? "account" : "accounts"} · Accept or decline applications and manage account access.</p></div></div>
            <div className="table-wrap"><table className="member-table">
              <thead><tr><th>Member</th><th>Email</th><th>Status</th><th>Applied</th><th>Account actions</th></tr></thead>
              <tbody>{filteredMemberAccounts.map(user => {
                const status = getMemberStatus(user);
                return <tr key={user.username}>
                  <td><strong>{user.name}</strong></td>
                  <td>{user.username}</td>
                  <td><span className={`status ${status}`}>{status[0].toUpperCase() + status.slice(1)}</span></td>
                  <td>{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—"}</td>
                  <td><div className="member-actions">
                    {status === "pending" && <>
                      <button className="primary-button" onClick={() => updateMemberStatus(user.username, "approved")}>Accept</button>
                      <button className="delete-button" onClick={() => updateMemberStatus(user.username, "declined")}>Decline</button>
                    </>}
                    {status === "approved" && <button className="secondary-button" onClick={() => updateMemberStatus(user.username, "suspended")}>Suspend</button>}
                    {status === "suspended" && <button className="secondary-button" onClick={() => updateMemberStatus(user.username, "approved")}>Reactivate</button>}
                    {status === "declined" && <button className="secondary-button" onClick={() => updateMemberStatus(user.username, "pending")}>Reopen application</button>}
                    <button className="delete-button" onClick={() => deleteMemberAccount(user)}>Delete account</button>
                  </div></td>
                </tr>;
              })}</tbody>
            </table></div>
            {!filteredMemberAccounts.length && <p className="report-empty">{searchTerm ? "No member accounts match your search." : "No member applications or accounts yet."}</p>}
          </article>
        </section>}

        {isAdmin && (view === "customers" || view === "suppliers") && <section className="view active"><article className="panel"><div className="panel-header"><div><h2>{view === "customers" ? "Customers" : "Suppliers"}</h2><p>{view === "customers" ? `${customers.length} customer accounts` : `${suppliers.length} supplier accounts`}</p></div><button className="primary-button" onClick={() => setDirectoryModal(view === "customers" ? "customer" : "supplier")}>＋ Add {view === "customers" ? "Customer" : "Supplier"}</button></div><div className="person-grid">{view === "customers" ? filteredCustomers.map(customer => <div className="person-card" key={customer.id}><div className="avatar">{customer.name.split(/\s+/).map(part => part[0]).slice(0,2).join("").toUpperCase()}</div><div><strong>{customer.name}</strong><span>{customer.email}</span><span>{customer.phone || "No phone"}</span></div></div>) : filteredSuppliers.map(supplier => <div className="person-card" key={supplier.id}><div className="avatar">{supplier.name.split(/\s+/).map(part => part[0]).slice(0,2).join("").toUpperCase()}</div><div><strong>{supplier.name}</strong><span>{supplier.contact}</span><span>{supplier.email}</span></div></div>)}</div>{((view === "customers" && !filteredCustomers.length) || (view === "suppliers" && !filteredSuppliers.length)) && <p className="report-empty">{searchTerm ? "No matches found." : "No records yet."}</p>}</article></section>}

        {isAdmin && view === "customer-balance" && <section className="view active">
          <div className="metrics-grid balance-metrics">
            <article className="metric-card"><div className="metric-heading"><span>Customer accounts</span><span className="metric-icon blue">♙</span></div><strong>{creditAccounts.length}</strong><small>Active balance ledgers</small></article>
            <article className="metric-card"><div className="metric-heading"><span>Total borrowed</span><span className="metric-icon purple">↗</span></div><strong>{formatMoney(customerBalanceSummary.borrowed)}</strong><small>Principal recorded</small></article>
            <article className="metric-card"><div className="metric-heading"><span>Total credited</span><span className="metric-icon orange">＋</span></div><strong>{formatMoney(customerBalanceSummary.credited)}</strong><small>Principal plus one-time interest</small></article>
            <article className="metric-card"><div className="metric-heading"><span>Outstanding balance</span><span className="metric-icon green">＄</span></div><strong>{formatMoney(customerBalanceSummary.balance)}</strong><small>{formatMoney(customerBalanceSummary.paid)} repaid</small></article>
          </div>
          <article className="panel balance-accounts-panel">
            <div className="panel-header"><div><h2>Customer balance accounts</h2><p>Track itemized credit, one-time interest, payments, and remaining balances.</p></div><div className="balance-table-actions">{selectedCreditAccountIds.length > 0 && <button className="delete-button" onClick={deleteSelectedCreditAccounts}>Delete selected ({selectedCreditAccountIds.length})</button>}<button className="primary-button" onClick={() => openCreditEntry()}>＋ Add balance account</button></div></div>
            <div className="table-wrap"><table className="balance-accounts-table">
              <thead><tr><th><input className="inventory-checkbox" type="checkbox" aria-label="Select all customer balance accounts" checked={filteredCreditAccounts.length > 0 && filteredCreditAccounts.every(account => selectedCreditAccountIds.includes(account.id))} disabled={!filteredCreditAccounts.length} onChange={toggleAllVisibleCreditAccounts} /></th><th>Customer</th><th>Phone</th><th>Borrowed</th><th>Interest</th><th>Total credited</th><th>Paid</th><th>Balance</th><th>Last entry</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>{filteredCreditAccounts.map(account => {
                const totals = getBalanceTotals(account);
                const credits = account.credits || [];
                const lastCredit = credits[credits.length - 1];
                return <tr key={account.id}>
                  <td><input className="inventory-checkbox" type="checkbox" aria-label={`Select customer balance account for ${account.name}`} checked={selectedCreditAccountIds.includes(account.id)} onChange={() => toggleCreditAccountSelection(account.id)} /></td>
                  <td><div className="balance-customer-cell"><strong>{account.name}</strong><small>{account.address}</small></div></td>
                  <td>{account.phone}</td>
                  <td>{formatMoney(totals.borrowed)}</td>
                  <td>{formatMoney(totals.interest)}</td>
                  <td><strong>{formatMoney(totals.credited)}</strong></td>
                  <td>{formatMoney(totals.paid)}</td>
                  <td><strong>{formatMoney(totals.balance)}</strong></td>
                  <td>{formatDateKey(lastCredit?.date || account.createdDate)}</td>
                  <td><span className={`status ${totals.balance > 0 ? "low" : ""}`}>{totals.balance > 0 ? "Outstanding" : "Paid"}</span></td>
                  <td><div className="balance-account-actions"><button type="button" className="secondary-button balance-action-icon" title="View ledger" aria-label={`View ledger for ${account.name}`} onClick={() => setSelectedCreditAccountId(account.id)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z" /><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20M8 7h8M8 10h8" /></svg></button><button type="button" className="secondary-button balance-action-icon" title="Add borrowing" aria-label={`Add borrowing for ${account.name}`} onClick={() => openCreditEntry(account.id)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg></button><button type="button" className="primary-button balance-action-icon" title="Record payment" aria-label={`Record payment for ${account.name}`} disabled={totals.balance <= 0} onClick={() => setPaymentAccountId(account.id)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 10h18M7 15h3" /></svg></button><button type="button" className="secondary-button balance-action-icon" title={`Print ledger for ${account.name}`} aria-label={`Print ledger for ${account.name}`} onClick={() => printCreditAccount(account.id)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 8V3h10v5M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2" /><path d="M7 14h10v7H7zM17 11h.01" /></svg></button><button type="button" className="secondary-button balance-action-icon" title={`Edit account details for ${account.name}`} aria-label={`Edit account details for ${account.name}`} onClick={() => setBalanceAccountEditId(account.id)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 5 4 4M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16z" /><path d="M13 7 17 11" /></svg></button><button type="button" className="delete-button balance-delete-icon" title={`Delete balance account for ${account.name}`} aria-label={`Delete balance account for ${account.name}`} onClick={() => deleteCreditAccount(account)}><TrashIcon /></button></div></td>
                </tr>;
              })}</tbody>
            </table></div>
            {!filteredCreditAccounts.length && <p className="report-empty">{searchTerm ? "No customer balances match your search." : "No customer balance accounts yet. Add an account to record borrowed items and calculate interest."}</p>}
          </article>
        </section>}

        {isAdmin && view === "settings" && <section className="view active"><form className="panel settings-panel" onSubmit={saveSettings}><h2>Store Settings</h2><div className="settings-grid"><label>Store name<input value={settingsDraft.storeName} onChange={event => setSettingsDraft(current => ({ ...current, storeName: event.target.value }))} required /></label><label>Currency<select value={settingsDraft.currency} onChange={event => setSettingsDraft(current => ({ ...current, currency: event.target.value }))}><option value="USD">USD — US Dollar</option><option value="PHP">PHP — Philippine Peso</option><option value="EUR">EUR — Euro</option><option value="GBP">GBP — British Pound</option></select></label><label>Tax rate (%)<input type="number" min="0" max="100" step="0.01" value={settingsDraft.taxRate} onChange={event => setSettingsDraft(current => ({ ...current, taxRate: event.target.value }))} required /></label><label>Receipt footer<input value={settingsDraft.receiptFooter} onChange={event => setSettingsDraft(current => ({ ...current, receiptFooter: event.target.value }))} /></label></div><button className="primary-button" type="submit">Save Changes</button></form></section>}
      </main>
      {isAdmin && selectedCreditAccount && <div className="modal-backdrop open balance-ledger-backdrop" onMouseDown={event => event.target === event.currentTarget && setSelectedCreditAccountId(null)}>
        <div className="modal balance-ledger-modal">
          <div className="modal-header"><h2>Customer balance · {selectedCreditAccount.name}</h2><div className="balance-ledger-header-actions"><button type="button" className="icon-button balance-ledger-print-button no-print" title={`Print ledger for ${selectedCreditAccount.name}`} aria-label={`Print ledger for ${selectedCreditAccount.name}`} onClick={() => window.print()}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 8V3h10v5M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2" /><path d="M7 14h10v7H7zM17 11h.01" /></svg></button><button className="icon-button no-print" aria-label="Close customer ledger" onClick={() => setSelectedCreditAccountId(null)}>×</button></div></div>
          <div className="balance-ledger-body">
            <div className="balance-contact-grid"><div><strong>Address</strong><span>{selectedCreditAccount.address}</span></div><div><strong>Phone</strong><span>{selectedCreditAccount.phone}</span></div><div><strong>Account date</strong><span>{formatDateKey(selectedCreditAccount.createdDate)}</span></div></div>
            <div className="balance-ledger-summary">
              <div><span>Borrowed</span><strong>{formatMoney(selectedCreditAccountTotals.borrowed)}</strong></div>
              <div><span>Interest</span><strong>{formatMoney(selectedCreditAccountTotals.interest)}</strong></div>
              <div><span>Total credited</span><strong>{formatMoney(selectedCreditAccountTotals.credited)}</strong></div>
              <div><span>Paid</span><strong>{formatMoney(selectedCreditAccountTotals.paid)}</strong></div>
              <div><span>Outstanding balance</span><strong>{formatMoney(selectedCreditAccountTotals.balance)}</strong></div>
            </div>
            <section className="ledger-section">
              <div className="ledger-section-heading"><h3>Borrowed items and credit calculations</h3>{selectedCreditEntryIds.length > 0 && <button className="delete-button" onClick={() => deleteCreditEntries(selectedCreditAccount.id, selectedCreditEntryIds)}>Delete selected ({selectedCreditEntryIds.length})</button>}</div>
              <div className="table-wrap"><table className="ledger-table"><thead><tr><th><input className="inventory-checkbox" type="checkbox" aria-label="Select all borrowing entries" checked={allCreditEntriesSelected} disabled={!selectedCreditEntries.length} onChange={() => toggleAllCreditEntries(selectedCreditAccount)} /></th><th>Date</th><th>Item description</th><th>Unit</th><th>Qty</th><th>Unit price</th><th>Line total</th></tr></thead><tbody>
                {(selectedCreditAccount.credits || []).map(credit => <React.Fragment key={credit.id}>
                  {(credit.items || []).map((item, index) => <tr key={`${credit.id}-${index}`}><td></td><td>{formatDateKey(credit.date)}</td><td>{item.description}</td><td>{item.unit || "pieces"}</td><td>{item.quantity}</td><td>{formatMoney(item.unitPrice)}</td><td>{formatMoney(roundCurrency(item.quantity * item.unitPrice))}</td></tr>)}
                  {Number(credit.cashBorrowed || 0) > 0 && <tr key={`${credit.id}-cash`}><td></td><td>{formatDateKey(credit.date)}</td><td>Cash borrowed</td><td>—</td><td>—</td><td>—</td><td>{formatMoney(credit.cashBorrowed)}</td></tr>}
                  <tr className="credit-summary-row"><td><input className="inventory-checkbox" type="checkbox" aria-label={`Select borrowing entry for ${formatDateKey(credit.date)} (${formatMoney(credit.totalCredited ?? credit.principal)})`} checked={selectedCreditEntryIds.includes(credit.id)} onChange={() => toggleCreditEntrySelection(credit.id)} /></td><td colSpan="5">Borrowed {formatMoney(credit.principal)}{Number(credit.cashBorrowed || 0) > 0 ? ` · Cash ${formatMoney(credit.cashBorrowed)}` : ""} · One-time interest ({credit.interestRate}%) {formatMoney(credit.interest)}</td><td className="credit-summary-actions"><strong>Total credited {formatMoney(credit.totalCredited)}</strong><button type="button" className="secondary-button balance-action-icon no-print" title="Edit borrowing entry" aria-label={`Edit borrowing entry for ${formatDateKey(credit.date)}`} onClick={() => openCreditEntry(selectedCreditAccount.id, credit)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 5 4 4M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16z" /><path d="M13 7 17 11" /></svg></button><button type="button" className="delete-button balance-delete-icon no-print" title="Delete borrowing entry" aria-label={`Delete borrowing entry for ${formatDateKey(credit.date)} (${formatMoney(credit.totalCredited ?? credit.principal)})`} onClick={() => deleteCreditEntry(selectedCreditAccount.id, credit)}><TrashIcon /></button></td></tr>
                </React.Fragment>)}
                {!selectedCreditEntries.length && <tr><td colSpan="7" className="report-empty">No borrowing entries in this account.</td></tr>}
              </tbody></table></div>
            </section>
            <section className="ledger-section">
              <h3>Repayment history</h3>
              <div className="table-wrap"><table className="ledger-table"><thead><tr><th>Date</th><th>Amount</th><th>Method</th><th>Reference / note</th><th>Actions</th></tr></thead><tbody>
                {(selectedCreditAccount.payments || []).map(payment => <tr key={payment.id}><td>{formatDateKey(payment.date)}</td><td><strong>{formatMoney(payment.amount)}</strong></td><td>{payment.method === "Others" && payment.otherMethod ? `Others · ${payment.otherMethod}` : payment.method}</td><td>{payment.reference || "—"}</td><td><button type="button" className="secondary-button balance-action-icon no-print" title="Edit payment" aria-label={`Edit payment dated ${formatDateKey(payment.date)}`} onClick={() => openPaymentEdit(selectedCreditAccount, payment)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 5 4 4M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16z" /><path d="M13 7 17 11" /></svg></button></td></tr>)}
                {!selectedCreditAccount.payments?.length && <tr><td colSpan="5" className="report-empty">No payments recorded yet.</td></tr>}
              </tbody></table></div>
            </section>
            <section className="ledger-signature"><h3>Customer signature / picture</h3>{selectedCreditAccount.credits?.slice().reverse().find(credit => credit.signature)?.signature || selectedCreditAccount.signature ? <img src={selectedCreditAccount.credits?.slice().reverse().find(credit => credit.signature)?.signature || selectedCreditAccount.signature} alt={`Signature or picture for ${selectedCreditAccount.name}`} /> : <p>No signature or picture saved.</p>}</section>
          </div>
          <div className="modal-actions"><button className="secondary-button" onClick={() => openCreditEntry(selectedCreditAccount.id)}>Add borrowing</button><button className="primary-button" disabled={selectedCreditAccountTotals.balance <= 0} onClick={() => setPaymentAccountId(selectedCreditAccount.id)}>Record payment</button><button className="secondary-button" onClick={() => setSelectedCreditAccountId(null)}>Done</button></div>
        </div>
      </div>}
      {isAdmin && balanceAccountBeingEdited && <BalanceAccountEditModal account={balanceAccountBeingEdited} onClose={() => setBalanceAccountEditId(null)} onSave={saveBalanceAccountDetails} />}
      {isAdmin && creditEntryOpen && <CreditEntryModal account={creditEntryAccount || null} creditToEdit={creditEntryToEdit} formatMoney={formatMoney} onClose={closeCreditEntry} onSave={saveCreditEntry} />}
      {isAdmin && paymentAccount && <BalancePaymentModal account={paymentAccount} balance={paymentEditBalance} payment={paymentToEdit?.accountId === paymentAccount.id ? paymentToEdit.payment : null} formatMoney={formatMoney} onClose={closeBalancePayment} onSave={saveBalancePayment} />}
      {isAdmin && categoriesOpen && <div className="modal-backdrop open" onMouseDown={event => event.target === event.currentTarget && setCategoriesOpen(false)}><div className="modal categories-modal"><div className="modal-header"><h2>Manage Categories</h2><button className="icon-button" aria-label="Close categories" onClick={() => setCategoriesOpen(false)}>×</button></div><div className="category-manager"><form className="category-add-form" onSubmit={addCategory}><label htmlFor="newCategoryName">Add a category</label><div><input id="newCategoryName" name="name" value={newCategoryName} onChange={event => setNewCategoryName(event.target.value)} maxLength="40" placeholder="e.g. Frozen Foods" required /><button className="primary-button" type="submit">Add</button></div></form><p className="category-manager-hint">Rename categories at any time. Categories with products assigned must be cleared before deleting.</p><div className="category-list">{categories.map(name => { const productCount = products.filter(product => product.category === name).length; return <form className="category-row" key={name} onSubmit={event => renameCategory(event, name)}><label><span>Category name</span><input name="name" defaultValue={name} maxLength="40" required /></label><span className="category-product-count">{productCount} {productCount === 1 ? "product" : "products"}</span><button className="secondary-button" type="submit">Save</button><button className="delete-button" type="button" aria-label={`Delete ${name}`} title={productCount ? "Reassign products before deleting" : "Delete category"} disabled={productCount > 0} onClick={() => deleteCategory(name)}>Delete</button></form>; })}</div></div><div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setCategoriesOpen(false)}>Done</button></div></div></div>}
      {isAdmin && stockProduct && <div className="modal-backdrop open" onMouseDown={event => event.target === event.currentTarget && closeStockEditor()}><form className="modal stock-adjustment-modal" onSubmit={saveStockAdjustment}><div className="modal-header"><h2>{stockEditMode === "add" ? "Add stock" : "Set stock quantity"}</h2><button className="icon-button" type="button" aria-label="Close stock editor" onClick={closeStockEditor}>×</button></div><div className="stock-adjustment-body"><p><strong>{stockProduct.name}</strong><span>Current stock: {stockProduct.stock}</span></p><label>{stockEditMode === "add" ? "Units to add" : "New stock quantity"}<input autoFocus type="number" min={stockEditMode === "add" ? 1 : 0} step="1" value={stockQuantity} onChange={event => setStockQuantity(event.target.value)} required /></label></div><div className="modal-actions"><button type="button" className="secondary-button" onClick={closeStockEditor}>Cancel</button><button type="submit" className="primary-button">{stockEditMode === "add" ? "Add stock" : "Save stock"}</button></div></form></div>}
      {isAdmin && imageProduct && <div className="modal-backdrop open" onMouseDown={event => event.target === event.currentTarget && closeProductImageEditor()}><form className="modal product-image-modal" onSubmit={saveProductImage}><div className="modal-header"><h2>Product image</h2><button className="icon-button" type="button" aria-label="Close image editor" onClick={closeProductImageEditor}>×</button></div><div className="product-image-editor"><div className="product-image-preview">{imageDraft ? <img src={imageDraft} alt={`Preview of ${imageProduct.name}`} /> : <ProductThumbnail product={imageProduct} />}</div><label>Choose an image<input type="file" accept="image/*" onChange={selectProductImage} /></label><p>Images are resized and saved in this browser.</p></div><div className="modal-actions">{imageProduct.image && <button type="button" className="delete-button" onClick={removeProductImage}>Remove image</button>}<button type="button" className="secondary-button" onClick={closeProductImageEditor}>Cancel</button><button type="submit" className="primary-button">Save image</button></div></form></div>}
      {isAdmin && barcodeProduct && <div className="modal-backdrop open barcode-label-backdrop" onMouseDown={event => event.target === event.currentTarget && setBarcodeProduct(null)}><div className="modal barcode-label-modal"><div className="modal-header no-print"><h2>Product Barcode</h2><button className="icon-button" aria-label="Close barcode label" onClick={() => setBarcodeProduct(null)}>×</button></div><div className="barcode-label"><strong>{barcodeProduct.name}</strong><span>SKU: {barcodeProduct.sku}</span><BarcodeGraphic value={barcodeProduct.barcode} /><span>Barcode: {barcodeProduct.barcode}</span></div><div className="modal-actions no-print"><button type="button" className="secondary-button" onClick={() => setBarcodeProduct(null)}>Done</button><button type="button" className="primary-button" onClick={() => window.print()}>Print label</button></div></div></div>}
      {isAdmin && modal && <div className="modal-backdrop open" onMouseDown={e => e.target === e.currentTarget && setModal(false)}><div className="modal"><div className="modal-header"><h2>Add Product</h2><button className="icon-button" onClick={() => setModal(false)}>×</button></div><form onSubmit={addProduct}><div className="form-grid"><label>Product name<input name="name" required /></label><label>SKU<input name="sku" required /></label><label>Barcode (optional)<input name="barcode" maxLength="80" placeholder="Leave blank to use SKU" /></label><label>Image (optional)<input name="image" type="file" accept="image/*" /></label><label>Category<select name="category" required>{categories.map(name => <option key={name}>{name}</option>)}</select></label><label>Unit of Measure<input name="unit" required defaultValue="piece" maxLength="30" placeholder="e.g. piece, sack, kg" /></label><label>Stock<input name="stock" type="number" min="0" defaultValue="20" required /></label><label>Price<input name="price" type="number" min="0" step="0.01" required /></label><label>Cost<input name="cost" type="number" min="0" step="0.01" required /></label></div><div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setModal(false)}>Cancel</button><button type="submit" className="primary-button">Add Product</button></div></form></div></div>}
      {isAdmin && directoryModal && <div className="modal-backdrop open" onMouseDown={event => event.target === event.currentTarget && setDirectoryModal("")}><div className="modal"><div className="modal-header"><h2>Add {directoryModal === "customer" ? "Customer" : "Supplier"}</h2><button className="icon-button" aria-label="Close dialog" onClick={() => setDirectoryModal("")}>×</button></div><form onSubmit={addDirectoryEntry}><div className="form-grid"><label>Name<input name="name" required autoFocus /></label>{directoryModal === "customer" ? <label>Phone<input name="phone" type="tel" /></label> : <label>Contact type<input name="contact" placeholder="e.g. Grocery supplier" required /></label>}<label>Email<input name="email" type="email" required /></label></div><div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setDirectoryModal("")}>Cancel</button><button type="submit" className="primary-button">Save {directoryModal === "customer" ? "Customer" : "Supplier"}</button></div></form></div></div>}
      {isAdmin && deliverySale && <div className="modal-backdrop open" onMouseDown={event => event.target === event.currentTarget && setDeliverySale(null)}><form className="modal delivery-modal" onSubmit={saveSaleDelivery}><div className="modal-header"><h2>{deliverySale.delivery ? "Update customer delivery" : "Schedule customer delivery"}</h2><button className="icon-button" type="button" aria-label="Close delivery form" onClick={() => setDeliverySale(null)}>×</button></div><p className="delivery-order-ref">{deliverySale.id} · {deliverySale.customer}</p><div className="form-grid delivery-form-grid"><label>Recipient name<input name="recipient" defaultValue={deliverySale.delivery?.recipient || (deliverySale.customer && !deliverySale.customer.toLowerCase().startsWith("walk-in") ? deliverySale.customer : "")} required /></label><label>Phone number<input name="phone" type="tel" defaultValue={deliverySale.delivery?.phone || ""} /></label><label>Delivery date<input name="expectedDate" type="date" min={localDateKey(new Date())} defaultValue={deliverySale.delivery?.expectedDate || (() => { const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1); return localDateKey(tomorrow); })()} required /></label><label className="delivery-address-field">Delivery address<input name="address" defaultValue={deliverySale.delivery?.address || ""} required /></label></div><div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setDeliverySale(null)}>Cancel</button><button type="submit" className="primary-button">Save delivery</button></div></form></div>}
      {scannerOpen && <div className="modal-backdrop open" onMouseDown={event => event.target === event.currentTarget && setScannerOpen(false)}><div className="modal scan-modal"><div className="modal-header"><h2>Find product by barcode or SKU</h2><button className="icon-button" aria-label="Close scanner" onClick={() => setScannerOpen(false)}>×</button></div><form onSubmit={scanProduct}><div className="scan-form-body"><p>Scan or enter a product barcode or SKU to add it to the sale.</p><label>Barcode or SKU<input autoFocus value={scannerValue} onChange={event => setScannerValue(event.target.value)} placeholder="e.g. DRK-001" required /></label></div><div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setScannerOpen(false)}>Cancel</button><button type="submit" className="primary-button">Add to sale</button></div></form></div></div>}
      {receipt && receiptOpen && <div className="modal-backdrop open receipt-backdrop" onMouseDown={event => event.target === event.currentTarget && setReceiptOpen(false)}><div className="receipt-modal"><div className="receipt-header"><span>SALE COMPLETE</span><button className="icon-button no-print" aria-label="Close receipt" onClick={() => setReceiptOpen(false)}>×</button></div><div className="receipt-content"><h2>{receipt.storeName}</h2><p>{receipt.id} · {receipt.date}</p><p>Customer: {receipt.customer}</p><div className="receipt-lines">{receipt.lines.map(item => <div key={item.id}><span>{item.name} × {item.quantity}</span><strong>{formatMoney(item.price * item.quantity)}</strong></div>)}</div><div className="receipt-totals"><div><span>Subtotal</span><strong>{formatMoney(receipt.subtotal)}</strong></div>{receipt.discount > 0 && <div><span>Discount</span><strong>−{formatMoney(receipt.discount)}</strong></div>}<div><span>Tax</span><strong>{formatMoney(receipt.tax)}</strong></div><div className="receipt-grand-total"><span>Total</span><strong>{formatMoney(receipt.amount)}</strong></div></div><p className="receipt-payment">Payment method: {receipt.payment}</p><p className="receipt-footer-text">{receipt.receiptFooter}</p></div><div className="receipt-actions no-print"><button className="secondary-button" onClick={() => setReceiptOpen(false)}>Done</button><button className="primary-button" onClick={() => window.print()}>Print receipt</button></div></div></div>}
      {toast && <div className="toast show">{toast}</div>}
    </div>
  );
}

function SalesTable({ sales, formatMoney, onScheduleDelivery, onMarkDelivered }) {
  const canManageDeliveries = Boolean(onScheduleDelivery && onMarkDelivered);
  return <div className="table-wrap"><table><thead><tr><th>Transaction</th><th>Customer</th><th>Items</th><th>Amount</th><th>Payment</th><th>Status</th><th>Time</th>{canManageDeliveries && <><th>Delivery</th><th>Actions</th></>}</tr></thead><tbody>{sales.map(sale => <tr key={sale.id}><td><strong>{sale.id}</strong></td><td>{sale.customer}</td><td>{sale.items}</td><td><strong>{formatMoney(sale.amount)}</strong></td><td>{sale.payment}</td><td><span className="status">{sale.status}</span></td><td>{sale.date}</td>{canManageDeliveries && <>
    <td><div className="sale-delivery-details"><span className={`status ${sale.delivery?.status === "Scheduled" ? "low" : ""}`}>{sale.delivery?.status || "Not scheduled"}</span>{sale.delivery && <><small>{sale.delivery.status === "Delivered" ? `Delivered ${formatDateKey(sale.delivery.deliveredDate)}` : `Due ${formatDateKey(sale.delivery.expectedDate)}`} · {sale.delivery.recipient}</small><small>{sale.delivery.phone || "No phone"} · {sale.delivery.address}</small></>}</div></td>
    <td><div className="sale-delivery-actions">{sale.delivery?.status === "Delivered" ? <span className="received-label">✓ Delivered</span> : <><button className="secondary-button" onClick={() => onScheduleDelivery(sale)}>{sale.delivery ? "Reschedule" : "Schedule delivery"}</button>{sale.delivery?.status === "Scheduled" && <button className="receive-button" onClick={() => onMarkDelivered(sale.id)}>Mark delivered</button>}</>}</div></td>
  </>}</tr>)}</tbody></table></div>;
}

export default App;
