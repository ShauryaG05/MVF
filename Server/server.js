const app = require("./app")
require("dotenv").config()

const PORT = process.env.PORT || 4400;
app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running on port ${PORT}`);
});