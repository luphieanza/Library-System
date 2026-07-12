import { Item, ItemCategory } from "../models/Item.js";
import { ItemRepository } from "../repositories/ItemRepository.js";

export type CatalogSummary = {
  total: number;
  byCategory: Map<ItemCategory, number>;
};

export class ItemService {
  constructor(private itemRepo: ItemRepository) {}

  getAllItems(): Item[] {
    return this.itemRepo.findAll();
  }

  createItem(data: {
    id: string;
    type: "book" | "magazine" | "digital";
    title: string;
    year: number;
    author_or_issue?: string;
    publisher_or_url?: string;
    available_copies?: number;
  }): Item {
    return this.itemRepo.create(data);
  }

  getItemById(id: string): Item {
    return this.itemRepo.findById(id);
  }

  searchItems(keyword: string, category?: string): Item[] {
    if (!keyword || keyword.trim().length === 0) {
       return this.itemRepo.findAll();
    }
    return this.itemRepo.search(keyword.trim(), category);
  }

  getCatalogSummary(): CatalogSummary {
    const items = this.itemRepo.findAll();
    const summary: CatalogSummary = {
      total: items.length,
      byCategory: new Map<ItemCategory, number>([
        ["book", 0],
        ["magazine", 0],
        ["digital", 0],
      ]),
    };

    for (const item of items) {
      const category = item.getCategory();
      const currentCount = summary.byCategory.get(category) || 0;
      summary.byCategory.set(category, currentCount + 1);
    }

    return summary;
  }
}
