const mongoose = require('mongoose');

//Sub Esquema
const itemSchema = new mongoose.Schema({
    idMeal: {type: String, required: true},
    strMeal: {type: String, required: true},
    strMealThumb: {type: String, required: true},
    price: {type: Number, required:true},
    qty:{type: Number, required:true}
});

//
const itemsSchema = new mongoose.Schema({
  idUser: { type: String, required: true },
  items: [itemSchema],   // aquí declaras el array de items
  status: { type: String, default: 'pending' } // ejemplo de campo extra
}, { timestamps: true });
module.exports = mongoose.model('ItemCollection', itemsSchema);