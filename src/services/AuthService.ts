import { Member } from "../models/Member.js";
import { MemberRepository } from "../repositories/MemberRepository.js";
import { ValidationError } from "../errors/AppError.js";

export class AuthService {
  private currentMember: Member | null = null;

  constructor(private memberRepo: MemberRepository) {}

  login(email: string, password?: string): Member {
    if (!email) {
      throw new ValidationError("Email harus diisi");
    }

    const member = this.memberRepo.findByEmail(email);

    if (!member) {
      throw new ValidationError("Email tidak ditemukan");
    }

    if (member.password && member.password !== password) {
      throw new ValidationError("Password salah");
    }

    this.currentMember = member;
    return member;
  }

  logout(): void {
    this.currentMember = null;
  }

  getCurrentMember(): Member | null {
    return this.currentMember;
  }

  isLoggedIn(): boolean {
    return this.currentMember !== null;
  }
}
