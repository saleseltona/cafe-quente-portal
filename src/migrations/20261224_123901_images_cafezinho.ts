import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "posts" ADD COLUMN "image_url" varchar;
  ALTER TABLE "posts" ADD COLUMN "image_credit" varchar;
  ALTER TABLE "_posts_v" ADD COLUMN "version_image_url" varchar;
  ALTER TABLE "_posts_v" ADD COLUMN "version_image_credit" varchar;
  ALTER TABLE "settings" ADD COLUMN "social_x" varchar DEFAULT 'https://x.com/depcafeteira';
  ALTER TABLE "settings" ADD COLUMN "cafezinho_name" varchar DEFAULT 'Rogério Cafeteira';
  ALTER TABLE "settings" ADD COLUMN "cafezinho_handle" varchar DEFAULT 'depcafeteira';
  ALTER TABLE "settings" ADD COLUMN "cafezinho_avatar_id" integer;
  ALTER TABLE "settings" ADD CONSTRAINT "settings_cafezinho_avatar_id_media_id_fk" FOREIGN KEY ("cafezinho_avatar_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "settings_cafezinho_cafezinho_avatar_idx" ON "settings" USING btree ("cafezinho_avatar_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "settings" DROP CONSTRAINT "settings_cafezinho_avatar_id_media_id_fk";
  
  DROP INDEX "settings_cafezinho_cafezinho_avatar_idx";
  ALTER TABLE "posts" DROP COLUMN "image_url";
  ALTER TABLE "posts" DROP COLUMN "image_credit";
  ALTER TABLE "_posts_v" DROP COLUMN "version_image_url";
  ALTER TABLE "_posts_v" DROP COLUMN "version_image_credit";
  ALTER TABLE "settings" DROP COLUMN "social_x";
  ALTER TABLE "settings" DROP COLUMN "cafezinho_name";
  ALTER TABLE "settings" DROP COLUMN "cafezinho_handle";
  ALTER TABLE "settings" DROP COLUMN "cafezinho_avatar_id";`)
}
