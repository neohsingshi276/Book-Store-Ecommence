import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { useNavigate } from "react-router-dom";
import { apiGet, apiPost, apiPut } from "../api.js";

export default function UserDashboard() {
  const [activePage, setActivePage] = useState("browse"); // browse | cart | profile | donate
  const [books, setBooks] = useState([]);
  const [cart, setCart] = useState([]);
  const [profile, setProfile] = useState(null);
  const [donateForm, setDonateForm] = useState({
    title: "",
    author: "",
    price: "",
    stock: "",
    description: ""
  });
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadBooks();
  }, []);

  async function loadBooks() {
    const data = await apiGet("/books");
    if (data.success && Array.isArray(data.books)) setBooks(data.books);
  }

  async function loadProfile() {
    if (!user) return;
    const data = await apiGet(`/profile/${user.idNumber}`);
    if (data.success) setProfile(data.user);
  }

  function handleLogout() {
    logout();
    navigate("/login");
  }

  function addToCart(book) {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === book.id);
      if (existing) {
        return prev.map((i) =>
          i.id === book.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { ...book, quantity: 1 }];
    });
    setActivePage("cart");
  }

  function updateQuantity(id, quantity) {
    setCart((prev) =>
      prev
        .map((i) =>
          i.id === id ? { ...i, quantity: Math.max(1, Number(quantity) || 1) } : i
        )
        .filter((i) => i.quantity > 0)
    );
  }

  function removeFromCart(id) {
    setCart((prev) => prev.filter((i) => i.id !== id));
  }

  const cartTotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  async function checkout() {
    if (!user) {
      alert("Please login again");
      return;
    }
    if (cart.length === 0) {
      alert("Your cart is empty");
      return;
    }
    const items = cart.map((c) => ({ id: c.id, quantity: c.quantity }));
    const data = await apiPost("/checkout", {
      idNumber: user.idNumber,
      items
    });
    if (data.success) {
      alert("Checkout successful!");
      setCart([]);
      loadBooks(); // refresh stock
    } else {
      alert(data.message || "Checkout failed");
    }
  }

  async function saveProfile(e) {
    e.preventDefault();
    const data = await apiPut(`/profile/${user.idNumber}`, profile);
    if (data.success) {
      alert("Profile updated");
      setProfile(data.user);
    } else {
      alert(data.message || "Error updating profile");
    }
  }

  async function submitDonation(e) {
    e.preventDefault();
    const data = await apiPost("/books/donate", donateForm);
    if (data.success) {
      alert("Thank you for your donation!");
      setDonateForm({
        title: "",
        author: "",
        price: "",
        stock: "",
        description: ""
      });
      setActivePage("browse");
      loadBooks();
    } else {
      alert(data.message || "Error donating book");
    }
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      {/* sidebar */}
      <nav
        style={{
          width: 220,
          background: "#343a40",
          color: "#fff",
          padding: "1.5rem",
          display: "flex",
          flexDirection: "column"
        }}
      >
        <h5>User Dashboard</h5>
        <button
          className="btn btn-link text-start text-white mt-3"
          onClick={() => setActivePage("browse")}
        >
          Browse Books
        </button>
        <button
          className="btn btn-link text-start text-white"
          onClick={() => setActivePage("cart")}
        >
          Shopping Cart{" "}
          {cart.length > 0 && (
            <span
              style={{
                marginLeft: 8,
                background: "#ffc107",
                color: "#000",
                borderRadius: "999px",
                padding: "0 8px",
                fontSize: 12
              }}
            >
              {cart.length}
            </span>
          )}
        </button>
        <button
          className="btn btn-link text-start text-white"
          onClick={() => {
            setActivePage("profile");
            loadProfile();
          }}
        >
          My Profile
        </button>
        <button
          className="btn btn-link text-start text-white"
          onClick={() => setActivePage("donate")}
        >
          Donate Books
        </button>
        <div style={{ marginTop: "auto" }}>
          <button className="btn btn-outline-light w-100" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </nav>

      {/* main */}
      <main style={{ flex: 1, padding: "2rem" }}>
        {activePage === "browse" && (
          <>
            <h2 className="mb-4">Available Books</h2>
            <div className="row g-4">
              {books.map((b) => (
                <div className="col-md-4" key={b.id}>
                  <div className="card h-100">
                    <div className="card-body d-flex flex-column">
                      <h5 className="card-title">{b.title}</h5>
                      <h6 className="card-subtitle text-muted mb-2">
                        {b.author}
                      </h6>
                      <p className="card-text flex-grow-1">
                        {b.description || "No description"}
                      </p>
                      <div className="d-flex justify-content-between align-items-center">
                        <span>${b.price.toFixed(2)}</span>
                        <span className="text-muted">Stock: {b.stock}</span>
                      </div>
                      <button
                        className="btn btn-primary mt-3"
                        disabled={b.stock <= 0}
                        onClick={() => addToCart(b)}
                      >
                        {b.stock > 0 ? "Add to Cart" : "Out of Stock"}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {books.length === 0 && <p>No books found.</p>}
            </div>
          </>
        )}

        {activePage === "cart" && (
          <>
            <h2 className="mb-4">Shopping Cart</h2>
            {cart.length === 0 ? (
              <p>Your cart is empty.</p>
            ) : (
              <>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Book</th>
                      <th>Price</th>
                      <th>Qty</th>
                      <th>Subtotal</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {cart.map((item) => (
                      <tr key={item.id}>
                        <td>{item.title}</td>
                        <td>${item.price.toFixed(2)}</td>
                        <td style={{ maxWidth: 80 }}>
                          <input
                            type="number"
                            className="form-control"
                            value={item.quantity}
                            min={1}
                            onChange={(e) =>
                              updateQuantity(item.id, e.target.value)
                            }
                          />
                        </td>
                        <td>${(item.price * item.quantity).toFixed(2)}</td>
                        <td>
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => removeFromCart(item.id)}
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="d-flex justify-content-between align-items-center">
                  <h4>Total: ${cartTotal.toFixed(2)}</h4>
                  <button className="btn btn-success" onClick={checkout}>
                    Checkout
                  </button>
                </div>
              </>
            )}
          </>
        )}

        {activePage === "profile" && profile && (
          <>
            <h2 className="mb-4">My Profile</h2>
            <form onSubmit={saveProfile} className="col-md-6">
              <div className="mb-3">
                <label>Name</label>
                <input
                  className="form-control"
                  value={profile.name}
                  onChange={(e) =>
                    setProfile((p) => ({ ...p, name: e.target.value }))
                  }
                  required
                />
              </div>
              <div className="mb-3">
                <label>Gender</label>
                <select
                  className="form-select"
                  value={profile.gender}
                  onChange={(e) =>
                    setProfile((p) => ({ ...p, gender: e.target.value }))
                  }
                >
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
              </div>
              <div className="mb-3">
                <label>Age</label>
                <input
                  type="number"
                  className="form-control"
                  value={profile.age}
                  onChange={(e) =>
                    setProfile((p) => ({
                      ...p,
                      age: parseInt(e.target.value || "0", 10)
                    }))
                  }
                />
              </div>
              <div className="mb-3">
                <label>Phone</label>
                <input
                  className="form-control"
                  value={profile.phone}
                  onChange={(e) =>
                    setProfile((p) => ({ ...p, phone: e.target.value }))
                  }
                />
              </div>
              <div className="mb-3">
                <label>Email</label>
                <input
                  type="email"
                  className="form-control"
                  value={profile.email}
                  onChange={(e) =>
                    setProfile((p) => ({ ...p, email: e.target.value }))
                  }
                />
              </div>
              <div className="mb-3">
                <label>New Password (leave blank to keep current)</label>
                <input
                  type="password"
                  className="form-control"
                  onChange={(e) =>
                    setProfile((p) => ({ ...p, password: e.target.value }))
                  }
                />
              </div>
              <button className="btn btn-primary" type="submit">
                Save Profile
              </button>
            </form>
          </>
        )}

        {activePage === "donate" && (
          <>
            <h2 className="mb-4">Donate Books</h2>
            <form className="col-md-6" onSubmit={submitDonation}>
              <div className="mb-3">
                <label>Book Title</label>
                <input
                  className="form-control"
                  value={donateForm.title}
                  onChange={(e) =>
                    setDonateForm((f) => ({ ...f, title: e.target.value }))
                  }
                  required
                />
              </div>
              <div className="mb-3">
                <label>Author</label>
                <input
                  className="form-control"
                  value={donateForm.author}
                  onChange={(e) =>
                    setDonateForm((f) => ({ ...f, author: e.target.value }))
                  }
                />
              </div>
              <div className="mb-3">
                <label>Suggested Price</label>
                <input
                  type="number"
                  step="0.01"
                  className="form-control"
                  value={donateForm.price}
                  onChange={(e) =>
                    setDonateForm((f) => ({ ...f, price: e.target.value }))
                  }
                />
              </div>
              <div className="mb-3">
                <label>Quantity</label>
                <input
                  type="number"
                  className="form-control"
                  value={donateForm.stock}
                  onChange={(e) =>
                    setDonateForm((f) => ({ ...f, stock: e.target.value }))
                  }
                />
              </div>
              <div className="mb-3">
                <label>Description</label>
                <textarea
                  className="form-control"
                  value={donateForm.description}
                  onChange={(e) =>
                    setDonateForm((f) => ({
                      ...f,
                      description: e.target.value
                    }))
                  }
                />
              </div>
              <button className="btn btn-primary" type="submit">
                Submit Donation
              </button>
            </form>
          </>
        )}
      </main>
    </div>
  );
}
