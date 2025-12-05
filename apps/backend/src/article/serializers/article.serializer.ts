import { Expose, Transform, Type } from "class-transformer";
import { ArticleEntity } from "../entities/article.entity.js";

class SupplierData {
  @Expose() id: number;
  @Expose() name: string;
}

class CategoryData {
  @Expose() id: number;
  @Expose() name: string;
  @Expose() label: string;
}

export class ArticleSerializer {
  @Expose() id: number;
  @Expose() name: string;
  @Expose() code: string;
  @Expose() createdAt: Date;
  @Expose() updatedAt: Date;
  @Expose() deletedAt: Date | null;
  @Expose() supplierId: number;
  @Expose() articleCategoryId: number;
  @Expose() articleReferenceId: number;
  @Expose() languageId: number;

  @Expose()
  @Type(() => SupplierData)
  supplier?: SupplierData;

  @Expose()
  @Type(() => CategoryData)
  articleCategory?: CategoryData;

  @Expose()
  @Transform(({ obj }) => obj.specifications ?? {})
  specifications: any;

  constructor(entity: ArticleEntity) {
    Object.assign(this, entity);
  }
}
