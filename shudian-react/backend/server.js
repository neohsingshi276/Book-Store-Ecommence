import express from "express";
import cors from "cors";
import { DataStore } from "./datastore.js";
import { Book } from "./models/book.js";
import { User } from "./models/user.js";
import { Order } from "./models/order.js";
import { v4 as uuid } from "uuid";



const app = express();
const PORT = 4000;

// middlewares
app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ----------------- AUTH (LoginServlet, RegisterServlet) -----------------

app.post("/api/login", (req, res) => {
  const { idNumber, password } = req.body;

  if (!idNumber || !password) {
    return res.json({ success: false, message: "Missing credentials" });
  }

  const user = DataStore.getUser(idNumber);
  if (!user || user.password !== password) {
    return res.json({ success: false, message: "Invalid ID number or password" });
  }

  // in original: stored in HttpSession. Here: frontend will store user.
  const redirect = user.identity === "Admin" ? "/admin" : "/user";

  res.json({
    success: true,
    message: "Login successful",
    user,
    redirect
  });
});

app.post("/api/register", (req, res) => {
  try {
    const { name, gender, age, identity, idNumber, phone, email, password } =
      req.body;

    if (DataStore.getUser(idNumber)) {
      return res.json({
        success: false,
        message: "ID Number already registered"
      });
    }

    const user = new User({
      id: uuid(),
      name,
      gender,
      age: parseInt(age, 10),
      identity: identity || "User",
      idNumber,
      phone,
      email,
      password
    });

    DataStore.addUser(user);

    res.json({
      success: true,
      message: "Registration successful",
      user
    });
  } catch (e) {
    res.json({ success: false, message: "Invalid registration data" });
  }
});

// ----------------- USER PROFILE (UserServlet) -----------------

// get current user profile by idNumber (frontend passes idNumber)
app.get("/api/profile/:idNumber", (req, res) => {
  const { idNumber } = req.params;
  const user = DataStore.getUser(idNumber);
  if (!user) {
    return res.json({ success: false, message: "User not found" });
  }
  res.json({ success: true, user });
});

app.put("/api/profile/:idNumber", (req, res) => {
  const { idNumber } = req.params;
  const existing = DataStore.getUser(idNumber);
  if (!existing) {
    return res.json({ success: false, message: "User not found" });
  }

  const {
    name = existing.name,
    gender = existing.gender,
    age = existing.age,
    phone = existing.phone,
    email = existing.email,
    password
  } = req.body;

  const updated = new User({
    ...existing,
    name,
    gender,
    age: parseInt(age, 10),
    phone,
    email,
    password: password && password.length > 0 ? password : existing.password
  });

  DataStore.updateUser(updated);
  res.json({ success: true, user: updated });
});

// ----------------- BOOKS (BookServlet) -----------------

app.get("/api/books", (req, res) => {
  const books = DataStore.getAllBooks();
  res.json({ success: true, books });
});

// donate book (similar to BookDonationServlet / /api/books/donate)
app.post("/api/books/donate", (req, res) => {
  const { title, author, price, stock, description } = req.body;
  const book = new Book({
    id: uuid(),
    title,
    author,
    price: parseFloat(price || "0"),
    stock: parseInt(stock || "1", 10),
    description: description || ""
  });
  DataStore.addBook(book);
  res.json({ success: true, book });
});

// checkout (similar to CheckoutServlet)
app.post("/api/checkout", (req, res) => {
  const { idNumber, items } = req.body; // items: [{ id, quantity }]
  const user = DataStore.getUser(idNumber);

  if (!user) {
    return res.json({ success: false, message: "User not found" });
  }

  if (!Array.isArray(items) || items.length === 0) {
    return res.json({ success: false, message: "Cart is empty" });
  }

  let total = 0;
  const orderItems = [];

  for (const item of items) {
    const book = DataStore.getBook(item.id);
    if (!book) {
      return res.json({ success: false, message: "Book not found" });
    }
    if (book.stock < item.quantity) {
      return res.json({
        success: false,
        message: `Not enough stock for ${book.title}`
      });
    }
    book.stock -= item.quantity;
    DataStore.updateBook(book);
    total += book.price * item.quantity;
    orderItems.push({
      bookId: book.id,
      quantity: item.quantity,
      price: book.price
    });
  }

  const order = new Order({
    id: uuid(),
    userId: user.id,
    items: orderItems,
    totalAmount: total
  });

  DataStore.addOrder(order);

  res.json({
    success: true,
    message: "Checkout successful",
    order
  });
});

// ----------------- ADMIN MANAGEMENT (BookManagementServlet, UserManagementServlet) -----------------

// books for admin manage
app.get("/api/manage/books", (req, res) => {
  const books = DataStore.getAllBooks();
  res.json({ success: true, books });
});

app.post("/api/manage/books", (req, res) => {
  const { id, title, author, price, stock, description } = req.body;
  const book = new Book({
    id: id || uuid(),
    title,
    author,
    price: parseFloat(price || "0"),
    stock: parseInt(stock || "0", 10),
    description
  });
  DataStore.updateBook(book);
  res.json({ success: true, book });
});

app.delete("/api/manage/books/:id", (req, res) => {
  const { id } = req.params;
  const book = DataStore.getBook(id);
  if (!book) {
    return res.json({ success: false, message: "Book not found" });
  }
  DataStore.deleteBook(id);
  res.json({ success: true });
});

// users for admin
app.get("/api/manage/users", (req, res) => {
  const list = DataStore.getAllUsers();
  res.json({ success: true, users: list });
});

app.delete("/api/manage/users/:idNumber", (req, res) => {
  const { idNumber } = req.params;
  const user = DataStore.getUser(idNumber);
  if (!user) {
    return res.json({ success: false, message: "User not found" });
  }
  DataStore.deleteUser(idNumber);
  res.json({ success: true });
});

// -------------------------------------------------------------------------

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
