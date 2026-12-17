require('dotenv').config();

const express = require('express');
const cors = require('cors');
const connectDatabase = require('./config/db');
const User = require('./models/User');
const Product = require('./models/Product');
const Order = require('./models/Order');
const { assignHub, nearbyHubs, distanceKm, getHubMeta, listHubs, hubOf, DEFAULT_HUB } = require('./hubs');

const app = express();
const otpStore = new Map();
const port = Number(process.env.PORT) || 5000;

app.use(cors());
app.use(express.json({ limit: '2mb' }));

app.get('/api/hubs', (req, res) => {
    const requested = req.query.hub ? String(req.query.hub).trim().toUpperCase() : null;
    if (requested) {
        const meta = getHubMeta(requested);
        if (!meta) return res.status(404).json({ message: 'Hub not found' });
        return res.json(meta);
    }
    return res.json(listHubs());
});

app.post('/register', async (req, res) => {
    const { name, age, gender, village, phone, role } = req.body;
    const hubNumber = assignHub(village);
    if (hubNumber === DEFAULT_HUB) {
        return res.status(422).json({ status: 'Error', message: 'No hub near this town yet' });
    }

    try {
        const user = await User.create({ name, age, gender, village, hubNumber, phone, role });
        return res.status(201).json({ status: 'Success', id: user.id, hubNumber });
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
            phone: user.phone,
            hubNumber: hubOf(user),
            role: user.role
        });
    } catch (error) {
        console.error('Verify OTP error:', error);
        return res.status(500).json({ status: 'Error', message: 'Database error' });
    }
});

app.get('/api/products', async (req, res) => {
    try {
        const consumerHub = String(req.query.hub || '').trim().toUpperCase();
        const allowedHubs = nearbyHubs(consumerHub);
        if (!allowedHubs.length) {
            return res.json([]);
        }

        const filterHub = req.query.hubFilter ? String(req.query.hubFilter).trim().toUpperCase() : 'ALL';
        const targetHubs = filterHub && filterHub !== 'ALL' && allowedHubs.includes(filterHub) ? [filterHub] : allowedHubs;

        const farmers = await User.find({ role: 'farmer' });
        const byId = new Map(farmers.map((f) => [String(f._id), f]));

        // Strict district/region filtering: only return products from hubs in the consumer's region
        const products = await Product.find({ stock_kg: { $gt: 0 } }).sort({ createdAt: -1 });

        const list = products
            .map((p) => {
                const f = byId.get(String(p.farmer_id));
                const hubCode = f ? hubOf(f) : String(p.hub_code || DEFAULT_HUB).trim().toUpperCase();
                if (!targetHubs.includes(hubCode)) return null;

                const hubMeta = getHubMeta(hubCode);
                const isOwnHub = hubCode === consumerHub;
                return {
                    ...p.toJSON(),
                    hub_code: hubCode,
                    hub_name_en: hubMeta?.name_en || hubCode,
                    hub_name_ta: hubMeta?.name_ta || hubCode,
                    distance_km: distanceKm(consumerHub, hubCode),
                    is_own_hub: isOwnHub,
                    is_nearby_hub: true,
                    farmer_name: f?.name || p.farmer_name || 'Uzhavan Farmer',
                    farmer_phone: f?.phone || null,
                    village: f?.village || p.village || hubCode,
                };
            })
            .filter(Boolean);

        return res.json(list.sort((x, y) => Number(y.is_own_hub) - Number(x.is_own_hub)));
    } catch (error) {
        console.error('Fetch market error:', error);
        return res.status(500).json({ message: 'Unable to fetch products' });
    }
});

// Farmer profile with contact phone for direct customer inquiries
app.get('/api/farmers/:id', async (req, res) => {
    try {
        const u = await User.findById(req.params.id);
        if (!u || u.role !== 'farmer') return res.status(404).json({ message: 'Farmer not found' });
        const hubCode = hubOf(u);
        const hubMeta = getHubMeta(hubCode);
        const products = await Product.find({ farmer_id: u.id, stock_kg: { $gt: 0 } });
        return res.json({
            id: u.id,
            name: u.name,
            phone: u.phone,
            village: u.village,
            hubNumber: hubCode,
            hub_name_en: hubMeta?.name_en || hubCode,
            hub_name_ta: hubMeta?.name_ta || hubCode,
            since: u.createdAt,
            products
        });
    } catch {
        return res.status(404).json({ message: 'Farmer not found' });
    }
});

// Farmer sets an offer on unsold stock
app.patch('/api/products/:id/discount', async (req, res) => {
    try {
        const product = await Product.findOneAndUpdate(
            { _id: req.params.id, farmer_id: req.body.farmer_id },
            { discount_percent: req.body.discount_percent },
            { returnDocument: 'after', runValidators: true });
        return product ? res.json(product) : res.status(404).json({ message: 'Product not found' });
    } catch {
        return res.status(400).json({ message: 'Unable to set offer' });
    }
});

// Farmer updates product fields including image, price, stock, category
app.patch('/api/products/:id', async (req, res) => {
    try {
        const { farmer_id, name_tamil, name_en, category, price_per_kg, stock_kg, image, discount_percent, harvest_date } = req.body;
        const update = {};
        if (name_tamil !== undefined) update.name_tamil = name_tamil;
        if (name_en !== undefined) update.name_en = name_en;
        if (category !== undefined) update.category = category;
        if (price_per_kg !== undefined) update.price_per_kg = price_per_kg;
        if (stock_kg !== undefined) update.stock_kg = stock_kg;
        if (discount_percent !== undefined) update.discount_percent = discount_percent;
        if (harvest_date !== undefined) update.harvest_date = harvest_date;
        const unset = {};
        if (image === null) {
            unset.image = '';
        } else if (image !== undefined) {
            update.image = image;
        }

        const mongoOp = Object.keys(unset).length ? { $set: update, $unset: unset } : { $set: update };
        const product = await Product.findOneAndUpdate(
            { _id: req.params.id, farmer_id },
            mongoOp,
            { returnDocument: 'after', runValidators: true }
        );
        return product ? res.json(product) : res.status(404).json({ message: 'Product not found' });
    } catch (error) {
        if (error.name === 'ValidationError') {
            return res.status(400).json({ message: error.message });
        }
        return res.status(400).json({ message: 'Unable to update product' });
    }
});

// Farmer deletes a product
app.delete('/api/products/:id', async (req, res) => {
    try {
        const farmerId = req.body?.farmer_id || req.query.farmer_id;
        const product = await Product.findOneAndDelete({ _id: req.params.id, farmer_id: farmerId });
        return product ? res.json({ status: 'Deleted', id: req.params.id }) : res.status(404).json({ message: 'Product not found' });
    } catch {
        return res.status(400).json({ message: 'Unable to delete product' });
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
        const farmer = await User.findById(req.body.farmer_id);
        if (!farmer || farmer.role !== 'farmer') {
            return res.status(400).json({ message: 'Farmer not found' });
        }
        const payload = { ...req.body };
        if (!payload.image) delete payload.image;
        const hubCode = hubOf(farmer);
        const product = await Product.create({
            ...payload,
            hub_code: hubCode,
            farmer_name: farmer.name,
            village: farmer.village
        });
        return res.status(201).json(product);
    } catch (error) {
        if (error.name === 'ValidationError') {
            return res.status(400).json({ message: error.message });
        }
        console.error('Create product error:', error);
        return res.status(500).json({ message: 'Unable to create product' });
    }
});

// Place paid order (Razorpay test payment), decrement stock, and persist order per farmer & customer
app.post('/api/orders', async (req, res) => {
    try {
        const { consumer_id, items, payment } = req.body;
        const consumer = await User.findById(consumer_id);
        if (!consumer || consumer.role !== 'consumer') {
            return res.status(400).json({ message: 'Consumer not found' });
        }
        if (!Array.isArray(items) || !items.length) {
            return res.status(400).json({ message: 'Cart is empty' });
        }

        const consumerHub = hubOf(consumer);
        const allowedHubs = nearbyHubs(consumerHub);
        const orderItems = [];
        const decrements = [];
        let total = 0;

        for (const item of items) {
            const product = await Product.findById(item.product_id);
            const qty = Number(item.qty);
            if (!product || !(qty > 0)) {
                return res.status(400).json({ message: 'Invalid cart item' });
            }
            const farmer = await User.findById(product.farmer_id);
            const itemHub = farmer ? hubOf(farmer) : String(product.hub_code || '').trim().toUpperCase();
            if (!allowedHubs.includes(itemHub)) {
                return res.status(422).json({ message: 'Item is outside your regional hub network' });
            }
            if (product.stock_kg < qty) {
                return res.status(409).json({ message: `Insufficient stock for ${product.name_tamil}` });
            }
            const unitPrice = Math.round(product.price_per_kg * (100 - (product.discount_percent || 0))) / 100;
            const subtotal = Math.round(unitPrice * qty * 100) / 100;
            total += subtotal;

            orderItems.push({
                product_id: product.id,
                farmer_id: String(product.farmer_id),
                farmer_name: farmer?.name || product.farmer_name || 'Uzhavan Farmer',
                farmer_phone: farmer?.phone || '',
                name_tamil: product.name_tamil,
                name_en: product.name_en,
                image: product.image,
                category: product.category,
                qty_kg: qty,
                unit_price: unitPrice,
                subtotal,
                hub_code: farmer ? hubOf(farmer) : product.hub_code,
            });
            decrements.push({ product, qty });
        }

        for (const { product, qty } of decrements) {
            product.stock_kg = Math.round((product.stock_kg - qty) * 100) / 100;
            await product.save();
        }

        const orderId = `UZH-${Date.now().toString(36).toUpperCase()}`;
        const paymentId = payment?.payment_id || `pay_test_${Date.now().toString(36)}`;
        const order = await Order.create({
            order_id: orderId,
            consumer_id: consumer.id,
            consumer_name: consumer.name,
            consumer_phone: consumer.phone,
            consumer_village: consumer.village,
            pickup_hub: consumerHub,
            items: orderItems,
            total: Math.round(total * 100) / 100,
            payment: {
                method: 'razorpay_test',
                payment_id: paymentId,
                mode: payment?.mode || 'upi',
                status: 'paid',
            },
            status: 'Confirmed',
        });

        return res.status(201).json({
            status: 'Confirmed',
            order_id: order.order_id,
            payment_id: order.payment.payment_id,
            pickup_hub: order.pickup_hub,
            total: order.total,
            order,
        });
    } catch (error) {
        console.error('Order error:', error);
        return res.status(500).json({ message: 'Unable to place order' });
    }
});

// Customer's order history
app.get('/api/orders/customer/:consumerId', async (req, res) => {
    try {
        const orders = await Order.find({ consumer_id: req.params.consumerId }).sort({ createdAt: -1 });
        return res.json(orders);
    } catch (error) {
        console.error('Fetch customer orders error:', error);
        return res.status(500).json({ message: 'Unable to fetch orders' });
    }
});

// Farmer's received orders (filtered to items belonging to this specific farmer)
app.get('/api/orders/farmer/:farmerId', async (req, res) => {
    try {
        const farmerId = String(req.params.farmerId);
        const orders = await Order.find({ 'items.farmer_id': farmerId }).sort({ createdAt: -1 });
        const scoped = orders.map((o) => {
            const myItems = o.items.filter((it) => String(it.farmer_id) === farmerId);
            const myTotal = myItems.reduce((sum, it) => sum + Number(it.subtotal || 0), 0);
            const myQty = myItems.reduce((sum, it) => sum + Number(it.qty_kg || 0), 0);
            return {
                _id: o._id,
                order_id: o.order_id,
                consumer_id: o.consumer_id,
                consumer_name: o.consumer_name,
                consumer_phone: o.consumer_phone,
                consumer_village: o.consumer_village,
                pickup_hub: o.pickup_hub,
                payment: o.payment,
                status: o.status,
                createdAt: o.createdAt,
                items: myItems,
                farmer_total: Math.round(myTotal * 100) / 100,
                farmer_qty_kg: Math.round(myQty * 100) / 100,
            };
        });
        return res.json(scoped);
    } catch (error) {
        console.error('Fetch farmer orders error:', error);
        return res.status(500).json({ message: 'Unable to fetch farmer orders' });
    }
});

// Farmer updates order fulfillment status
app.patch('/api/orders/:orderId/status', async (req, res) => {
    try {
        const { farmer_id, status } = req.body;
        if (!['Confirmed', 'Ready at Hub', 'Completed'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }
        const order = await Order.findOneAndUpdate(
            { order_id: req.params.orderId, 'items.farmer_id': String(farmer_id) },
            { status },
            { returnDocument: 'after' }
        );
        return order ? res.json(order) : res.status(404).json({ message: 'Order not found' });
    } catch {
        return res.status(400).json({ message: 'Unable to update order status' });
    }
});

// Farmer sales & earnings analytics (for bar graph & item breakdown)
app.get('/api/stats/farmer/:farmerId', async (req, res) => {
    try {
        const farmerId = String(req.params.farmerId);
        const orders = await Order.find({ 'items.farmer_id': farmerId });
        const byItem = new Map();
        let totalRevenue = 0;
        let totalQtySold = 0;

        for (const order of orders) {
            for (const item of order.items) {
                if (String(item.farmer_id) !== farmerId) continue;
                const qty = Number(item.qty_kg || 0);
                const rev = Number(item.subtotal || 0);
                totalQtySold += qty;
                totalRevenue += rev;

                const key = item.name_tamil;
                const cur = byItem.get(key) || {
                    name_tamil: item.name_tamil,
                    name_en: item.name_en || '',
                    category: item.category || '',
                    qty_sold: 0,
                    revenue: 0,
                    orders_count: 0,
                };
                cur.qty_sold = Math.round((cur.qty_sold + qty) * 100) / 100;
                cur.revenue = Math.round((cur.revenue + rev) * 100) / 100;
                cur.orders_count += 1;
                byItem.set(key, cur);
            }
        }

        const itemStats = [...byItem.values()].sort((a, b) => b.revenue - a.revenue);
        return res.json({
            total_orders: orders.length,
            total_qty_sold: Math.round(totalQtySold * 100) / 100,
            total_revenue: Math.round(totalRevenue * 100) / 100,
            items: itemStats,
        });
    } catch (error) {
        console.error('Fetch farmer stats error:', error);
        return res.status(500).json({ message: 'Unable to fetch sales stats' });
    }
});

async function startServer() {
    try {
        await connectDatabase();
        await Promise.all([User.init(), Product.init(), Order.init()]);
        app.listen(port, '0.0.0.0', () => {
            console.log(`Uzhavan Direct Server running on http://0.0.0.0:${port}`);
        });
    } catch (error) {
        console.error('Unable to start backend:', error);
        process.exitCode = 1;
    }
}

startServer();
