-- CreateTable
CREATE TABLE "Test_indexed" (
    "id" TEXT NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "value" INTEGER NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Test_indexed_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Test_unindexed" (
    "id" TEXT NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "value" INTEGER NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Test_unindexed_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Test_indexed_name_idx" ON "Test_indexed"("name");

-- CreateIndex
CREATE INDEX "Test_indexed_value_isActive_idx" ON "Test_indexed"("value", "isActive");
