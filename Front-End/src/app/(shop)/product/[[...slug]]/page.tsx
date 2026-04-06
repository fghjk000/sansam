import CategoryListClient from '@/features/product/components/CategoryListClient';

export default function Page({
  params,
  searchParams,
}: {
  params: { slug?: string[] };
  searchParams: { keyword?: string };
}) {
  return (
    <CategoryListClient initialSlug={params.slug ?? []} initialKeyword={searchParams.keyword} />
  );
}
