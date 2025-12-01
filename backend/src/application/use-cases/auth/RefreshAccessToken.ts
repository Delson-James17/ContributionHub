import { verifyRefreshToken, signAccessToken } from "../../../utils/jwt";
import { supabase } from "../../../infrastructure/supabase/supabaseClient";

export class RefreshAccessToken {
  async execute(refreshToken: string) {
    const decoded: any = verifyRefreshToken(refreshToken);

    const { data: tokenRow, error } = await supabase
      .from("refresh_tokens")
      .select("*")
      .eq("token", refreshToken)
      .eq("revoked", false)
      .single();

    if (!tokenRow || error) throw new Error("Invalid refresh token");

    const payload = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
      name: decoded.name,
    };

    const newAccessToken = signAccessToken(payload);

    return { accessToken: newAccessToken };
  }
}
