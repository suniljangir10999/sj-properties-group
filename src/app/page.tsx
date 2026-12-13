import { getMarketplaceData } from "@/lib/actions";
import { MarketplaceApp } from "@/components/MarketplaceApp";

export default async function HomePage() {
  const initialData = await getMarketplaceData();
  return <MarketplaceApp initialData={initialData} />;
}
