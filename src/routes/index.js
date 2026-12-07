var express = require("express");
var router = express.Router();

router.get("/", function (req, res) {
    res.redirect("/Pages/home.html");
});

var eventosRouter = require("./src/routes/eventos");
app.use("/eventos", eventosRouter);

module.exports = router;