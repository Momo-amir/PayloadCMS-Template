import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_products_cta_links_link_type" AS ENUM('reference', 'custom');
  CREATE TYPE "public"."enum_products_cta_links_link_appearance" AS ENUM('default', 'outline', 'link', 'secondary', 'tertiary');
  CREATE TYPE "public"."enum__products_cta_v_links_link_type" AS ENUM('reference', 'custom');
  CREATE TYPE "public"."enum__products_cta_v_links_link_appearance" AS ENUM('default', 'outline', 'link', 'secondary', 'tertiary');
  CREATE TABLE "products_cta_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_products_cta_links_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_url" varchar,
  	"link_appearance" "enum_products_cta_links_link_appearance" DEFAULT 'default'
  );
  
  CREATE TABLE "products_cta_links_locales" (
  	"link_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "products_cta" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"centered" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "products_cta_locales" (
  	"rich_text" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "_products_cta_v_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum__products_cta_v_links_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_url" varchar,
  	"link_appearance" "enum__products_cta_v_links_link_appearance" DEFAULT 'default',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_products_cta_v_links_locales" (
  	"link_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_products_cta_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"centered" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_products_cta_v_locales" (
  	"rich_text" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "products_cta_links" ADD CONSTRAINT "products_cta_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products_cta"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_cta_links_locales" ADD CONSTRAINT "products_cta_links_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products_cta_links"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_cta" ADD CONSTRAINT "products_cta_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_cta_locales" ADD CONSTRAINT "products_cta_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products_cta"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_cta_v_links" ADD CONSTRAINT "_products_cta_v_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_products_cta_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_cta_v_links_locales" ADD CONSTRAINT "_products_cta_v_links_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_products_cta_v_links"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_cta_v" ADD CONSTRAINT "_products_cta_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_products_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_cta_v_locales" ADD CONSTRAINT "_products_cta_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_products_cta_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "products_cta_links_order_idx" ON "products_cta_links" USING btree ("_order");
  CREATE INDEX "products_cta_links_parent_id_idx" ON "products_cta_links" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "products_cta_links_locales_locale_parent_id_unique" ON "products_cta_links_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "products_cta_links_locales_parent_id_idx" ON "products_cta_links_locales" USING btree ("_parent_id");
  CREATE INDEX "products_cta_order_idx" ON "products_cta" USING btree ("_order");
  CREATE INDEX "products_cta_parent_id_idx" ON "products_cta" USING btree ("_parent_id");
  CREATE INDEX "products_cta_path_idx" ON "products_cta" USING btree ("_path");
  CREATE UNIQUE INDEX "products_cta_locales_locale_parent_id_unique" ON "products_cta_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "products_cta_locales_parent_id_idx" ON "products_cta_locales" USING btree ("_parent_id");
  CREATE INDEX "_products_cta_v_links_order_idx" ON "_products_cta_v_links" USING btree ("_order");
  CREATE INDEX "_products_cta_v_links_parent_id_idx" ON "_products_cta_v_links" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_products_cta_v_links_locales_locale_parent_id_unique" ON "_products_cta_v_links_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_products_cta_v_links_locales_parent_id_idx" ON "_products_cta_v_links_locales" USING btree ("_parent_id");
  CREATE INDEX "_products_cta_v_order_idx" ON "_products_cta_v" USING btree ("_order");
  CREATE INDEX "_products_cta_v_parent_id_idx" ON "_products_cta_v" USING btree ("_parent_id");
  CREATE INDEX "_products_cta_v_path_idx" ON "_products_cta_v" USING btree ("_path");
  CREATE UNIQUE INDEX "_products_cta_v_locales_locale_parent_id_unique" ON "_products_cta_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_products_cta_v_locales_parent_id_idx" ON "_products_cta_v_locales" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "products_cta_links" CASCADE;
  DROP TABLE "products_cta_links_locales" CASCADE;
  DROP TABLE "products_cta" CASCADE;
  DROP TABLE "products_cta_locales" CASCADE;
  DROP TABLE "_products_cta_v_links" CASCADE;
  DROP TABLE "_products_cta_v_links_locales" CASCADE;
  DROP TABLE "_products_cta_v" CASCADE;
  DROP TABLE "_products_cta_v_locales" CASCADE;
  DROP TYPE "public"."enum_products_cta_links_link_type";
  DROP TYPE "public"."enum_products_cta_links_link_appearance";
  DROP TYPE "public"."enum__products_cta_v_links_link_type";
  DROP TYPE "public"."enum__products_cta_v_links_link_appearance";`)
}
