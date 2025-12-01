/**
 * @swagger
 * tags:
 *   name: Dashboard
 *   description: Manager dashboard & contributor dashboard
 */

import { Router } from "express";
import { DashboardController } from "../controllers/DashboardController";
import { requireAuth } from "../../../infrastructure/auth/requireAuth";

const router = Router();

/**
 * @swagger
 * /dashboard/manager:
 *   get:
 *     summary: Get full dashboard statistics for manager
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Manager dashboard data
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 totalProjects:
 *                   type: number
 *                   example: 12
 *                 activeProjects:
 *                   type: number
 *                   example: 5
 *                 completedProjects:
 *                   type: number
 *                   example: 4
 *                 pendingApprovals:
 *                   type: number
 *                   example: 3
 *                 totalContributions:
 *                   type: number
 *                   example: 25000
 */
router.get("/manager", requireAuth, DashboardController.manager);

/**
 * @swagger
 * /dashboard/me:
 *   get:
 *     summary: Get personalized dashboard for contributor
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Contributor dashboard data
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 my_total_contribution:
 *                   type: number
 *                   example: 12000
 *                 my_monthly_summary:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       month:
 *                         type: string
 *                         example: "January"
 *                       total:
 *                         type: number
 *                         example: 1500
 *                 my_pending_payments:
 *                   type: array
 *                   items:
 *                     type: object
 *                 my_approved_payments:
 *                   type: array
 *                   items:
 *                     type: object
 *                 my_project_statuses:
 *                   type: array
 *                   items:
 *                     type: object
 */
router.get("/me", requireAuth, DashboardController.me);

/**
 * @swagger
 * /dashboard/contributions-monthly:
 *   get:
 *     summary: Monthly contribution totals (manager view)
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: year
 *         schema:
 *           type: number
 *         description: Filter by year (defaults to current year)
 *     responses:
 *       200:
 *         description: Monthly contributions summary
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   month:
 *                     type: string
 *                     example: "January"
 *                   total:
 *                     type: number
 *                     example: 3200
 */
router.get(
  "/contributions-monthly",
  requireAuth,
  DashboardController.getMonthlyContributions
);

export default router;
