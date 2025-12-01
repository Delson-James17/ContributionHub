import { supabase } from "../supabase/supabaseClient";
import { v4 as uuidv4 } from "uuid";

export class StorageService {

  async uploadProof(file: Express.Multer.File): Promise<{ url: string, path: string }> {
    const fileExt = file.originalname.split(".").pop();
    const fileName = `${uuidv4()}.${fileExt}`;
    const filePath = `proofs/${fileName}`;

    const { error } = await supabase.storage
      .from("proofs")
      .upload(filePath, file.buffer, {
        contentType: file.mimetype,
        upsert: true
      });

    if (error) {
      console.error(error);
      throw new Error("Failed to upload file");
    }

    // create signed URL (valid for 7 days)
    const { data: signed, error: signedError } = await supabase.storage
      .from("proofs")
      .createSignedUrl(filePath, 60 * 60 * 24 * 7);

    if (signedError) throw new Error("Failed to generate signed URL");

    return {
      url: signed.signedUrl,
      path: filePath
    };
  }

  async getSignedUrl(path: string): Promise<string> {
    const { data, error } = await supabase.storage
      .from("proofs")
      .createSignedUrl(path, 60 * 60 * 24 * 7); // 7 days

    if (error) throw new Error("Failed to generate signed URL");
    return data.signedUrl;
  }
}
