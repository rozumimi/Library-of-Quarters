/*
  Warnings:

  - A unique constraint covering the columns `[name,location]` on the table `Event` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Event" ADD COLUMN     "createdById" INTEGER;

-- CreateIndex
CREATE UNIQUE INDEX "Event_name_location_key" ON "Event"("name", "location");

-- AddForeignKey
ALTER TABLE "Event" ADD CONSTRAINT "Event_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "Person"("id") ON DELETE SET NULL ON UPDATE CASCADE;
