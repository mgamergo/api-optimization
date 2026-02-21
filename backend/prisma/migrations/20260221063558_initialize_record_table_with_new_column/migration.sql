/*
  Warnings:

  - Added the required column `score_un_indexed` to the `Record` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Record" ADD COLUMN     "score_un_indexed" INTEGER NOT NULL;
