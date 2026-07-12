export abstract class BaseModel {
  constructor(protected _id: string, protected _createdAt: Date) {}
  
  get id(): string { return this._id; }
  get createdAt(): Date { return this._createdAt; }
}
