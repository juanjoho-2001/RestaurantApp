const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
  idMeal: { type: String, required: true },
  strMeal: { type: String, required: true },
  strMealThumb: { type: String, required: true },
  price: { type: Number, required: true },
  qty: { type: Number, required: true }
});

// Esquema principal para historial de órdenes
const orderHistorySchema = new mongoose.Schema({
  idUser: { type: String, required: true },
  items: [itemSchema], // array de items
  status: { type: String, default: 'completed' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('OrderHistory', orderHistorySchema);
