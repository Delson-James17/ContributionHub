import { UserRepository } from "../../../infrastructure/repositories/UserRepository";
import { comparePassword } from "../../../utils/password";
import { signAccessToken, signRefreshToken } from "../../../utils/jwt";
import { supabase } from "../../../infrastructure/supabase/supabaseClient";

export class LoginUser {
  constructor(private userRepository: UserRepository) {}

  async execute(email: string, password: string) {
    const user = await this.userRepository.findByEmail(email);
    if (!user) throw new Error("Invalid credentials");

    const isValid = await comparePassword(password, user.password_hash);
    if (!isValid) throw new Error("Invalid credentials");

    const payload = {
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    };

    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    // store refresh token in DB
    await supabase
      .from("refresh_tokens")
      .insert({
        user_id: user.id,
        token: refreshToken,
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      });

    return {
      accessToken,
      refreshToken,
      user: payload,
    };
  }
}
