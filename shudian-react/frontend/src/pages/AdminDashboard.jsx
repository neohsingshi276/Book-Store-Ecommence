import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { useNavigate } from "react-router-dom";
import { apiGet, apiPost, apiDelete } from "../api.js";

export default function AdminDashboard() {
  const [activePage, setActivePage] = useState("books"); // "books" | "users"
  const [books, setBooks] = useState([]);
  const [users, setUsers] = useState([]);
  const [editingBook, setEditingBook] = useState(null);
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadBooks();
    loadUsers();
  }, []);

  async function loadBooks() {
    const data = await apiGet("/manage/books");
    if (data.success) setBooks(data.books);
  }

  async function loadUsers() {
    const data = await apiGet("/manage/users");
    if (data.success) setUsers(data.users);
  }

  function handleLogout() {
    logout();
    navigate("/login");
  }

  function startAddBook() {
    setEditingBook({
      id: "",
      title: "",
      author: "",
      price: 0,
      stock: 0,
      description: ""
    });
  }

  function startEditBook(book) {
    setEditingBook({ ...book });
  }

  async function saveBook(e) {
    e.preventDefault();
    const data = await apiPost("/manage/books", editingBook);
    if (data.success) {
      setEditingBook(null);
      loadBooks();
    } else {
      alert(data.message || "Error saving book");
    }
  }

  async function deleteBook(id) {
    if (!window.confirm("Delete this book?")) return;
    const data = await apiDelete(`/manage/books/${id}`);
    if (data.success) loadBooks();
    else alert(data.message || "Error deleting book");
  }

  async function deleteUser(idNumber) {
    if (!window.confirm("Delete this user?")) return;
    const data = await apiDelete(`/manage/users/${idNumber}`);
    if (data.success) loadUsers();
    else alert(data.message || "Error deleting user");
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      {/* sidebar */}
      <nav
        style={{
          width: 250,
          background: "#343a40",
          color: "#fff",
          padding: "1.5rem",
          display: "flex",
          flexDirection: "column"
        }}
      >
        <h5>Admin Dashboard</h5>
        <button
          className="btn btn-link text-start text-white mt-3"
          onClick={() => setActivePage("books")}
        >
          Book Management
        </button>
        <button
          className="btn btn-link text-start text-white"
          onClick={() => setActivePage("users")}
        >
          User Management
        </button>
        <div style={{ marginTop: "auto" }}>
          <button className="btn btn-outline-light w-100" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </nav>

      {/* main */}
      <main style={{ flex: 1, padding: "2rem" }}>
        {activePage === "books" && (
          <>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h2>Book Management</h2>
              <button className="btn btn-primary" onClick={startAddBook}>
                Add New Book
              </button>
            </div>

            <table className="table table-hover">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Author</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {books.map((b) => (
                  <tr key={b.id}>
                    <td>{b.title}</td>
                    <td>{b.author}</td>
                    <td>${b.price.toFixed(2)}</td>
                    <td>{b.stock}</td>
                    <td>
                      <button
                        className="btn btn-sm btn-primary me-2"
                        onClick={() => startEditBook(b)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => deleteBook(b.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {books.length === 0 && (
                  <tr>
                    <td colSpan={5}>No books found.</td>
                  </tr>
                )}
              </tbody>
            </table>

            {editingBook && (
              <div
                style={{
                  position: "fixed",
                  inset: 0,
                  background: "rgba(0,0,0,0.5)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}
              >
                <div
                  style={{
                    background: "#fff",
                    padding: "1.5rem",
                    borderRadius: 8,
                    width: "100%",
                    maxWidth: 500
                  }}
                >
                  <h5>{editingBook.id ? "Edit Book" : "Add Book"}</h5>
                  <form onSubmit={saveBook}>
                    <div className="mb-2">
                      <label>Title</label>
                      <input
                        className="form-control"
                        value={editingBook.title}
                        onChange={(e) =>
                          setEditingBook((bk) => ({
                            ...bk,
                            title: e.target.value
                          }))
                        }
                        required
                      />
                    </div>
                    <div className="mb-2">
                      <label>Author</label>
                      <input
                        className="form-control"
                        value={editingBook.author}
                        onChange={(e) =>
                          setEditingBook((bk) => ({
                            ...bk,
                            author: e.target.value
                          }))
                        }
                      />
                    </div>
                    <div className="mb-2">
                      <label>Price</label>
                      <input
                        type="number"
                        step="0.01"
                        className="form-control"
                        value={editingBook.price}
                        onChange={(e) =>
                          setEditingBook((bk) => ({
                            ...bk,
                            price: parseFloat(e.target.value)
                          }))
                        }
                      />
                    </div>
                    <div className="mb-2">
                      <label>Stock</label>
                      <input
                        type="number"
                        className="form-control"
                        value={editingBook.stock}
                        onChange={(e) =>
                          setEditingBook((bk) => ({
                            ...bk,
                            stock: parseInt(e.target.value || "0", 10)
                          }))
                        }
                      />
                    </div>
                    <div className="mb-2">
                      <label>Description</label>
                      <textarea
                        className="form-control"
                        value={editingBook.description}
                        onChange={(e) =>
                          setEditingBook((bk) => ({
                            ...bk,
                            description: e.target.value
                          }))
                        }
                      />
                    </div>
                    <div className="mt-3 d-flex justify-content-end">
                      <button
                        type="button"
                        className="btn btn-secondary me-2"
                        onClick={() => setEditingBook(null)}
                      >
                        Cancel
                      </button>
                      <button type="submit" className="btn btn-primary">
                        Save
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </>
        )}

        {activePage === "users" && (
          <>
            <h2>User Management</h2>
            <table className="table table-hover mt-3">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>ID Number</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Identity</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>{u.name}</td>
                    <td>{u.idNumber}</td>
                    <td>{u.phone}</td>
                    <td>{u.email}</td>
                    <td>{u.identity}</td>
                    <td>
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => deleteUser(u.idNumber)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr>
                    <td colSpan={6}>No users found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </>
        )}
      </main>
    </div>
  );
}
