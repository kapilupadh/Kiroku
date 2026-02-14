-- CreateTable
CREATE TABLE "UserLibrary" (
    "id" TEXT NOT NULL,
    "anime_id" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "poster" TEXT,
    "score" DOUBLE PRECISION,
    "status" TEXT NOT NULL DEFAULT 'Plan to Watch',
    "raw_data" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "user_id" TEXT NOT NULL,

    CONSTRAINT "UserLibrary_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AnimeCache" (
    "id" TEXT NOT NULL,
    "query_key" TEXT NOT NULL,
    "raw_data" JSONB NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AnimeCache_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "UserLibrary_user_id_idx" ON "UserLibrary"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "UserLibrary_user_id_anime_id_key" ON "UserLibrary"("user_id", "anime_id");

-- CreateIndex
CREATE UNIQUE INDEX "AnimeCache_query_key_key" ON "AnimeCache"("query_key");

-- AddForeignKey
ALTER TABLE "UserLibrary" ADD CONSTRAINT "UserLibrary_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
