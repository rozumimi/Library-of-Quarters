/*
  Warnings:

  - You are about to drop the column `memberId` on the `Cart` table. All the data in the column will be lost.
  - You are about to drop the `Member` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[personId]` on the table `Cart` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `personId` to the `Cart` table without a default value. This is not possible if the table is not empty.

*/
-- 1. Add personId as nullable
ALTER TABLE "Cart" ADD COLUMN "personId" INTEGER;

-- 2. Copy existing memberId values into personId
UPDATE "Cart" SET "personId" = "memberId";

-- 3. Make personId NOT NULL now that all rows have data
ALTER TABLE "Cart" ALTER COLUMN "personId" SET NOT NULL;

-- 4. Drop old memberId column
ALTER TABLE "Cart" DROP COLUMN "memberId";

-- 5. Drop Member table if no longer needed
DROP TABLE IF EXISTS "Member";

-- 6. Add unique index and foreign key
CREATE UNIQUE INDEX "Cart_personId_key" ON "Cart"("personId");

ALTER TABLE "Cart"
ADD CONSTRAINT "Cart_personId_fkey"
FOREIGN KEY ("personId") REFERENCES "Person"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
