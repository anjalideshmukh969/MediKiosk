import jwt from "jsonwebtoken";

// Login check: reads the token from the httpOnly cookie and fills req.user
export const protect = (req, res, next) => {
  const token = req.cookies?.token;
  if (!token) return res.status(401).json({ message: "Please log in" });
  try {
    const p = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
    req.user = { id: p.id, role: p.role };
    next();
  } catch {
    res.status(401).json({ message: "Session expired, please log in again" });
  }
};

// Role check: allowRoles("doctor") lets only doctors through (403 otherwise)
export const allowRoles = (...roles) => (req, res, next) =>
  roles.includes(req.user.role)
    ? next()
    : res.status(403).json({ message: "You do not have access to this" });
