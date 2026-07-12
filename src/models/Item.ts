export type ItemCategory = "book" | "magazine" | "digital";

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
