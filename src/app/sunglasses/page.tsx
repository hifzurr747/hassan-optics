import ShopPage from "../shop/page";

export const dynamic = "force-dynamic";

interface SunglassesPageProps {
  searchParams: Promise<{
    shape?: string;
    gender?: string;
    sort?: string;
    search?: string;
  }>;
}

export default async function SunglassesPage({ searchParams }: SunglassesPageProps) {
  const params = await searchParams;
  return (
    <ShopPage
      searchParams={Promise.resolve({
        ...params,
        category: "sunglasses",
      })}
    />
  );
}
