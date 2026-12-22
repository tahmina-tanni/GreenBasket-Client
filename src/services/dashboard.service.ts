import { api } from "@/lib/api/client";
import { toQuery } from "@/lib/query";
import type { OrderStatus } from "@/types/commerce";
import type { Category, ManagedProduct, ManagedStore } from "@/types/catalog";
import type {
  AdminOrderRow,
  AdminOverview,
  AssignableManager,
  CustomerOverview,
  ManagerAccount,
  ManagerOverview,
  StoreOrderDetails,
  TransactionRow,
} from "@/types/dashboard";

type Filters = Record<string, string | number | undefined>;

export interface StoreInput {
  name?: string;
  description?: string;
  logo?: string;
  coverImage?: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  deliveryCharge?: number;
  status?: "active" | "inactive";
  /** Empty string unassigns the manager. */
  manager?: string;
}

export interface CategoryInput {
  name?: string;
  description?: string;
  image?: string;
  isActive?: boolean;
}

export interface ProductInput {
  name: string;
  category: string;
  description: string;
  images: string[];
  unit: string;
  unitQuantity: number;
  price: number;
  discountPrice: number | null;
  stock: number;
  lowStockThreshold: number;
  isActive: boolean;
  isFeatured: boolean;
}

/** Administrator endpoints. The API checks the role on every request. */
export const adminService = {
  overview: (signal?: AbortSignal) =>
    api.get<{ overview: AdminOverview }>("/admin/overview", { signal }),

  listOrders: (filters: Filters, signal?: AbortSignal) =>
    api.get<{ orders: AdminOrderRow[] }>(`/admin/orders${toQuery(filters)}`, { signal }),
  listTransactions: (filters: Filters, signal?: AbortSignal) =>
    api.get<{ transactions: TransactionRow[] }>(`/admin/transactions${toQuery(filters)}`, {
      signal,
    }),
  listProducts: (filters: Filters, signal?: AbortSignal) =>
    api.get<{ products: ManagedProduct[] }>(`/admin/products${toQuery(filters)}`, { signal }),

  listStores: (filters: Filters, signal?: AbortSignal) =>
    api.get<{ stores: ManagedStore[] }>(`/admin/stores${toQuery(filters)}`, { signal }),
  createStore: (input: StoreInput) => api.post<{ store: ManagedStore }>("/admin/stores", input),
  updateStore: (id: string, input: StoreInput) =>
    api.patch<{ store: ManagedStore }>(`/admin/stores/${id}`, input),
  assignableManagers: (signal?: AbortSignal) =>
    api.get<{ managers: AssignableManager[] }>("/admin/stores/assignable-managers", { signal }),

  listCategories: (filters: Filters, signal?: AbortSignal) =>
    api.get<{ categories: Category[] }>(`/admin/categories${toQuery(filters)}`, { signal }),
  createCategory: (input: CategoryInput) =>
    api.post<{ category: Category }>("/admin/categories", input),
  updateCategory: (id: string, input: CategoryInput) =>
    api.patch<{ category: Category }>(`/admin/categories/${id}`, input),
  deleteCategory: (id: string) => api.delete<{ id: string }>(`/admin/categories/${id}`),

  listManagers: (filters: Filters, signal?: AbortSignal) =>
    api.get<{ managers: ManagerAccount[] }>(`/admin/managers${toQuery(filters)}`, { signal }),
  setManagerStatus: (id: string, status: "active" | "inactive") =>
    api.patch<{ manager: { id: string } }>(`/admin/managers/${id}/status`, { status }),
};

/** Store Manager endpoints. The API always uses the store assigned to the signed-in manager. */
export const managerService = {
  overview: (signal?: AbortSignal) =>
    api.get<{ overview: ManagerOverview }>("/manager/overview", { signal }),

  listOrders: (filters: Filters, signal?: AbortSignal) =>
    api.get<{ orders: AdminOrderRow[] }>(`/manager/orders${toQuery(filters)}`, { signal }),
  getOrder: (id: string, signal?: AbortSignal) =>
    api.get<StoreOrderDetails>(`/manager/orders/${encodeURIComponent(id)}`, { signal }),
  updateOrderStatus: (id: string, status: OrderStatus, reason?: string) =>
    api.patch<StoreOrderDetails>(`/manager/orders/${id}/status`, { status, reason }),
  /** Records the cash of a delivered COD order; the API refuses it for anything else. */
  collectPayment: (id: string) =>
    api.post<StoreOrderDetails>(`/manager/orders/${id}/collect-payment`),

  getStore: (signal?: AbortSignal) =>
    api.get<{ store: ManagedStore }>("/manager/store", { signal }),
  updateStore: (input: StoreInput) => api.patch<{ store: ManagedStore }>("/manager/store", input),

  listProducts: (filters: Filters, signal?: AbortSignal) =>
    api.get<{ products: ManagedProduct[] }>(`/manager/products${toQuery(filters)}`, { signal }),
  getProduct: (id: string, signal?: AbortSignal) =>
    api.get<{ product: ManagedProduct }>(`/manager/products/${encodeURIComponent(id)}`, { signal }),
  createProduct: (input: ProductInput) =>
    api.post<{ product: ManagedProduct }>("/manager/products", input),
  updateProduct: (id: string, input: Partial<ProductInput>) =>
    api.patch<{ product: ManagedProduct }>(`/manager/products/${id}`, input),
  deleteProduct: (id: string) => api.delete<{ id: string }>(`/manager/products/${id}`),
};

/** The signed-in customer's own figures. */
export const customerService = {
  overview: (signal?: AbortSignal) =>
    api.get<{ overview: CustomerOverview }>("/customer/overview", { signal }),
};

/** Image uploads go through the API, which holds the Cloudinary credentials. */
export const uploadService = {
  uploadImage: (file: File) => {
    const form = new FormData();
    form.append("image", file);
    return api.post<{ image: { url: string; publicId: string } }>("/uploads/image", form);
  },
  /** Deletes an upload that was never saved; the API refuses when it is in use. */
  discardImage: (url: string) => api.post<undefined>("/uploads/discard", { url }),
};
