import {api} from "./axiosClient";

export const uploadApi = {
  upload(file: File) {
    const form = new FormData();
    form.append("file", file);

    return api.post("/upload/proof", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
};
