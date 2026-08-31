import { Kysely, sql } from 'kysely';

export async function up(db: Kysely<any>): Promise<void> {
  // 1. Users
  await db.schema
    .createTable('users')
    .addColumn('id', 'varchar(36)', (col) => col.primaryKey())
    .addColumn('name', 'varchar(255)', (col) => col.notNull())
    .addColumn('email', 'varchar(255)', (col) => col.notNull().unique())
    .addColumn('password_hash', 'varchar(255)')
    .addColumn('google_id', 'varchar(255)', (col) => col.unique())
    .addColumn('avatar_url', 'text')
    .addColumn('created_at', 'timestamptz', (col) => col.defaultTo(sql`CURRENT_TIMESTAMP`).notNull())
    .addColumn('updated_at', 'timestamptz', (col) => col.defaultTo(sql`CURRENT_TIMESTAMP`).notNull())
    .execute();

  // 2. Workspaces
  await db.schema
    .createTable('workspaces')
    .addColumn('id', 'varchar(36)', (col) => col.primaryKey())
    .addColumn('owner_id', 'varchar(36)', (col) => col.references('users.id').onDelete('cascade').notNull())
    .addColumn('name', 'varchar(255)', (col) => col.notNull())
    .addColumn('slug', 'varchar(255)', (col) => col.notNull().unique())
    .addColumn('created_at', 'timestamptz', (col) => col.defaultTo(sql`CURRENT_TIMESTAMP`).notNull())
    .execute();

  // 3. Pages
  await db.schema
    .createTable('pages')
    .addColumn('id', 'varchar(36)', (col) => col.primaryKey())
    .addColumn('workspace_id', 'varchar(36)', (col) => col.references('workspaces.id').onDelete('cascade').notNull())
    .addColumn('name', 'varchar(255)', (col) => col.notNull())
    .addColumn('slug', 'varchar(255)', (col) => col.notNull())
    .addColumn('status', 'varchar(20)', (col) => col.defaultTo('DRAFT').notNull())
    .addColumn('preview_token', 'varchar(64)', (col) => col.unique())
    .addColumn('theme_json', 'jsonb', (col) => col.defaultTo('{}').notNull())
    .addColumn('created_at', 'timestamptz', (col) => col.defaultTo(sql`CURRENT_TIMESTAMP`).notNull())
    .addColumn('updated_at', 'timestamptz', (col) => col.defaultTo(sql`CURRENT_TIMESTAMP`).notNull())
    .addUniqueConstraint('unique_workspace_slug', ['workspace_id', 'slug'])
    .execute();

  // 4. Products (page_id UNIQUE ensures 1 Page = 1 Product)
  await db.schema
    .createTable('products')
    .addColumn('id', 'varchar(36)', (col) => col.primaryKey())
    .addColumn('page_id', 'varchar(36)', (col) => col.references('pages.id').onDelete('cascade').notNull().unique())
    .addColumn('workspace_id', 'varchar(36)', (col) => col.references('workspaces.id').onDelete('cascade').notNull())
    .addColumn('name', 'varchar(255)', (col) => col.notNull())
    .addColumn('brand', 'varchar(255)')
    .addColumn('description', 'text')
    .addColumn('sku', 'varchar(100)')
    .addColumn('currency', 'varchar(10)', (col) => col.defaultTo('USD').notNull())
    .addColumn('base_price', 'numeric(10, 2)', (col) => col.notNull())
    .addColumn('compare_at_price', 'numeric(10, 2)')
    .addColumn('min_qty', 'integer', (col) => col.defaultTo(1).notNull())
    .addColumn('max_qty', 'integer')
    .addColumn('created_at', 'timestamptz', (col) => col.defaultTo(sql`CURRENT_TIMESTAMP`).notNull())
    .addColumn('updated_at', 'timestamptz', (col) => col.defaultTo(sql`CURRENT_TIMESTAMP`).notNull())
    .execute();

  // 5. Product Images
  await db.schema
    .createTable('product_images')
    .addColumn('id', 'varchar(36)', (col) => col.primaryKey())
    .addColumn('product_id', 'varchar(36)', (col) => col.references('products.id').onDelete('cascade').notNull())
    .addColumn('url', 'text', (col) => col.notNull())
    .addColumn('alt_text', 'varchar(255)')
    .addColumn('display_order', 'integer', (col) => col.defaultTo(0).notNull())
    .addColumn('is_cover', 'boolean', (col) => col.defaultTo(false).notNull())
    .execute();

  // 6. Attributes & Options
  await db.schema
    .createTable('attributes')
    .addColumn('id', 'varchar(36)', (col) => col.primaryKey())
    .addColumn('product_id', 'varchar(36)', (col) => col.references('products.id').onDelete('cascade').notNull())
    .addColumn('name', 'varchar(100)', (col) => col.notNull())
    .addColumn('type', 'varchar(50)', (col) => col.notNull())
    .addColumn('display_order', 'integer', (col) => col.defaultTo(0).notNull())
    .execute();

  await db.schema
    .createTable('attribute_options')
    .addColumn('id', 'varchar(36)', (col) => col.primaryKey())
    .addColumn('attribute_id', 'varchar(36)', (col) => col.references('attributes.id').onDelete('cascade').notNull())
    .addColumn('value', 'varchar(100)', (col) => col.notNull())
    .addColumn('color_code', 'varchar(30)')
    .addColumn('image_url', 'text')
    .addColumn('display_order', 'integer', (col) => col.defaultTo(0).notNull())
    .execute();

  // 7. Variants
  await db.schema
    .createTable('variants')
    .addColumn('id', 'varchar(36)', (col) => col.primaryKey())
    .addColumn('product_id', 'varchar(36)', (col) => col.references('products.id').onDelete('cascade').notNull())
    .addColumn('sku', 'varchar(100)')
    .addColumn('price', 'numeric(10, 2)')
    .addColumn('compare_at_price', 'numeric(10, 2)')
    .addColumn('stock', 'integer', (col) => col.defaultTo(0).notNull())
    .addColumn('image_url', 'text')
    .addColumn('enabled', 'boolean', (col) => col.defaultTo(true).notNull())
    .addColumn('attributes_json', 'jsonb', (col) => col.defaultTo('{}').notNull())
    .execute();

  // 8. Sections
  await db.schema
    .createTable('sections')
    .addColumn('id', 'varchar(36)', (col) => col.primaryKey())
    .addColumn('page_id', 'varchar(36)', (col) => col.references('pages.id').onDelete('cascade').notNull())
    .addColumn('type', 'varchar(50)', (col) => col.notNull())
    .addColumn('design_variant', 'varchar(50)', (col) => col.defaultTo('Classic').notNull())
    .addColumn('display_order', 'integer', (col) => col.defaultTo(0).notNull())
    .addColumn('is_visible', 'boolean', (col) => col.defaultTo(true).notNull())
    .addColumn('content_json', 'jsonb', (col) => col.defaultTo('{}').notNull())
    .addColumn('style_json', 'jsonb', (col) => col.defaultTo('{}').notNull())
    .execute();

  // 9. Templates
  await db.schema
    .createTable('templates')
    .addColumn('id', 'varchar(36)', (col) => col.primaryKey())
    .addColumn('workspace_id', 'varchar(36)', (col) => col.references('workspaces.id').onDelete('cascade'))
    .addColumn('name', 'varchar(255)', (col) => col.notNull())
    .addColumn('category', 'varchar(100)')
    .addColumn('is_system', 'boolean', (col) => col.defaultTo(false).notNull())
    .addColumn('theme_json', 'jsonb', (col) => col.defaultTo('{}').notNull())
    .addColumn('sections_json', 'jsonb', (col) => col.defaultTo('[]').notNull())
    .execute();

  // 10. Coupons
  await db.schema
    .createTable('coupons')
    .addColumn('id', 'varchar(36)', (col) => col.primaryKey())
    .addColumn('workspace_id', 'varchar(36)', (col) => col.references('workspaces.id').onDelete('cascade').notNull())
    .addColumn('code', 'varchar(50)', (col) => col.notNull().unique())
    .addColumn('discount_type', 'varchar(20)', (col) => col.notNull())
    .addColumn('discount_value', 'numeric(10, 2)', (col) => col.notNull())
    .addColumn('min_order_amount', 'numeric(10, 2)', (col) => col.defaultTo(0).notNull())
    .addColumn('min_quantity', 'integer', (col) => col.defaultTo(1).notNull())
    .addColumn('usage_limit', 'integer')
    .addColumn('used_count', 'integer', (col) => col.defaultTo(0).notNull())
    .addColumn('start_date', 'timestamptz')
    .addColumn('expiry_date', 'timestamptz')
    .addColumn('is_active', 'boolean', (col) => col.defaultTo(true).notNull())
    .execute();

  // 11. Orders & Order Items
  await db.schema
    .createTable('orders')
    .addColumn('id', 'varchar(36)', (col) => col.primaryKey())
    .addColumn('order_number', 'varchar(50)', (col) => col.notNull().unique())
    .addColumn('workspace_id', 'varchar(36)', (col) => col.references('workspaces.id').onDelete('cascade').notNull())
    .addColumn('page_id', 'varchar(36)', (col) => col.references('pages.id').onDelete('set null'))
    .addColumn('customer_name', 'varchar(255)', (col) => col.notNull())
    .addColumn('customer_phone', 'varchar(50)', (col) => col.notNull())
    .addColumn('customer_address', 'text', (col) => col.notNull())
    .addColumn('customer_city', 'varchar(100)', (col) => col.notNull())
    .addColumn('customer_email', 'varchar(255)')
    .addColumn('order_note', 'text')
    .addColumn('status', 'varchar(30)', (col) => col.defaultTo('NEW').notNull())
    .addColumn('subtotal', 'numeric(10, 2)', (col) => col.notNull())
    .addColumn('qty_discount', 'numeric(10, 2)', (col) => col.defaultTo(0).notNull())
    .addColumn('coupon_discount', 'numeric(10, 2)', (col) => col.defaultTo(0).notNull())
    .addColumn('delivery_fee', 'numeric(10, 2)', (col) => col.defaultTo(0).notNull())
    .addColumn('final_total', 'numeric(10, 2)', (col) => col.notNull())
    .addColumn('tracking_number', 'varchar(100)')
    .addColumn('created_at', 'timestamptz', (col) => col.defaultTo(sql`CURRENT_TIMESTAMP`).notNull())
    .addColumn('updated_at', 'timestamptz', (col) => col.defaultTo(sql`CURRENT_TIMESTAMP`).notNull())
    .execute();

  await db.schema
    .createTable('order_items')
    .addColumn('id', 'varchar(36)', (col) => col.primaryKey())
    .addColumn('order_id', 'varchar(36)', (col) => col.references('orders.id').onDelete('cascade').notNull())
    .addColumn('product_id', 'varchar(36)')
    .addColumn('variant_id', 'varchar(36)')
    .addColumn('product_name', 'varchar(255)', (col) => col.notNull())
    .addColumn('variant_name', 'varchar(255)')
    .addColumn('attributes_snapshot_json', 'jsonb', (col) => col.defaultTo('{}').notNull())
    .addColumn('unit_price', 'numeric(10, 2)', (col) => col.notNull())
    .addColumn('quantity', 'integer', (col) => col.notNull())
    .addColumn('discounts', 'numeric(10, 2)', (col) => col.defaultTo(0).notNull())
    .addColumn('total_price', 'numeric(10, 2)', (col) => col.notNull())
    .execute();

  // 12. Analytics Events
  await db.schema
    .createTable('analytics_events')
    .addColumn('id', 'varchar(36)', (col) => col.primaryKey())
    .addColumn('workspace_id', 'varchar(36)', (col) => col.references('workspaces.id').onDelete('cascade').notNull())
    .addColumn('page_id', 'varchar(36)', (col) => col.references('pages.id').onDelete('cascade').notNull())
    .addColumn('event_type', 'varchar(50)', (col) => col.notNull())
    .addColumn('visitor_id', 'varchar(100)')
    .addColumn('metadata_json', 'jsonb', (col) => col.defaultTo('{}').notNull())
    .addColumn('created_at', 'timestamptz', (col) => col.defaultTo(sql`CURRENT_TIMESTAMP`).notNull())
    .execute();

  await db.schema
    .createIndex('idx_analytics_page_event')
    .on('analytics_events')
    .columns(['page_id', 'event_type', 'created_at'])
    .execute();
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema.dropTable('analytics_events').execute();
  await db.schema.dropTable('order_items').execute();
  await db.schema.dropTable('orders').execute();
  await db.schema.dropTable('coupons').execute();
  await db.schema.dropTable('templates').execute();
  await db.schema.dropTable('sections').execute();
  await db.schema.dropTable('variants').execute();
  await db.schema.dropTable('attribute_options').execute();
  await db.schema.dropTable('attributes').execute();
  await db.schema.dropTable('product_images').execute();
  await db.schema.dropTable('products').execute();
  await db.schema.dropTable('pages').execute();
  await db.schema.dropTable('workspaces').execute();
  await db.schema.dropTable('users').execute();
}