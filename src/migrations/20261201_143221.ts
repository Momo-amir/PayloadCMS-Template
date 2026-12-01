import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_audVariants_variants_audience" AS ENUM('everyone', 'loggedOut', 'loggedIn');
  CREATE TYPE "public"."enum_pages_content_access" AS ENUM('everyone', 'loggedIn');
  CREATE TYPE "public"."enum__audVariants_v_variants_audience" AS ENUM('everyone', 'loggedOut', 'loggedIn');
  CREATE TYPE "public"."enum__pages_v_version_content_access" AS ENUM('everyone', 'loggedIn');
  CREATE TYPE "public"."enum_posts_content_access" AS ENUM('everyone', 'loggedIn');
  CREATE TYPE "public"."enum__posts_v_version_content_access" AS ENUM('everyone', 'loggedIn');
  CREATE TABLE "audVariants_variants" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"audience" "enum_audVariants_variants_audience"
  );
  
  CREATE TABLE "audVariants" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "_audVariants_v_variants" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"audience" "enum__audVariants_v_variants_audience",
  	"_uuid" varchar
  );
  
  CREATE TABLE "_audVariants_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  ALTER TABLE "pages_blocks_account_details_block" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_order_history_block" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_address_book_block" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_account_details_block" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_order_history_block" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_address_book_block" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "pages_blocks_account_details_block" CASCADE;
  DROP TABLE "pages_blocks_order_history_block" CASCADE;
  DROP TABLE "pages_blocks_address_book_block" CASCADE;
  DROP TABLE "_pages_v_blocks_account_details_block" CASCADE;
  DROP TABLE "_pages_v_blocks_order_history_block" CASCADE;
  DROP TABLE "_pages_v_blocks_address_book_block" CASCADE;
  ALTER TABLE "customization" DROP CONSTRAINT "customization_login_page_id_pages_id_fk";
  
  ALTER TABLE "customization" DROP CONSTRAINT "customization_account_page_id_pages_id_fk";
  
  DROP INDEX "customization_login_page_idx";
  DROP INDEX "customization_account_page_idx";
  ALTER TABLE "login_config_locales" ALTER COLUMN "logged_out_message" SET DEFAULT 'You need to sign in to view this content.';
  ALTER TABLE "pages" ADD COLUMN "content_access" "enum_pages_content_access" DEFAULT 'everyone';
  ALTER TABLE "_pages_v" ADD COLUMN "version_content_access" "enum__pages_v_version_content_access" DEFAULT 'everyone';
  ALTER TABLE "posts" ADD COLUMN "content_access" "enum_posts_content_access" DEFAULT 'everyone';
  ALTER TABLE "_posts_v" ADD COLUMN "version_content_access" "enum__posts_v_version_content_access" DEFAULT 'everyone';
  ALTER TABLE "audVariants_variants" ADD CONSTRAINT "audVariants_variants_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."audVariants"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "audVariants" ADD CONSTRAINT "audVariants_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_audVariants_v_variants" ADD CONSTRAINT "_audVariants_v_variants_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_audVariants_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_audVariants_v" ADD CONSTRAINT "_audVariants_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "audVariants_variants_order_idx" ON "audVariants_variants" USING btree ("_order");
  CREATE INDEX "audVariants_variants_parent_id_idx" ON "audVariants_variants" USING btree ("_parent_id");
  CREATE INDEX "audVariants_variants_locale_idx" ON "audVariants_variants" USING btree ("_locale");
  CREATE INDEX "audVariants_order_idx" ON "audVariants" USING btree ("_order");
  CREATE INDEX "audVariants_parent_id_idx" ON "audVariants" USING btree ("_parent_id");
  CREATE INDEX "audVariants_path_idx" ON "audVariants" USING btree ("_path");
  CREATE INDEX "audVariants_locale_idx" ON "audVariants" USING btree ("_locale");
  CREATE INDEX "_audVariants_v_variants_order_idx" ON "_audVariants_v_variants" USING btree ("_order");
  CREATE INDEX "_audVariants_v_variants_parent_id_idx" ON "_audVariants_v_variants" USING btree ("_parent_id");
  CREATE INDEX "_audVariants_v_variants_locale_idx" ON "_audVariants_v_variants" USING btree ("_locale");
  CREATE INDEX "_audVariants_v_order_idx" ON "_audVariants_v" USING btree ("_order");
  CREATE INDEX "_audVariants_v_parent_id_idx" ON "_audVariants_v" USING btree ("_parent_id");
  CREATE INDEX "_audVariants_v_path_idx" ON "_audVariants_v" USING btree ("_path");
  CREATE INDEX "_audVariants_v_locale_idx" ON "_audVariants_v" USING btree ("_locale");
  ALTER TABLE "customization" DROP COLUMN "login_page_id";
  ALTER TABLE "customization" DROP COLUMN "account_page_id";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "pages_blocks_account_details_block" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_order_history_block" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_address_book_block" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_account_details_block" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_order_history_block" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_address_book_block" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  ALTER TABLE "audVariants_variants" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "audVariants" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_audVariants_v_variants" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_audVariants_v" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "audVariants_variants" CASCADE;
  DROP TABLE "audVariants" CASCADE;
  DROP TABLE "_audVariants_v_variants" CASCADE;
  DROP TABLE "_audVariants_v" CASCADE;
  ALTER TABLE "login_config_locales" ALTER COLUMN "logged_out_message" SET DEFAULT 'You need to sign in to view your account.';
  ALTER TABLE "customization" ADD COLUMN "login_page_id" integer;
  ALTER TABLE "customization" ADD COLUMN "account_page_id" integer;
  ALTER TABLE "pages_blocks_account_details_block" ADD CONSTRAINT "pages_blocks_account_details_block_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_order_history_block" ADD CONSTRAINT "pages_blocks_order_history_block_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_address_book_block" ADD CONSTRAINT "pages_blocks_address_book_block_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_account_details_block" ADD CONSTRAINT "_pages_v_blocks_account_details_block_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_order_history_block" ADD CONSTRAINT "_pages_v_blocks_order_history_block_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_address_book_block" ADD CONSTRAINT "_pages_v_blocks_address_book_block_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_account_details_block_order_idx" ON "pages_blocks_account_details_block" USING btree ("_order");
  CREATE INDEX "pages_blocks_account_details_block_parent_id_idx" ON "pages_blocks_account_details_block" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_account_details_block_path_idx" ON "pages_blocks_account_details_block" USING btree ("_path");
  CREATE INDEX "pages_blocks_account_details_block_locale_idx" ON "pages_blocks_account_details_block" USING btree ("_locale");
  CREATE INDEX "pages_blocks_order_history_block_order_idx" ON "pages_blocks_order_history_block" USING btree ("_order");
  CREATE INDEX "pages_blocks_order_history_block_parent_id_idx" ON "pages_blocks_order_history_block" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_order_history_block_path_idx" ON "pages_blocks_order_history_block" USING btree ("_path");
  CREATE INDEX "pages_blocks_order_history_block_locale_idx" ON "pages_blocks_order_history_block" USING btree ("_locale");
  CREATE INDEX "pages_blocks_address_book_block_order_idx" ON "pages_blocks_address_book_block" USING btree ("_order");
  CREATE INDEX "pages_blocks_address_book_block_parent_id_idx" ON "pages_blocks_address_book_block" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_address_book_block_path_idx" ON "pages_blocks_address_book_block" USING btree ("_path");
  CREATE INDEX "pages_blocks_address_book_block_locale_idx" ON "pages_blocks_address_book_block" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_account_details_block_order_idx" ON "_pages_v_blocks_account_details_block" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_account_details_block_parent_id_idx" ON "_pages_v_blocks_account_details_block" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_account_details_block_path_idx" ON "_pages_v_blocks_account_details_block" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_account_details_block_locale_idx" ON "_pages_v_blocks_account_details_block" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_order_history_block_order_idx" ON "_pages_v_blocks_order_history_block" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_order_history_block_parent_id_idx" ON "_pages_v_blocks_order_history_block" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_order_history_block_path_idx" ON "_pages_v_blocks_order_history_block" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_order_history_block_locale_idx" ON "_pages_v_blocks_order_history_block" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_address_book_block_order_idx" ON "_pages_v_blocks_address_book_block" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_address_book_block_parent_id_idx" ON "_pages_v_blocks_address_book_block" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_address_book_block_path_idx" ON "_pages_v_blocks_address_book_block" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_address_book_block_locale_idx" ON "_pages_v_blocks_address_book_block" USING btree ("_locale");
  ALTER TABLE "customization" ADD CONSTRAINT "customization_login_page_id_pages_id_fk" FOREIGN KEY ("login_page_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "customization" ADD CONSTRAINT "customization_account_page_id_pages_id_fk" FOREIGN KEY ("account_page_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "customization_login_page_idx" ON "customization" USING btree ("login_page_id");
  CREATE INDEX "customization_account_page_idx" ON "customization" USING btree ("account_page_id");
  ALTER TABLE "pages" DROP COLUMN "content_access";
  ALTER TABLE "_pages_v" DROP COLUMN "version_content_access";
  ALTER TABLE "posts" DROP COLUMN "content_access";
  ALTER TABLE "_posts_v" DROP COLUMN "version_content_access";
  DROP TYPE "public"."enum_audVariants_variants_audience";
  DROP TYPE "public"."enum_pages_content_access";
  DROP TYPE "public"."enum__audVariants_v_variants_audience";
  DROP TYPE "public"."enum__pages_v_version_content_access";
  DROP TYPE "public"."enum_posts_content_access";
  DROP TYPE "public"."enum__posts_v_version_content_access";`)
}
