import axios from "axios";

export const axiosClient = axios.create({
  baseURL: "http://localhost:4000",
  withCredentials: true,
});

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role: "manager" | "contributor";
}

export const authApi = {
  login(email: string, password: string) {
    return axiosClient.post("/auth/login", { email, password });
  },

  register(data: RegisterPayload) {
    return axiosClient.post("/auth/register", data);
  },

  me() {
    return axiosClient.get("/auth/me", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    });
  },

  logout() {
    return axiosClient.post("/auth/logout");
  },
};
