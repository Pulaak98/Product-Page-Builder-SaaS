import { Generated, ColumnType } from 'kysely';

export interface UsersTable {
  id: string;
  name: string;
  email: string;
  password_hash: string | null;
  google_id: string | null;
  avatar_url: string | null;
  created_at: Generated<Date>;
  updated_at: Generated<Date>;
}

export interface WorkspacesTable {
  id: string;
  owner_id: string;
  name: string;
  slug: string;
  created_at: Generated<Date>;
}

export interface PagesTable {
  id: string;
  workspace_id: string;
  name: string;
  slug: string;
  status: 'DRAFT' | 'PUBLISHED' | 'UNPUBLISHED';
  preview_token: string | null;
  theme_json: ColumnType<Record<string, any>, string | Record<string, any>, string | Record<string, any>>;
  created_at: Generated<Date>;
  updated_at: Generated<Date>;
}

export interface ProductsTable {
  id: string;
  page_id: string; // UNIQUE constraint in database!
  workspace_id: string;
  name: string;
  brand: string | null;
  description: string | null;
  sku: string | null;
  currency: string;
  base_price: number;
  compare_at_price: number | null;
  min_qty: number;
  max_qty: number | null;
  created_at: Generated<Date>;
  updated_at: Generated<Date>;
}

export interface ProductImagesTable {
  id: string;
  product_id: string;
  url: string;
  alt_text: string | null;
  display_order: number;
  is_cover: boolean;
}

export interface AttributesTable {
  id: string;
  product_id: string;
  name: string;
  type: 'BUTTON' | 'DROPDOWN' | 'COLOR_SWATCH' | 'IMAGE_SWATCH';
  display_order: number;
}

export interface AttributeOptionsTable {
  id: string;
  attribute_id: string;
  value: string;
  color_code: string | null;
  image_url: string | null;
  display_order: number;
}

export interface VariantsTable {
  id: string;
  product_id: string;
  sku: string | null;
  price: number | null;
  compare_at_price: number | null;
  stock: number;
  image_url: string | null;
  enabled: boolean;
  attributes_json: ColumnType<Record<string, any>, string | Record<string, any>, string | Record<string, any>>;
}

export interface SectionsTable {
  id: string;
  page_id: string;
  type: string;
  design_variant: string;
  display_order: number;
  is_visible: boolean;
  content_json: ColumnType<Record<string, any>, string | Record<string, any>, string | Record<string, any>>;
  style_json: ColumnType<Record<string, any>, string | Record<string, any>, string | Record<string, any>>;
}

export interface TemplatesTable {
  id: string;
  workspace_id: string | null;
  name: string;
  category: string | null;
  is_system: boolean;
  theme_json: ColumnType<Record<string, any>, string | Record<string, any>, string | Record<string, any>>;
  sections_json: ColumnType<any[], string | any[], string | any[]>;
}

export interface CouponsTable {
  id: string;
  workspace_id: string;
  code: string;
  discount_type: 'PERCENTAGE' | 'FIXED_AMOUNT';
  discount_value: number;
  min_order_amount: number;
  min_quantity: number;
  usage_limit: number | null;
  used_count: number;
  start_date: Date | null;
  expiry_date: Date | null;
  is_active: boolean;
}

export interface OrdersTable {
  id: string;
  order_number: string;
  workspace_id: string;
  page_id: string | null;
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  customer_city: string;
  customer_email: string | null;
  order_note: string | null;
  status: 'NEW' | 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  subtotal: number;
  qty_discount: number;
  coupon_discount: number;
  delivery_fee: number;
  final_total: number;
  tracking_number: string | null;
  created_at: Generated<Date>;
  updated_at: Generated<Date>;
}

export interface OrderItemsTable {
  id: string;
  order_id: string;
  product_id: string | null;
  variant_id: string | null;
  product_name: string;
  variant_name: string | null;
  attributes_snapshot_json: ColumnType<Record<string, any>, string | Record<string, any>, string | Record<string, any>>;
  unit_price: number;
  quantity: number;
  discounts: number;
  total_price: number;
}

export interface AnalyticsEventsTable {
  id: string;
  workspace_id: string;
  page_id: string;
  event_type: string;
  visitor_id: string | null;
  metadata_json: ColumnType<Record<string, any>, string | Record<string, any>, string | Record<string, any>>;
  created_at: Generated<Date>;
}

export interface Database {
  users: UsersTable;
  workspaces: WorkspacesTable;
  pages: PagesTable;
  products: ProductsTable;
  product_images: ProductImagesTable;
  attributes: AttributesTable;
  attribute_options: AttributeOptionsTable;
  variants: VariantsTable;
  sections: SectionsTable;
  templates: TemplatesTable;
  coupons: CouponsTable;
  orders: OrdersTable;
  order_items: OrderItemsTable;
  analytics_events: AnalyticsEventsTable;
}
