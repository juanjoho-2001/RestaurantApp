const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    idmeal: {type: String, required: true},
    strMeal: {type: String, required: true},
    strMealThumb: {type: String, required: true},
    price: {type: Number, required:true},
    qty:{type: Number, required:true}
});

module.exports = mongoose.model('order', orderSchema);