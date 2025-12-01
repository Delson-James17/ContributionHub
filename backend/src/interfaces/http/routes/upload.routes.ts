/**
 * @swagger
 * tags:
 *   name: Uploads
 *   description: Uploading contribution proof files
 */

import { Router } from "express";
import { UploadController } from "../controllers/UploadController";
import { requireAuth } from "../../../infrastructure/auth/requireAuth";
import { upload } from "../../../infrastructure/storage/uploadMiddleware";

const router = Router();

/**
 * @swagger
 * /upload/proof:
 *   post:
 *     summary: Upload payment proof (image/pdf)
 *     tags: [Uploads]
 *     security:
 *       - bearerAuth: []
 *     consumes:
 *       - multipart/form-data
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: File uploaded successfully
 */
router.post(
  "/proof",
  requireAuth,
  upload.single("file"),
  UploadController.uploadProof
);

export default router;
