import ShopPage from "../shop/page";

export const dynamic = "force-dynamic";

interface ContactLensesPageProps {
  searchParams: Promise<{
    shape?: string;
    gender?: string;
    sort?: string;
    search?: string;
  }>;
}

export default async function ContactLensesPage({ searchParams }: ContactLensesPageProps) {
  const params = await searchParams;
  return (
    <ShopPage
      searchParams={Promise.resolve({
        ...params,
        category: "contact-lenses",
      })}
    />
  );
}
