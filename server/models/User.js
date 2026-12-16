const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    age: {
        type: Number,
        required: true,
        min: 1,
        max: 120
    },
    gender: {
        type: String,
        required: true,
        enum: ['male', 'female', 'other']
    },
    village: {
        type: String,
        required: true,
        trim: true
    },
    hubNumber: {
        type: String,
        required: true,
        trim: true
    },
    phone: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        match: /^\d{10}$/
    },
    role: {
        type: String,
        required: true,
        enum: ['farmer', 'consumer']
    }
}, {
    timestamps: true,
    collection: 'users'
});

module.exports = mongoose.model('User', userSchema);
