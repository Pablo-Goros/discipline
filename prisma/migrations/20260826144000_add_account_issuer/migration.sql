-- Better Auth 1.7 identifies a provider account by its trusted issuer and
-- provider-assigned account ID. Discipline currently supports Google only.
ALTER TABLE "accounts"
ADD COLUMN "issuer" TEXT NOT NULL DEFAULT 'https://accounts.google.com';

ALTER TABLE "accounts"
ALTER COLUMN "issuer" DROP DEFAULT;

DROP INDEX "accounts_providerId_accountId_key";

CREATE UNIQUE INDEX "accounts_issuer_accountId_key"
ON "accounts"("issuer", "accountId");
