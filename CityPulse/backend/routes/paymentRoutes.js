
const express = require("express");
const crypto = require("crypto");

const Payment = require("../models/Payment");
const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

const PLANS = {
    monthly: {
        amount: 99,
        durationDays: 30,
    },
    yearly: {
        amount: 799,
        durationDays: 365,
    },
};

// Create a pending demo payment
router.post("/create-order", authMiddleware, async (req, res) => {
    try {
        const { plan } = req.body;

        if (!PLANS[plan]) {
            return res.status(400).json({
                message: "Invalid subscription plan",
            });
        }

        const transactionId = `CP-DEMO-${crypto.randomUUID()}`;

        const payment = await Payment.create({
            user: req.user.id,
            plan,
            amount: PLANS[plan].amount,
            transactionId,
        });

        return res.status(201).json({
            message: "Demo payment created",
            payment: {
                id: payment._id,
                transactionId: payment.transactionId,
                plan: payment.plan,
                amount: payment.amount,
                currency: payment.currency,
                status: payment.status,
            },
        });
    } catch (error) {
        console.error("Demo payment creation error:", error);

        return res.status(500).json({
            message: "Could not create demo payment",
        });
    }
});

// Simulate a successful or failed demo payment
router.post("/complete", authMiddleware, async (req, res) => {
    try {
        const { transactionId, outcome } = req.body;

        if (!transactionId || !["success", "failed"].includes(outcome)) {
            return res.status(400).json({
                message: "Valid transaction ID and outcome are required",
            });
        }

        const payment = await Payment.findOne({
            transactionId,
            user: req.user.id,
        });

        if (!payment) {
            return res.status(404).json({
                message: "Demo payment not found",
            });
        }

        if (payment.status !== "pending") {
            return res.status(409).json({
                message: "This payment has already been completed",
            });
        }

        if (outcome === "failed") {
            payment.status = "failed";
            await payment.save();

            return res.json({
                message: "Demo payment failed",
                status: "failed",
            });
        }

        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        const now = new Date();
        const currentExpiry = user.subscription?.expiresAt;

        const startDate =
            user.subscription?.plan === "plus" &&
                user.subscription?.status === "active" &&
                currentExpiry &&
                new Date(currentExpiry) > now
                ? new Date(currentExpiry)
                : now;

        const expiresAt = new Date(startDate);
        expiresAt.setDate(
            expiresAt.getDate() + PLANS[payment.plan].durationDays
        );

        user.subscription = {
            plan: "plus",
            status: "active",
            expiresAt,
        };

        payment.status = "success";

        await user.save();
        await payment.save();

        return res.json({
            message: "CityPulse Plus activated successfully",
            status: "success",
            subscription: user.subscription,
        });
    } catch (error) {
        console.error("Demo payment completion error:", error);

        return res.status(500).json({
            message: "Could not complete demo payment",
        });
    }
});

module.exports = router;
