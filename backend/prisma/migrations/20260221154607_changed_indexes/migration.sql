-- DropIndex
DROP INDEX "Test_indexed_name_idx";

-- CreateIndex
CREATE INDEX "Test_indexed_value_idx" ON "Test_indexed"("value");
