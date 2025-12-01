/**
 * @swagger
 * tags:
 *   name: Contributions
 *   description: Contribution submission, review, and listing
 */

import { Router } from "express";
import { ContributionController } from "../controllers/ContributionController";
import { requireAuth } from "../../../infrastructure/auth/requireAuth";
import { requireRole } from "../../../infrastructure/auth/requireRole";

const router = Router();

/**
 * @swagger
 * /contributions:
 *   post:
 *     summary: Submit a monthly contribution with proof of payment
 *     tags: [Contributions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               amount:
 *                 type: number
 *                 example: 500
 *               date_paid:
 *                 type: string
 *                 example: "2025-11-01"
 *               proof_image_url:
 *                 type: string
 *                 example: "uploads/proofs/payment123.jpg"
 *     responses:
 *       201:
 *         description: Contribution submitted
 */
router.post(
  "/",
  requireAuth,
  requireRole("contributor"),
  ContributionController.submit
);

/**
 * @swagger
 * /contributions/my:
 *   get:
 *     summary: Contributor views their own contributions
 *     tags: [Contributions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of user's contributions
 */
router.get(
  "/my",
  requireAuth,
  requireRole("contributor"),
  ContributionController.listMine
);

/**
 * @swagger
 * /contributions/total:
 *   get:
 *     summary: Get total approved contributions across all users
 *     tags: [Contributions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Totals by user and combined
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 total_contributions:
 *                   type: number
 *                 contributors:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       user_id:
 *                         type: number
 *                       total_contribution:
 *                         type: number
 */
router.get(
  "/total",
  requireAuth,
  ContributionController.summary
);


/**
 * @swagger
 * /contributions/{contributionId}/review:
 *   patch:
 *     summary: Manager reviews (approve/reject) a contribution
 *     tags: [Contributions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: contributionId
 *         required: true
 *         schema:
 *           type: number
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               decision:
 *                 type: string
 *                 enum: [approved, rejected]
 *                 example: "approved"
 *     responses:
 *       200:
 *         description: Contribution reviewed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: number
 *                 status:
 *                   type: string
 *                   example: "approved"
 *                 reviewed_by:
 *                   type: number
 *                   description: Manager ID (auto-filled)
 *                 reviewed_by_name:
 *                   type: string
 *                   description: Manager name (auto-filled)
 *                   example: "Delson Tubiera"
 *                 reviewed_at:
 *                   type: string
 *       400:
 *         description: Invalid request
 *       401:
 *         description: Unauthorized
 */
router.patch(
  "/:contributionId/review",
  requireAuth,
  requireRole("manager"),
  ContributionController.review
);
/**
 * @swagger
 * /contributions/pending:
 *   get:
 *     summary: List all pending contributions (Manager Only)
 *     tags: [Contributions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of pending contributions
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id: { type: number }
 *                   user_id: { type: number }
 *                   amount: { type: number }
 *                   date_paid: { type: string }
 *                   proof_image_url: { type: string }
 *                   status: { type: string }
 *                   created_at: { type: string }
 *       401:
 *         description: Unauthorized
 */
router.get(
  "/pending",
  requireAuth,
  requireRole("manager"),
  ContributionController.listPending
);


export default router;
