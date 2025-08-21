const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const path = require('path');

//making some variables ***new added
const mongoHost = process.env.MONGO_HOST || 'localhost';
const mongoPort = process.env.MONGO_PORT || 27017;
const mongoDbName = process.env.MONGO_DB_NAME || 'emailapp';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static('.')); // Serve static files (your HTML file)

// MongoDB connection **new line added
const mongoUrl = `mongodb://${mongoHost}:${mongoPort}/${mongoDbName}`;
mongoose.connect(mongoUrl, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
});

// Email schema
const emailSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true },
    createdAt: { type: Date, default: Date.now }
});

const Email = mongoose.model('Email', emailSchema);

// Health check
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'OK' });
});

// Serve your HTML file
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Handle form submission from your HTML (matches your form action="/add-email")
app.post('/add-email', async (req, res) => {
    try {
        const { email } = req.body;
        console.log('📧 Adding email:', email);
        
        const newEmail = new Email({ email });
        await newEmail.save();
        
        console.log('✅ Email saved successfully');
        res.redirect('/'); // Go back to main page
        
    } catch (error) {
        console.error('❌ Error saving email:', error);
        res.redirect('/'); // Go back even if error
    }
});

// API endpoint for your HTML's fetch('/emails')
app.get('/emails', async (req, res) => {
    try {
        const emails = await Email.find().sort({ createdAt: -1 });
        console.log('📋 Fetching emails, found:', emails.length);
        res.json(emails);
    } catch (error) {
        console.error('❌ Error fetching emails:', error);
        res.status(500).json({ error: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📧 Serving HTML file at http://localhost:${PORT}`);
});