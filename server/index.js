require('dotenv').config();

const express = require('express');
const cors = require('cors');
const connectDatabase = require('./config/db');
const User = require('./models/User');
const Product = require('./models/Product');

const app = express();
const otpStore = new Map();
const port = Number(process.env.PORT) || 5000;

app.use(cors());
app.use(express.json());

app.post('/register', async (req, res) => {
    const { name, age, gender, village, hubNumber, phone, role } = req.body;

    try {
        const user = await User.create({ name, age, gender, village, hubNumber, phone, role });
        return res.status(201).json({ status: 'Success', id: user.id });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ status: 'Error', message: 'Phone number already registered' });
        }
        if (error.name === 'ValidationError') {
            return res.status(400).json({ status: 'Error', message: error.message });
        }
        console.error('Registration error:', error);
        return res.status(500).json({ status: 'Error', message: 'Unable to register user' });
    }
});

app.post('/send-otp', async (req, res) => {
    try {
        const user = await User.findOne({ phone: req.body.phone });
        if (!user) {
            return res.status(404).json({ status: 'Error', message: 'User not found' });
        }

        const otp = '1234';
        otpStore.set(user.phone, otp);
        console.log(`[TESTING] OTP for ${user.phone} is ${otp}`);
        return res.json({ status: 'Success' });
    } catch (error) {
        console.error('Send OTP error:', error);
        return res.status(500).json({ status: 'Error', message: 'Database error' });
    }
});

app.post('/verify-otp', async (req, res) => {
    const { phone, otp } = req.body;

    if (otpStore.get(phone) !== String(otp)) {
        return res.status(400).json({ status: 'Error', message: 'Invalid OTP' });
    }

    try {
        const user = await User.findOne({ phone });
        if (!user) {
            otpStore.delete(phone);
            return res.status(404).json({ status: 'Error', message: 'User not found' });
        }

        otpStore.delete(phone);
        return res.json({
            status: 'Success',
            id: user.id,
            name: user.name,
            age: user.age,
            gender: user.gender,
            village: user.village,
            hubNumber: user.hubNumber,
            role: user.role
        });
    } catch (error) {
        console.error('Verify OTP error:', error);
        return res.status(500).json({ status: 'Error', message: 'Database error' });
    }
});

app.get('/api/products/:farmerId', async (req, res) => {
    try {
        const products = await Product.find({ farmer_id: req.params.farmerId }).sort({ createdAt: -1 });
        return res.json(products);
    } catch (error) {
        console.error('Fetch products error:', error);
        return res.status(500).json({ message: 'Unable to fetch products' });
    }
});

app.post('/api/products', async (req, res) => {
    try {
        const product = await Product.create(req.body);
        return res.status(201).json(product);
    } catch (error) {
        if (error.name === 'ValidationError') {
            return res.status(400).json({ message: error.message });
        }
        console.error('Create product error:', error);
        return res.status(500).json({ message: 'Unable to create product' });
    }
});

async function startServer() {
    try {
        await connectDatabase();
        await Promise.all([User.init(), Product.init()]);
        app.listen(port, () => {
            console.log(`Uzhavan Direct Server running on port ${port}`);
        });
    } catch (error) {
        console.error('Unable to start backend:', error);
        process.exitCode = 1;
    }
}

startServer();
