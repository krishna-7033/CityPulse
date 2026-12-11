
const express = require("express");
const router = express.Router();

const { getTopCities } = require("../services/cityAnalytics");

router.get("/top", async (req, res) => {
    try {
        const cities = await getTopCities();

        return res.json({
            count: cities.length,
            cities,
        });
    } catch (error) {
        console.error("Top cities error:", error);

        return res.status(500).json({
            message: "Failed to fetch popular cities",
        });
    }
});

module.exports = router;
