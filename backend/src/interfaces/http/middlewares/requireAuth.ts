import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export default function requireAuth(
  req: Request & { user?: any },
  res: Response,
  next: NextFunction
) {
  try {
    const rawHeader = req.headers.authorization;

    if (!rawHeader) {
      return res.status(401).json({ message: "No token provided" });
    }

    // Fix Swagger “Bearer%20” encoded space issue
    const header = decodeURIComponent(rawHeader);

    if (!header.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Invalid token format" });
    }

    const token = header.replace("Bearer ", "").trim();

    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET!);

    req.user = decoded;

    next();
  } catch (err) {
    return res.status(401).json({ message: "Unauthorized" });
  }
}
