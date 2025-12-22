-- AlterTable
ALTER TABLE "Event" ADD COLUMN     "eventType" TEXT NOT NULL DEFAULT 'vote';

-- CreateTable
CREATE TABLE "EventVote" (
    "id" SERIAL NOT NULL,
    "personId" INTEGER NOT NULL,
    "eventId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EventVote_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "EventVote_personId_eventId_key" ON "EventVote"("personId", "eventId");

-- AddForeignKey
ALTER TABLE "EventVote" ADD CONSTRAINT "EventVote_personId_fkey" FOREIGN KEY ("personId") REFERENCES "Person"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EventVote" ADD CONSTRAINT "EventVote_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
