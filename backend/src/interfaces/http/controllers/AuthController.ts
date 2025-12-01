import { supabase } from "../../../infrastructure/supabase/supabaseClient";
import { Request, Response } from "express";
import { UserRepositoryImpl } from "../../../infrastructure/repositories/UserRepositoryImpl";
import { RegisterUser } from "../../../application/use-cases/auth/RegisterUser";
import { LoginUser } from "../../../application/use-cases/auth/LoginUser";
import { RefreshAccessToken } from "../../../application/use-cases/auth/RefreshAccessToken";

const userRepo = new UserRepositoryImpl();

export class AuthController {
  static async register(req: Request, res: Response) {
    try {
      const useCase = new RegisterUser(userRepo);
      const user = await useCase.execute(req.body);
      res.status(201).json(user);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async login(req: Request, res: Response) {
    try {
      const useCase = new LoginUser(userRepo);
      const result = await useCase.execute(req.body.email, req.body.password);

      res.cookie("refreshToken", result.refreshToken, {
        httpOnly: true,
        secure: false,
        sameSite: "strict",
      });

      return res.json({
        accessToken: result.accessToken,
        user: result.user,
      });
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async refresh(req: Request, res: Response) {
    try {
      const refreshToken = req.cookies.refreshToken;
      const useCase = new RefreshAccessToken();
      const result = await useCase.execute(refreshToken);
      return res.json(result);
    } catch (err: any) {
      return res.status(401).json({ message: "Unauthorized" });
    }
  }

  static async logout(req: Request, res: Response) {
    try {
      const refreshToken = req.cookies.refreshToken;

      await supabase
        .from("refresh_tokens")
        .update({ revoked: true })
        .eq("token", refreshToken);

      res.clearCookie("refreshToken");
      return res.json({ message: "Logged out" });
    } catch {
      res.json({ message: "Logged out" });
    }
  }
  static async me(req: Request & { user?: any }, res: Response) {
  try {
    res.json(req.user);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
}

}
