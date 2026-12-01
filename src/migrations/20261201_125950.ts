import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "productGrid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_productGrid_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  ALTER TABLE "customization" ADD COLUMN "shop_page_id" integer;
  ALTER TABLE "productGrid" ADD CONSTRAINT "productGrid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_productGrid_v" ADD CONSTRAINT "_productGrid_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "productGrid_order_idx" ON "productGrid" USING btree ("_order");
  CREATE INDEX "productGrid_parent_id_idx" ON "productGrid" USING btree ("_parent_id");
  CREATE INDEX "productGrid_path_idx" ON "productGrid" USING btree ("_path");
  CREATE INDEX "productGrid_locale_idx" ON "productGrid" USING btree ("_locale");
  CREATE INDEX "_productGrid_v_order_idx" ON "_productGrid_v" USING btree ("_order");
  CREATE INDEX "_productGrid_v_parent_id_idx" ON "_productGrid_v" USING btree ("_parent_id");
  CREATE INDEX "_productGrid_v_path_idx" ON "_productGrid_v" USING btree ("_path");
  CREATE INDEX "_productGrid_v_locale_idx" ON "_productGrid_v" USING btree ("_locale");
  ALTER TABLE "customization" ADD CONSTRAINT "customization_shop_page_id_pages_id_fk" FOREIGN KEY ("shop_page_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "customization_shop_page_idx" ON "customization" USING btree ("shop_page_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "productGrid" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_productGrid_v" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "productGrid" CASCADE;
  DROP TABLE "_productGrid_v" CASCADE;
  ALTER TABLE "customization" DROP CONSTRAINT "customization_shop_page_id_pages_id_fk";
  
  DROP INDEX "customization_shop_page_idx";
  ALTER TABLE "customization" DROP COLUMN "shop_page_id";`)
}
