/*
  Warnings:

  - You are about to drop the column `tagid` on the `Event` table. All the data in the column will be lost.
  - You are about to drop the `bookcategory` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `cartcategory` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[id]` on the table `Reservation` will be added. If there are existing duplicate values, this will fail.
  - Made the column `available` on table `Book` required. This step will fail if there are existing NULL values in that column.
  - Made the column `created_at` on table `Book` required. This step will fail if there are existing NULL values in that column.
  - Made the column `updated_at` on table `Book` required. This step will fail if there are existing NULL values in that column.
  - Made the column `createdAt` on table `Cart` required. This step will fail if there are existing NULL values in that column.
  - Made the column `notes` on table `CartItem` required. This step will fail if there are existing NULL values in that column.
  - Made the column `status` on table `Reservation` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE "Book" DROP CONSTRAINT "fk_book_category";

-- DropForeignKey
ALTER TABLE "Cart" DROP CONSTRAINT "fk_cart_member";

-- DropForeignKey
ALTER TABLE "CartItem" DROP CONSTRAINT "fk_cartitem_book";

-- DropForeignKey
ALTER TABLE "CartItem" DROP CONSTRAINT "fk_cartitem_cart";

-- DropForeignKey
ALTER TABLE "CartItem" DROP CONSTRAINT "fk_cartitem_category";

-- DropForeignKey
ALTER TABLE "CartItem" DROP CONSTRAINT "fk_cartitem_event";

-- DropForeignKey
ALTER TABLE "CartItem" DROP CONSTRAINT "fk_cartitem_room";

-- DropForeignKey
ALTER TABLE "Event" DROP CONSTRAINT "fk_event_tag";

-- DropForeignKey
ALTER TABLE "Reservation" DROP CONSTRAINT "fk_reservation_room";

-- DropForeignKey
ALTER TABLE "Reservation" DROP CONSTRAINT "fk_reservation_user";

-- AlterTable
ALTER TABLE "Book" ALTER COLUMN "available" SET NOT NULL,
ALTER COLUMN "isbn" SET DATA TYPE TEXT,
ALTER COLUMN "category" SET DATA TYPE TEXT,
ALTER COLUMN "publisher" SET DATA TYPE TEXT,
ALTER COLUMN "created_at" SET NOT NULL,
ALTER COLUMN "updated_at" SET NOT NULL;

-- AlterTable
ALTER TABLE "Cart" ALTER COLUMN "createdAt" SET NOT NULL,
ALTER COLUMN "createdAt" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "CartItem" ALTER COLUMN "notes" SET NOT NULL;

-- AlterTable
ALTER TABLE "Event" DROP COLUMN "tagid",
ADD COLUMN     "tagId" INTEGER,
ALTER COLUMN "date" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "Person" ALTER COLUMN "email" SET DATA TYPE TEXT,
ALTER COLUMN "name" SET DATA TYPE TEXT,
ALTER COLUMN "avatar" SET DATA TYPE TEXT,
ALTER COLUMN "password" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "Reservation" ALTER COLUMN "status" SET NOT NULL,
ALTER COLUMN "status" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "Room" ALTER COLUMN "name" SET DATA TYPE TEXT,
ALTER COLUMN "location" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "Something" ALTER COLUMN "name" SET DATA TYPE TEXT;

-- DropTable
DROP TABLE "bookcategory";

-- DropTable
DROP TABLE "cartcategory";

-- CreateTable
CREATE TABLE "bookCategory" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "bookCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cartCategory" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(50) NOT NULL,

    CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "bookCategory_name_key" ON "bookCategory"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Category_name_key" ON "cartCategory"("name");

-- CreateIndex
CREATE UNIQUE INDEX "reservation_pkey" ON "Reservation"("id");

-- AddForeignKey
ALTER TABLE "Book" ADD CONSTRAINT "book_category_fkey" FOREIGN KEY ("category") REFERENCES "bookCategory"("name") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cart" ADD CONSTRAINT "Cart_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "Member"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CartItem" ADD CONSTRAINT "CartItem_cartId_fkey" FOREIGN KEY ("cartId") REFERENCES "Cart"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CartItem" ADD CONSTRAINT "CartItem_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "cartCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Event" ADD CONSTRAINT "fk_event_tag" FOREIGN KEY ("tagId") REFERENCES "Tag"("id") ON DELETE SET NULL ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "Reservation" ADD CONSTRAINT "reservation_room_id_fkey" FOREIGN KEY ("room_id") REFERENCES "Room"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reservation" ADD CONSTRAINT "reservation_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "Person"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- RenameIndex
ALTER INDEX "Book_isbn_key" RENAME TO "book_isbn_key";

-- RenameIndex
ALTER INDEX "Room_name_key" RENAME TO "room_name_key";
