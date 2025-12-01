import { UserRepository } from "../../../infrastructure/repositories/UserRepository";
import { hashPassword } from "../../../utils/password";

export class RegisterUser {
  constructor(private userRepository: UserRepository) {}

  async execute(input: {
    email: string;
    password: string;
    name: string;
    role: "manager" | "contributor";
  }) {
    const existing = await this.userRepository.findByEmail(input.email);
    if (existing) {
      throw new Error("Email already exists");
    }

    const password_hash = await hashPassword(input.password);

    const user = await this.userRepository.create({
      email: input.email,
      password_hash,
      name: input.name,
      role: input.role,
      balance: 0,
      is_active: true,
    });

    return user;
  }
}
