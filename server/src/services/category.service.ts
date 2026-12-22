import { Category, ICategory } from '../models/Category';
import { Business } from '../models/Business';
import { dbConnection, sanitizeMongoError } from '../config/db';
import { ENV } from '../config/env';
import { SeedService } from './seed.service';

const createDbUnavailableError = (msg?: string) => {
  const err: any = new Error(msg || 'Database unavailable: MongoDB Atlas is not connected');
  err.statusCode = 503;
  return err;
};

export class CategoryService {
  public static async getAllCategories(query: { type?: string; parent?: string } = {}) {
    if (dbConnection.getStatus().isConnected) {
      try {
        const filter: Record<string, any> = { isActive: true };
        if (query.type) filter.type = query.type;
        if (query.parent === 'null') filter.parent = null;
        else if (query.parent) filter.parent = query.parent;

        const categories = await Category.find(filter)
          .populate('parent', 'name slug icon')
          .sort({ order: 1, name: 1 })
          .lean();

        return categories;
      } catch (err: any) {
        if (ENV.NODE_ENV === 'production') {
          throw createDbUnavailableError(`Database query failed: ${sanitizeMongoError(err)}`);
        }
        console.warn('[CategoryService] Falling back to in-memory categories:', sanitizeMongoError(err));
      }
    } else if (ENV.NODE_ENV === 'production') {
      throw createDbUnavailableError();
    }

    // In-memory fallback (development/preview only)
    SeedService.initializeInMemoryStore();
    let all = Array.from(SeedService.inMemoryCategories.values());

    if (query.type) {
      all = all.filter((c) => c.type === query.type);
    }
    if (query.parent === 'null') {
      all = all.filter((c) => !c.parent);
    }

    return all.sort((a, b) => (a.order || 0) - (b.order || 0));
  }

  public static async getCategoryBySlug(slug: string) {
    if (dbConnection.getStatus().isConnected) {
      try {
        const category = await Category.findOne({ slug, isActive: true })
          .populate('parent', 'name slug icon')
          .lean();

        if (category) {
          const subcategories = await Category.find({ parent: category._id, isActive: true })
            .sort({ order: 1 })
            .lean();

          const businessCount = await Business.countDocuments({
            $or: [{ category: category._id }, { categories: category._id }],
            status: 'ACTIVE',
          });

          return {
            ...category,
            subcategories,
            businessCount,
          };
        }
        if (ENV.NODE_ENV === 'production') {
          return null;
        }
      } catch (err: any) {
        if (ENV.NODE_ENV === 'production') {
          throw createDbUnavailableError(`Database query failed: ${sanitizeMongoError(err)}`);
        }
        console.warn('[CategoryService] Falling back to in-memory category lookup:', sanitizeMongoError(err));
      }
    } else if (ENV.NODE_ENV === 'production') {
      throw createDbUnavailableError();
    }

    // In-memory fallback (development/preview only)
    SeedService.initializeInMemoryStore();
    const cat = SeedService.inMemoryCategories.get(slug);
    if (!cat) return null;

    const subcategories = Array.from(SeedService.inMemoryCategories.values()).filter(
      (c) => c.parent === cat._id
    );

    const businessCount = Array.from(SeedService.inMemoryBusinesses.values()).filter(
      (b) => b.categorySlug === slug || (b.categorySlugs && b.categorySlugs.includes(slug))
    ).length;

    return {
      ...cat,
      subcategories,
      businessCount,
    };
  }
}
