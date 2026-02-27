import { Book } from "./models/book.js";
import { User } from "./models/user.js";
import { Order } from "./models/order.js";
import { v4 as uuid } from "uuid";


const users = new Map();
const books = new Map();
const orders = new Map();

// ---- seed data (similar to DataStore static block) ----

// admin account
const admin = new User({
  id: uuid(),
  name: "Admin",
  gender: "Other",
  age: 30,
  identity: "Admin",
  idNumber: "admin",
  phone: "0000000000",
  email: "admin@example.com",
  password: "admin123"
});
users.set(admin.idNumber, admin);

// a couple of sample books
[
  new Book({
    id: uuid(),
    title: "The Pragmatic Programmer",
    author: "Andrew Hunt & David Thomas",
    price: 59.9,
    stock: 10,
    description: "Classic software engineering book."
  }),
  new Book({
    id: uuid(),
    title: "Clean Code",
    author: "Robert C. Martin",
    price: 49.9,
    stock: 15,
    description: "A Handbook of Agile Software Craftsmanship."
  })
].forEach((b) => books.set(b.id, b));

// ---- user operations ----
export const DataStore = {
  // users
  getUser(idNumber) {
    return users.get(idNumber) || null;
  },

  getAllUsers() {
    return Array.from(users.values());
  },

  addUser(user) {
    users.set(user.idNumber, user);
  },

  updateUser(user) {
    users.set(user.idNumber, user);
  },

  deleteUser(idNumber) {
    users.delete(idNumber);
  },

  // books
  getBook(id) {
    return books.get(id) || null;
  },

  getAllBooks() {
    return Array.from(books.values());
  },

  addBook(book) {
    books.set(book.id, book);
  },

  updateBook(book) {
    books.set(book.id, book);
  },

  deleteBook(id) {
    books.delete(id);
  },

  // orders
  getOrder(id) {
    return orders.get(id) || null;
  },

  getAllOrders() {
    return Array.from(orders.values());
  },

  addOrder(order) {
    orders.set(order.id, order);
  },

  updateOrder(order) {
    orders.set(order.id, order);
  },

  deleteOrder(id) {
    orders.delete(id);
  }
};
