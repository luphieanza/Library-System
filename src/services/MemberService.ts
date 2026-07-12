import { Member } from "../models/Member.js";
import { MemberRepository } from "../repositories/MemberRepository.js";
import { ValidationError } from "../errors/AppError.js";

export class MemberService {
  constructor(private memberRepo: MemberRepository) {}

  registerMember(data: {
    id: string;
    name: string;
    email: string;
    password?: string;
  }): Member {
    if (!data.id || !data.name || !data.email) {
      throw new ValidationError("Data member tidak lengkap");
    }
    return this.memberRepo.create(data);
  }

  getMemberById(id: string): Member {
    return this.memberRepo.findById(id);
  }
}
