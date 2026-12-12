import PriceComparator from "@/components/PriceComparator";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const apiKeyConfigured = Boolean(process.env.GROCERY_API_KEY?.trim());
  return <PriceComparator initialApiKeyConfigured={apiKeyConfigured} />;
}
