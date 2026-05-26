const express = require('express');
const router = express.Router();
const ItemCollection = require('../models/order');




router.get('/history/:idUser', async (req, res) => {
    try {
        const { idUser } = req.params;

        const orders = await OrderHistory.find({ idUser }).sort({ completedAt: -1 });

        if (!orders || orders.length === 0) {
            return res.status(404).json({ message: 'No hay órdenes finalizadas para este usuario' });
        }

        res.status(200).json({
            message: 'Órdenes finalizadas encontradas',
            orders
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error al obtener historial de órdenes', error });
    }
});

module.exports = router;
