import { supabase } from "../supabase/supabaseClient";
import { UserRepository } from "./UserRepository";
import { User } from "../../domain/entities/User";

export class UserRepositoryImpl implements UserRepository {

  async findByEmail(email: string): Promise<User | null> {
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("email", email)
      .maybeSingle();

    if (error) throw error;
    return data;
  }

  async findById(id: number): Promise<User | null> {
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;
    return data;
  }

  async create(user: Partial<User>): Promise<User> {
    const { data, error } = await supabase
      .from("users")
      .insert(user)
      .select("*")
      .single();

    if (error) throw error;
    return data;
  }

  // ✅ REQUIRED IMPLEMENTATION
  async updateBalance(id: number, newBalance: number): Promise<void> {
    const { error } = await supabase
      .from("users")
      .update({ balance: newBalance })
      .eq("id", id);

    if (error) throw error;
  }
}
