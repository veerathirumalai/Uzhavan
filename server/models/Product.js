const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    farmer_id: {
        type: String,
        required: true,
        trim: true,
        index: true
    },
    name_tamil: {
        type: String,
        required: true,
        trim: true
    },
    name_en: {
        type: String,
        trim: true
    },
    category: {
        type: String,
        required: true,
        trim: true
    },
    price_per_kg: {
        type: Number,
        required: true,
        min: 0
    },
    stock_kg: {
        type: Number,
        required: true,
        min: 0
    },
    image: { type: String, maxlength: 1500000, match: /^data:image\// },
    discount_percent: { type: Number, default: 0, min: 0, max: 70 },
    hub_code: { type: String, index: true },
    farmer_name: String,
    village: String,
    harvest_date: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true,
    collection: 'products',
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

productSchema.virtual('product_id').get(function () {
    return this._id.toString();
});

module.exports = mongoose.model('Product', productSchema);
