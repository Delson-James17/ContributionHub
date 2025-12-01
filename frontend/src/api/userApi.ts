// src/api/userApi.ts
import { api } from "./axiosClient";

export const userApi = {
  getContributors() {
    return api.get("/users/contributors", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    });
  },
};
