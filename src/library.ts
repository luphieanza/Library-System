export type ItemCategory = "book" | "magazine" | "digital";

export type MemberStats = {
  memberId: string;
  name: string;
  totalBorrowed: number;
  activeLoans: number;
  totalFine: number;
};

export type CatalogSummary = {
  total: number;
  byCategory: Map<ItemCategory, number>;
};

export type LoanRecord = {
  loanId: string;
  memberId: string;
  itemId: string;
  borrowDate: Date;
  returnDate?: Date;
  status: "active" | "returned";
  fine?: number;
};

export interface Item {
  itemId: string;
  title: string;
  year: number;
  getCategory(): ItemCategory;
  getDescription(): string;
}

export class Book implements Item {
  constructor(
    public itemId: string,
    public title: string,
    public year: number,
    public author: string,
    public availableCopies: number
  ) { }

  getCategory(): ItemCategory {
    return "book";
  }

  getDescription(): string {
    return `Book: ${this.title} by ${this.author}`;
  }
}

export class Magazine implements Item {
  constructor(
    public itemId: string,
    public title: string,
    public year: number,
    public issue: string,
    public publisher: string
  ) { }

  getCategory(): ItemCategory {
    return "magazine";
  }

  getDescription(): string {
    return `Magazine: ${this.title} (${this.issue})`;
  }
}

export class DigitalBook implements Item {
  constructor(
    public itemId: string,
    public title: string,
    public year: number,
    public author: string,
    public url: string
  ) { }

  getCategory(): ItemCategory {
    return "digital";
  }

  getDescription(): string {
    return `Digital Book: ${this.title} by ${this.author}`;
  }
}

export class Member {
  constructor(
    public memberId: string,
    public name: string,
    public email: string
  ) { }
}

export class Library {
  private items: Map<string, Item> = new Map();
  private members: Map<string, Member> = new Map();
  private loans: LoanRecord[] = [];
  private loanSequence: number = 1;

  constructor(public name: string) { }

  addItem(item: Item): void {
    if (this.items.has(item.itemId)) {
      throw new Error(`Item with ID ${item.itemId} already exists.`);
    }
    this.items.set(item.itemId, item);
  }

  registerMember(member: Member): void {
    if (this.members.has(member.memberId)) {
      throw new Error(`Member with ID ${member.memberId} already exists.`);
    }
    this.members.set(member.memberId, member);
  }

  findItem(itemId: string): Item | undefined {
    return this.items.get(itemId);
  }

  findMember(memberId: string): Member | undefined {
    return this.members.get(memberId);
  }

  getCatalogSummary(): CatalogSummary {
    const summary: CatalogSummary = {
      total: this.items.size,
      byCategory: new Map<ItemCategory, number>([
        ["book", 0],
        ["magazine", 0],
        ["digital", 0],
      ]),
    };

    for (const item of this.items.values()) {
      const category = item.getCategory();
      const currentCount = summary.byCategory.get(category) || 0;
      summary.byCategory.set(category, currentCount + 1);
    }

    return summary;
  }

  borrowItem(memberId: string, itemId: string, borrowDate: Date = new Date()): LoanRecord {
    const member = this.findMember(memberId);
    if (!member) {
      throw new Error(`Anggota dengan ID '${memberId}' tidak ditemukan.`);
    }

    const item = this.findItem(itemId);
    if (!item) {
      throw new Error(`Item dengan ID '${itemId}' tidak ditemukan.`);
    }

    if (item.getCategory() === "digital") {
      throw new Error(`Item ini tidak dapat dipinjam. Buku digital dapat diakses langsung tanpa peminjaman.`);
    }

    const activeLoans = this.loans.filter(
      (l) => l.memberId === memberId && l.status === "active"
    );
    if (activeLoans.length >= 3) {
      throw new Error(`Tidak dapat meminjam, batas pinjam aktif (3 item) sudah tercapai.`);
    }

    if (item instanceof Book) {
      if (item.availableCopies <= 0) {
        throw new Error(`Item tidak tersedia, stok habis.`);
      }
      item.availableCopies -= 1;
    } else if (item instanceof Magazine) {
      const isBorrowed = this.loans.some(
        (l) => l.itemId === itemId && l.status === "active"
      );
      if (isBorrowed) {
        throw new Error(`Item tidak tersedia, stok habis.`);
      }
    }

    const loanId = `LN-${this.loanSequence.toString().padStart(4, "0")}`;
    this.loanSequence++;

    const newLoan: LoanRecord = {
      loanId,
      memberId,
      itemId,
      borrowDate,
      status: "active",
    };

    this.loans.push(newLoan);
    return newLoan;
  }

  returnItem(
    memberId: string,
    itemId: string,
    dueDays: number = 7,
    ratePerDay: number = 1000
  ): LoanRecord & { fine: number } {
    const loan = this.loans.find(
      (l) => l.memberId === memberId && l.itemId === itemId && l.status === "active"
    );

    if (!loan) {
      throw new Error(`Anggota ini tidak memiliki pinjaman aktif untuk item tersebut.`);
    }

    loan.status = "returned";
    loan.returnDate = new Date();

    const item = this.findItem(itemId);
    if (item instanceof Book) {
      item.availableCopies += 1;
    }

    const currentDate = new Date();
    const timeDiff = currentDate.getTime() - loan.borrowDate.getTime();
    const daysDiff = Math.round(timeDiff / (1000 * 3600 * 24));

    let fine = 0;
    if (daysDiff > dueDays) {
      fine = (daysDiff - dueDays) * ratePerDay;
    }

    return { ...loan, fine };
  }

  searchItems(keyword: string, category?: string): Item[] {
    const kw = keyword.toLowerCase();
    const results = Array.from(this.items.values()).filter((item) => {
      const matchKeyword = item.title.toLowerCase().includes(kw);
      const matchCategory = category ? item.getCategory() === category : true;
      return matchKeyword && matchCategory;
    });

    return results;
  }

  getActiveLoans(): LoanRecord[] {
    return this.loans.filter((l) => l.status === "active");
  }

  getOverdueLoans(dueDays: number): LoanRecord[] {
    const currentDate = new Date();
    return this.getActiveLoans().filter((loan) => {
      const timeDiff = currentDate.getTime() - loan.borrowDate.getTime();
      const daysDiff = Math.round(timeDiff / (1000 * 3600 * 24));
      return daysDiff > dueDays;
    });
  }

  getMostBorrowedItems(topN: number): { itemId: string; title: string; borrowCount: number }[] {
    const counts = new Map<string, number>();
    for (const loan of this.loans) {
      const current = counts.get(loan.itemId) || 0;
      counts.set(loan.itemId, current + 1);
    }

    const result = [];
    for (const [itemId, count] of counts.entries()) {
      const item = this.findItem(itemId);
      if (item && item.getCategory() !== "digital") {
        result.push({
          itemId,
          title: item.title,
          borrowCount: count,
        });
      }
    }

    result.sort((a, b) => b.borrowCount - a.borrowCount);
    return result.slice(0, topN);
  }

  getMemberStats(memberId: string, dueDays: number = 7, ratePerDay: number = 1000): MemberStats {
    const member = this.findMember(memberId);
    if (!member) {
      throw new Error(`Member ID ${memberId} not found`);
    }

    const memberLoans = this.loans.filter((l) => l.memberId === memberId);
    const activeLoans = memberLoans.filter((l) => l.status === "active");

    let totalFine = 0;
    const currentDate = new Date();
    for (const loan of activeLoans) {
      const timeDiff = currentDate.getTime() - loan.borrowDate.getTime();
      const daysDiff = Math.round(timeDiff / (1000 * 3600 * 24));
      if (daysDiff > dueDays) {
        totalFine += (daysDiff - dueDays) * ratePerDay;
      }
    }

    return {
      memberId: member.memberId,
      name: member.name,
      totalBorrowed: memberLoans.length,
      activeLoans: activeLoans.length,
      totalFine,
    };
  }

  getTotalFines(dueDays: number = 7, ratePerDay: number = 1000): number {
    const currentDate = new Date();
    let total = 0;

    for (const loan of this.getActiveLoans()) {
      const timeDiff = currentDate.getTime() - loan.borrowDate.getTime();
      const daysDiff = Math.round(timeDiff / (1000 * 3600 * 24));
      if (daysDiff > dueDays) {
        total += (daysDiff - dueDays) * ratePerDay;
      }
    }
    return total;
  }
}
