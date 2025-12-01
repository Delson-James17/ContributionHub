import {api} from "./axiosClient";

export const contributionApi = {
  submit(data: {
    amount: number;
    date_paid: string;
    proof_image_url: string | null;
  }) {
    return api.post("/contributions", data);
  },

  my() {
    return api.get("/contributions/my");
  },

  pending() {
    return api.get("/contributions/pending");
  },

  review(id: number, decision: "approved" | "rejected") {
    return api.patch(`/contributions/${id}/review`, { decision });
  },
};
