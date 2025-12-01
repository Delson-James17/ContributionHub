/**
 * @swagger
 * tags:
 *   name: Notifications
 *   description: User notifications and summaries
 */

import { Router } from "express";
import { NotificationController } from "../controllers/NotificationController";
import { requireAuth } from "../../../infrastructure/auth/requireAuth";

const router = Router();

/**
 * @swagger
 * /notifications:
 *   get:
 *     summary: Get all user notifications
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of notifications
 */
router.get("/", requireAuth, NotificationController.list);

/**
 * @swagger
 * /notifications/summary:
 *   get:
 *     summary: Get unread count + grouped notifications
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Notification summary
 */
router.get("/summary", requireAuth, NotificationController.summary);

/**
 * @swagger
 * /notifications/mark-all-read:
 *   post:
 *     summary: Mark all notifications as read
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: All notifications marked as read
 */
router.post(
  "/mark-all-read",
  requireAuth,
  NotificationController.markAllRead
);

export default router;
