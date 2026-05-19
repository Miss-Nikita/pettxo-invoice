const jwt = require("jsonwebtoken");

const User = require("../models/User");

// ==========================================
// PROTECT MIDDLEWARE
// ==========================================

const protect = async (req, res, next) => {
  try {
    let token;

    // ==========================================
    // GET TOKEN
    // ==========================================

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    // ==========================================
    // TOKEN NOT FOUND
    // ==========================================

    if (!token) {
      return res.status(401).json({
        success: false,

        message: "No token provided",
      });
    }

    // ==========================================
    // VERIFY TOKEN
    // ==========================================

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // ==========================================
    // FIND USER
    // ==========================================

    const user = await User.findById(decoded.id).select("-password");
    // //     const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,

        message: "User not found",
      });
    }

    // ==========================================
    // SAVE USER IN REQUEST
    // ==========================================

    // req.user = {
    //   id: user._id.toString(),

    //   role: user.role,
    // };
    // req.user = {
    //   id:
    //     user.provider_id ||
    //     user.pet_parent_id ||
    //     user._id.toString(),
    
    //   role:
    //     user.role,
    // };

    req.user = {
      id: user._id.toString(),
    
      user_id: user.user_id,
    
      role: user.role,
    };
    // ==========================================
// SAVE USER IN REQUEST
// ==========================================

// req.user = {
//   id:
//     user._id.toString(),

//   pet_parent_id:
//     user.pet_parent_id ||
//     null,

//   provider_id:
//     user.provider_id ||
//     null,

//   role:
//     user.role,
// };




    next();
  } catch (error) {
    res.status(401).json({
      success: false,

      message: "Invalid token",
    });
  }
};

// ==========================================
// ROLE AUTHORIZATION
// ==========================================

const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,

        message: "Access denied",
      });
    }
    next();
  };
};

// ==========================================
// EXPORTS
// ==========================================

module.exports = {
  protect,
  authorizeRoles,
};
