const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
    product_id: { type: String, required: true },
    farmer_id: { type: String, required: true, index: true },
    farmer_name: String,
    farmer_phone: String,
    name_tamil: { type: String, required: true },
    name_en: String,
    image: String,
    category: String,
    qty_kg: { type: Number, required: true, min: 0.1 },
    unit_price: { type: Number, required: true, min: 0 },
    subtotal: { type: Number, required: true, min: 0 },
    hub_code: String
}, { _id: false });

const orderSchema = new mongoose.Schema({
    order_id: { type: String, required: true, unique: true, index: true },
    consumer_id: { type: String, required: true, index: true },
    consumer_name: { type: String, required: true },
    consumer_phone: String,
    consumer_village: String,
    pickup_hub: { type: String, required: true },
    items: { type: [orderItemSchema], required: true },
    total: { type: Number, required: true, min: 0 },
    payment: {
        method: { type: String, default: 'razorpay_test' },
        payment_id: { type: String, required: true },
        mode: { type: String, default: 'upi' },
        status: { type: String, default: 'paid' }
    },
    status: {
        type: String,
        enum: ['Confirmed', 'Ready at Hub', 'Completed'],
        default: 'Confirmed'
    }
}, {
    timestamps: true,
    collection: 'orders'
});

module.exports = mongoose.model('Order', orderSchema);
