import jwt from "jsonwebtoken";

class AuthJwt {
  // Middleware to verify any user's token
  static verifyToken(req, res, next) {
    try {
      let token = req.headers["authorization"];
      if (token && token.startsWith("Bearer ")) {
        token = token.slice(7);
      }

      if (!token) {
        return res.status(403).send({ success: false, message: "Access denied" });
      }

      jwt.verify(token, process.env.HASH_KEY, (err, decoded) => {
        if (err) {
          return res.status(401).send({ success: false, message: "Invalid token!" });
        }
        // admin tokens use `id`, user tokens use `userId`
        req.userId = decoded.id || decoded.userId;
        req.user = decoded;
        next();
      });
    } catch (error) {
      res.status(500).send({ success: false, message: "Internal Server Error" });
    }
  }

  // Middleware to verify admin token
  static isAdmin(req, res, next) {
    try {
      let token = req.headers["authorization"];
      if (token && token.startsWith("Bearer ")) {
        token = token.slice(7);
      }

      if (!token) {
        return res.status(403).send({ success: false, message: "Access denied" });
      }

      jwt.verify(token, process.env.HASH_KEY, (err, decoded) => {
        if (err) {
          return res.status(401).send({ success: false, message: "Invalid token!" });
        }

        if (decoded.role === "ADMIN") {
          req.userId = decoded.id;
          req.user = decoded;
          next();
        } else {
          return res.status(401).send({ success: false, message: "You are not authorized to access this API!" });
        }
      });
    } catch (error) {
      res.status(500).send({ success: false, message: "Internal Server Error" });
    }
  }

}

// Logged-in user may only act on their own :userId; admins may act on anyone.
const selfOrAdmin = (req, res, next) =>
  AuthJwt.verifyToken(req, res, () => {
    const { userId } = req.params;
    if (req.user?.role === "ADMIN" || !userId || userId === String(req.userId)) return next();
    return res.status(403).send({ success: false, message: "Access denied" });
  });

const authJwt = {
    verifyToken: AuthJwt.verifyToken,
    isAdmin: AuthJwt.isAdmin,
    selfOrAdmin
};

export default authJwt;
