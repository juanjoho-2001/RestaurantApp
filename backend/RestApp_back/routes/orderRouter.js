const express = require('express');
const router = express.Router();
const ItemCollection = require('../models/order'); 
const OrderHistory = require('../models/orderHistory');

// Agregar un nuevo item al carrito de un usuario
router.post('/add-item/:idUser', async (req, res) => {
  try {
    const { idMeal, strMeal, strMealThumb, price, qty } = req.body;
    const { idUser } = req.params;

    // Buscar si ya existe un documento para ese usuario
    let userCart = await ItemCollection.findOne({ idUser });

    if (!userCart) {
      // Si no existe, crear uno nuevo con el primer item
      userCart = new ItemCollection({
        idUser,
        items: [{ idMeal, strMeal, strMealThumb, price, qty }],
        status: 'pending'
      });
    } else {
      // Si ya existe, agregar el nuevo item al array
      userCart.items.push({ idMeal, strMeal, strMealThumb, price, qty });
    }

    await userCart.save();
    res.status(200).json(userCart);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al agregar item', error });
  }
});

// Actualizar la cantidad de un item en el carrito de un usuario
router.put('/update-qty/:idUser/:idMeal', async (req, res) => {
  try {
    const { idUser, idMeal } = req.params;
    const { qty } = req.body;

    // Validación rápida
    if (!qty || qty < 1) {
      return res.status(400).json({ message: 'Cantidad inválida' });
    }

    // Buscar y actualizar el item dentro del array
    const updatedCart = await ItemCollection.findOneAndUpdate(
      { idUser, "items.idMeal": idMeal }, // filtro: usuario + item específico
      { $set: { "items.$.qty": qty } },   // operador $ apunta al item encontrado
      { new: true }                       // devuelve el documento actualizado
    );

    if (!updatedCart) {
      return res.status(404).json({ message: 'Carrito o item no encontrado' });
    }

    res.status(200).json(updatedCart);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al actualizar cantidad', error });
  }
});

// Eliminar un item del carrito de un usuario
router.delete('/remove-item/:idUser/:idMeal', async (req, res) => {
  try {
    const { idUser, idMeal } = req.params;

    const updatedCart = await ItemCollection.findOneAndUpdate(
      { idUser }, // buscamos el carrito del usuario
      { $pull: { items: { idMeal } } }, // quitamos el item con ese idMeal
      { new: true } // devolvemos el documento actualizado
    );

    if (!updatedCart) {
      return res.status(404).json({ message: 'Carrito o item no encontrado' });
    }

    res.status(200).json({
      message: 'Item eliminado correctamente',
      cart: updatedCart
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al eliminar item', error });
  }
});


// Finalizar orden: mover items a historial y vaciar carrito
router.put('/finalize-order/:idUser', async (req, res) => {
  try {
    const { idUser } = req.params;

    // Buscar carrito del usuario
    const userCart = await ItemCollection.findOne({ idUser });
    if (!userCart) {
      return res.status(404).json({ message: 'Carrito no encontrado' });
    }

    // Guardar historial con los items actuales
    const history = new OrderHistory({
      idUser,
      items: userCart.items,
      status: 'completed'
    });
    await history.save();

    // Vaciar carrito y marcar como completado
    userCart.items = [];
    userCart.status = 'completed';
    await userCart.save();

    res.status(200).json({
      message: 'Orden finalizada y guardada en historial',
      history,
      cart: userCart
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al finalizar orden', error });
  }
});

// Obtener historial de órdenes por usuario
router.get('/history/:idUser', async (req, res) => {
  try {
    const { idUser } = req.params;

    // Buscar todas las órdenes finalizadas del usuario
    const history = await OrderHistory.find({ idUser });

    if (!history || history.length === 0) {
      return res.status(404).json({ message: 'No hay historial para este usuario' });
    }

    res.status(200).json(history);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al consultar historial', error });
  }
});

module.exports = router;

