const express = require("express");
const router = new express.Router();

router.get("/", (req, res) => res.status(204).end());

module.exports = router;


// i was getting an Error: Not Found message because of a browser GET request for the favicon.
// this is here just to suppress it.