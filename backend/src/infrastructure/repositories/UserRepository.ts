import { User } from "../../domain/entities/User";

export interface UserRepository {
  findByEmail(email: string): Promise<User | null>;
  create(user: Partial<User>): Promise<User>;
  findById(id: number): Promise<User | null>;
  updateBalance(id: number, newBalance: number): Promise<void>; // ⬅ add this
}
