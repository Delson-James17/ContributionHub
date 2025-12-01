/**
 * @swagger
 * tags:
 *   name: Projects
 *   description: "Project lifecycle: proposal → approval → execution → done voting"
 */

/**
 * @swagger
 * components:
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *
 *   schemas:
 *     Project:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *         title:
 *           type: string
 *         description:
 *           type: string
 *         budget_amount:
 *           type: number
 *         start_date:
 *           type: string
 *           format: date
 *           nullable: true
 *         end_date:
 *           type: string
 *           format: date
 *           nullable: true
 *         progress:
 *           type: integer
 *         status:
 *           type: string
 *           enum: [pending, ongoing, pending_done_review, done]
 *         created_by:
 *           type: integer
 *         created_at:
 *           type: string
 *           format: date-time
 *
 *     ProjectCreateInput:
 *       type: object
 *       required:
 *         - title
 *         - description
 *         - budget_amount
 *       properties:
 *         title:
 *           type: string
 *         description:
 *           type: string
 *         budget_amount:
 *           type: number
 *         start_date:
 *           type: string
 *           format: date
 *           nullable: true
 *         end_date:
 *           type: string
 *           format: date
 *           nullable: true
 *
 *     ProjectEditInput:
 *       type: object
 *       properties:
 *         title:
 *           type: string
 *         description:
 *           type: string
 *         budget_amount:
 *           type: number
 *         start_date:
 *           type: string
 *           format: date
 *           nullable: true
 *         end_date:
 *           type: string
 *           format: date
 *           nullable: true
 *
 *     ApproveProjectInput:
 *       type: object
 *       required: [decision]
 *       properties:
 *         decision:
 *           type: string
 *           enum: [approved, rejected]
 *
 *     CommentInput:
 *       type: object
 *       required: [message]
 *       properties:
 *         message:
 *           type: string
 *
 *     ProgressInput:
 *       type: object
 *       required: [percentage, message]
 *       properties:
 *         percentage:
 *           type: integer
 *           minimum: 0
 *           maximum: 100
 *         message:
 *           type: string
 *
 *     DoneVoteInput:
 *       type: object
 *       required: [decision]
 *       properties:
 *         decision:
 *           type: string
 *           enum: [done, not_done]
 */

import { Router } from "express";
import { ProjectController } from "../controllers/ProjectController";
import { requireAuth } from "../../../infrastructure/auth/requireAuth";
import { requireRole } from "../../../infrastructure/auth/requireRole";

const router = Router();

/**
 * @swagger
 * /projects:
 *   post:
 *     summary: Create a new project (Manager only)
 *     tags: [Projects]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ProjectCreateInput'
 *     responses:
 *       201:
 *         description: Created project
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Project'
 */
router.post("/", requireAuth, requireRole("manager"), ProjectController.create);

/**
 * @swagger
 * /projects/{id}:
 *   patch:
 *     summary: Edit project (Manager only)
 *     tags: [Projects]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ProjectEditInput'
 *     responses:
 *       200:
 *         description: Project updated successfully
 */
router.patch("/:id", requireAuth, requireRole("manager"), ProjectController.edit);

/**
 * @swagger
 * /projects/{id}:
 *   delete:
 *     summary: Delete a pending project (Manager only)
 *     tags: [Projects]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Project deleted successfully
 */
router.delete("/:id", requireAuth, requireRole("manager"), ProjectController.delete);

/**
 * @swagger
 * /projects:
 *   get:
 *     summary: List all projects
 *     tags: [Projects]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of projects
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Project'
 */
router.get("/", requireAuth, ProjectController.list);

/**
 * @swagger
 * /projects/{id}:
 *   get:
 *     summary: Get a single project
 *     tags: [Projects]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Project details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Project'
 */
router.get("/:id", requireAuth, ProjectController.find);

/**
 * @swagger
 * /projects/{id}/approve:
 *   post:
 *     summary: Contributor approves or rejects a project
 *     tags: [Projects]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ApproveProjectInput'
 *     responses:
 *       200:
 *         description: Approval recorded
 */
router.post("/:id/approve", requireAuth, requireRole("contributor"), ProjectController.approve);

/**
 * @swagger
 * /projects/{id}/comment:
 *   post:
 *     summary: Contributor adds a comment to the project
 *     tags: [Projects]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CommentInput'
 *     responses:
 *       200:
 *         description: Comment added successfully
 */
router.post("/:id/comment", requireAuth, requireRole("contributor"), ProjectController.comment);

/**
 * @swagger
 * /projects/{id}/progress:
 *   post:
 *     summary: Manager adds a progress update
 *     tags: [Projects]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ProgressInput'
 *     responses:
 *       200:
 *         description: Progress updated successfully
 */
router.post("/:id/progress", requireAuth, requireRole("manager"), ProjectController.progress);

/**
 * @swagger
 * /projects/{id}/request-done:
 *   post:
 *     summary: Manager requests project completion review
 *     tags: [Projects]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Project moved to pending_done_review
 */
router.post("/:id/request-done", requireAuth, requireRole("manager"), ProjectController.requestDone);

/**
 * @swagger
 * /projects/{id}/done-vote:
 *   post:
 *     summary: Contributor votes if the project is done or not
 *     tags: [Projects]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/DoneVoteInput'
 *     responses:
 *       200:
 *         description: Vote recorded
 */
router.post("/:id/done-vote", requireAuth, requireRole("contributor"), ProjectController.voteDone);

/**
 * @swagger
 * /projects/{id}/timeline:
 *   get:
 *     summary: Get timeline of project events & milestones
 *     tags: [Projects]
 *     security: 
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Timeline retrieved successfully
 */
router.get("/:id/timeline", requireAuth, ProjectController.timeline);

export default router;
