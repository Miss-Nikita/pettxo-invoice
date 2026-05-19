const express = require("express");
const router = express.Router();

const { registerUser, loginUser,getMyProfile, } = require("../controllers/auth.controller");
const { protect } = require("../middlewares/auth.middleware");


// REGISTER
router.post("/register", registerUser);

// LOGIN
router.post("/login", loginUser);

// Me 
router.get(
    "/me",
  
    protect,
  
    getMyProfile
  );

module.exports = router;
