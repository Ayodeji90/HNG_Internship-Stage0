const express = require("express");
const cors = require("cors");
const axios = require("axios");

const app = express();
const PORT = process.env.PORT || 3000;

// Enabling CORS for all origins
app.use(cors({ origin: "*" }));

//The GET /api/classify?name={name} endpoint
app.get("/api/classify", async (req, res) => {
  try {
    const { name } = req.query;

    //Error handling for 400: Missing or empty name parameter
    if (name === undefined || name === null || name === "") {
      return res.status(400).json({
        status: "error",
        message: "Missing or empty 'name' query parameter",
      });
    }

    // 422: name is not a string
    if (typeof name !== "string") {
      return res.status(422).json({
        status: "error",
        message: "'name' must be a string",
      });
    }

    // Call Genderize API
    let genderizeResponse;
    try {
      genderizeResponse = await axios.get("https://api.genderize.io", {
        params: { name: name.trim() },
        timeout: 5000,
      });
    } catch (apiError) {
      const statusCode = apiError.response ? 502 : 500;
      return res.status(statusCode).json({
        status: "error",
        message: "Failed to fetch data from external API",
      });
    }

    const data = genderizeResponse.data;

    // Edge case: gender is null or count is 0
    if (data.gender === null || data.count === 0) {
      return res.status(200).json({
        status: "error",
        message: "No prediction available for the provided name",
      });
    }

    const gender = data.gender;
    const probability = data.probability;
    const sampleSize = data.count;
    const isConfident = probability >= 0.7 && sampleSize >= 100;
    const processedAt = new Date().toISOString();

    return res.status(200).json({
      status: "success",
      data: {
        name: data.name,
        gender,
        probability,
        sample_size: sampleSize,
        is_confident: isConfident,
        processed_at: processedAt,
      },
    });
  } catch (error) {
    return res.status(500).json({
      status: "error",
      message: "Internal server error",
    });
  }
});

if (process.env.VERCEL !== "1") {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = app;
