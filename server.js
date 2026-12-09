import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "./models/User.js";
import auth from "./middleware/auth.js";

dotenv.config();

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

// MongoDB Connection

mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log("Database Connected");
    })
    .catch((error) => {
        console.log("Database Error:", error);
    });

// Register API

app.post("/register", async (req, res) => {
    try {
        const name = req.body.name;
        const email = req.body.email;
        const password = req.body.password;

        const userExist = await User.findOne({ email: email });

        if (userExist) {
            return res.status(400).json({
                message: "User Already Exists"
            });
        }

        const hashpassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name: name,
            email: email,
            password: hashpassword
        });

        res.status(201).json({
            message: "Registration Successful",
            data: {
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {

        res.status(500).json({
            message: "Registration Failed",
            error: error.message
        });

    }

});

// Login API

app.post("/login", async (req, res) => {
    try {
        const email = req.body.email;
        const password = req.body.password;

        const user = await User.findOne({ email: email });

        if (!user) {
            return res.status(404).json({
                message: "User Not Found"
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(400).json({
                message: "Invalid Password"
            });
        }

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "1d" });

        res.status(200).json({
            message: "Login Successful",
            token: token
        });

    } catch (error) {

        res.status(500).json({
            message: "Login Failed",
            error: error.message
        });

    }

});

// Protected Profile API

app.get("/profile", auth, async (req, res) => {
    try {
        const userId = req.user.id;

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                message: "User Not Found"
            });
        }

        res.status(200).json({
            message: "Profile Fetched Successfully",
            data: {
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {

        res.status(500).json({
            message: "Profile Fetch Failed",
            error: error.message
        });

    }

});


app.listen(3000, () => {
    console.log("Server Connected");
});