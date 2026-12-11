
const CitySearch = require("../models/CitySearch");

const normalizeCity = (city) => {
    return String(city || "").trim().toLowerCase();
};

const trackCitySearch = async (city) => {
    const normalizedCity = normalizeCity(city);

    if (!normalizedCity) return;

    await CitySearch.findOneAndUpdate(
        { city: normalizedCity },
        {
            $inc: { searchCount: 1 },
            $set: { updatedAt: new Date() },
        },
        { upsert: true, returnDocument: true, runValidators: true }
    );
};

const getTopCities = async () => {
    return CitySearch.find()
        .sort({ searchCount: -1, city: 1 })
        .limit(5)
        .select("city searchCount -_id")
        .lean();
};

module.exports = {
    trackCitySearch,
    getTopCities,
};
