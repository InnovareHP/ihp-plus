import { Migration } from '@medusajs/framework/mikro-orm/migrations'

export class Migration20261215000000 extends Migration {
  async up() {
    this.addSql(`create table if not exists shop_review (
      id text primary key, customer_id text not null, product_id text not null,
      rating integer not null check (rating between 1 and 5), comment text not null,
      photo text, created_at timestamptz not null default now(),
      updated_at timestamptz not null default now(), deleted_at timestamptz
    )`)
    this.addSql('create unique index if not exists shop_review_buyer on shop_review(product_id, customer_id) where deleted_at is null')
  }

  async down() {
    this.addSql('drop table if exists shop_review')
  }
}
