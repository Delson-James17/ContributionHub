/**
 * @swagger
 * tags:
 *   name: Users
 *   description: User listing and profiles
 */

import { Router } from "express";
import { UserController } from "../controllers/UserController";
import { requireAuth } from "../../../infrastructure/auth/requireAuth";
import { requireRole } from "../../../infrastructure/auth/requireRole";

const router = Router();

/**
 * @swagger
 * /users/me:
 *   get:
 *     summary: Get logged-in user profile
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Logged-in user profile
 */
router.get("/me", requireAuth, UserController.me);

/**
 * @swagger
 * /users/contributors:
 *   get:
 *     summary: Manager gets list of all contributors
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 */
router.get(
  "/contributors",
  requireAuth,
  requireRole("manager"),
  UserController.listContributors
);

export default router;
