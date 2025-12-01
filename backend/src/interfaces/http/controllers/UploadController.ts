import { Request, Response } from "express";
import { StorageService } from "../../../infrastructure/storage/StorageService";

const storage = new StorageService();

export class UploadController {

  static async uploadProof(req: Request & { user?: any }, res: Response) {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const result = await storage.uploadProof(req.file);

      return res.json({
        message: "File uploaded successfully",
        signedUrl: result.url,
        storagePath: result.path
      });

    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  }
}
