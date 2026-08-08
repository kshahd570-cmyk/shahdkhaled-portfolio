const connectDB = require("../backend/config/db");
const app = require("../backend/app");

let isConnected = false;

module.exports = async (req, res) => {
    if (!isConnected) {
        await connectDB();
        isConnected = true;
    }

    return app(req, res);
};