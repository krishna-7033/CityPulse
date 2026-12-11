
const mongoose = require("mongoose");

const citySearchSchema = new mongoose.Schema(
    {
        city: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true,
        },

        searchCount: {
            type: Number,
            default: 0,
            min: 0,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("CitySearch", citySearchSchema);
