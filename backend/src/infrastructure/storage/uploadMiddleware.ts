import multer from "multer";

// store file in memory before uploading to Supabase
export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 } // 5 MB
});
