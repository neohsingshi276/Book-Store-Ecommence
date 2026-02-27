export class Order {
  constructor({ id, userId, items, totalAmount, createdAt }) {
    this.id = id;
    this.userId = userId;
    this.items = items;
    this.totalAmount = totalAmount;
    this.createdAt = createdAt || new Date().toISOString();
  }
}
