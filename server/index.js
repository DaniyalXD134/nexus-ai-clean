import express from 'express';
import cors from 'cors';

const app = express();

app.use(cors());
app.use(express.json());

// ✅ TEST REGISTER
app.post("/register", (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: "Registration failed" });
    }

    return res.json({
        success: true,
        message: "Registered successfully"
    });
});

// ✅ TEST LOGIN
app.post("/login", (req, res) => {
    const { email, password } = req.body;

    console.log("LOGIN DATA:", email, password);

    if (email === "gamerregency90@gmail.com" && password === "123456") {
        return res.json({
            success: true,
            message: "Login successful"
        });
    }

    return res.status(401).json({
        message: "Login failed"
    });
});

// ✅ TEST GET ENDPOINTS
app.get("/register", (req, res) => {
    res.json({ message: "Register API working" });
});

app.get("/login", (req, res) => {
    res.json({ message: "Login API working" });
});

app.listen(5000, () => {
    console.log("Backend running on http://localhost:5000");
});
