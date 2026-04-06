'use client';

import { useEffect, useState, useMemo, useRef } from 'react';
import { CategoryListRes, PaginatedCategoryRes, CategoryListReq } from '@/types/categoryList';
import { category } from '@/features/product/api/category';
import { useRecoilValue } from 'recoil';
import { userStateAtom } from '@/lib/atom/user';
import { ProductCard } from '@/features/product/components/ProductCard';
// import { FiChevronDown } from 'react-icons/fi';

const PRODUCTS_PER_PAGE = 12;

type SortKey = '최신순' | '조회순' | '가격순';

const sortKeyMap: Record<SortKey, string> = {
    최신순: 'createdAt',
    조회순: 'viewCount',
    가격순: 'price',
};

type Props = {
    initialSlug: string[];
    initialKeyword?: string;
};

export default function CategoryListClient({ initialSlug, initialKeyword }: Props) {
    const userId = useRecoilValue(userStateAtom)?.id;
    //카테고리로 들어왔을때
    const [main, sub, name] = useMemo(() => initialSlug.map(decodeURIComponent), [initialSlug]);
    //검색해서 들어올때
    const keyword = useMemo(() => initialKeyword?.trim() || undefined, [initialKeyword]);

    const [sort, setSort] = useState<SortKey>('최신순');
    const [products, setProducts] = useState<CategoryListRes[]>([]);
    const [page, setPage] = useState(0);
    const [isMore, setIsMore] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const initialLoading = isLoading && page === 0 && products.length === 0;

    // const sentinelRef = useRef<HTMLDivElement | null>(null);
    // const triggerLockRef = useRef(false);

    const fetchPage = async (nextPage: number, opt?: { replace?: boolean }) => {
        if (isLoading && !opt?.replace) return;
        if (!isMore && !opt?.replace) return;
        setIsLoading(true);

        try {
            const sortKey = sortKeyMap[sort];
            const payload: CategoryListReq = keyword
                ? {
                    userId: userId,
                    keyword,
                    page: nextPage,
                    size: PRODUCTS_PER_PAGE,
                    sort: sortKey,
                }
                : {
                    userId: userId,
                    big: main,
                    middle: sub,
                    small: name,
                    page: nextPage,
                    size: PRODUCTS_PER_PAGE,
                    sort: sortKey,
                };
            const data: PaginatedCategoryRes = await category(payload);
            const items: CategoryListRes[] = data?.content ?? [];

            setProducts((prev) => (opt?.replace ? items : [...prev, ...items]));
            setPage(nextPage + 1);

            const noMorePage = data?.last === true;
            setIsMore(!noMorePage);
        } catch (e) {
            console.error('상품 조회 실패:', e);
        } finally {
            setIsLoading(false);
        }
    };

    //페이지 리셋
    useEffect(() => {
        setProducts([]);
        setPage(0);
        setIsMore(true);
        fetchPage(0, { replace: true });
        // triggerLockRef.current = false;
    }, [keyword, main, sub, name, sort, userId]);

    // useEffect(() => {
    //     const el = sentinelRef.current;
    //     if (!el) return;

    //     const observer = new IntersectionObserver(
    //         (entries) => {
    //             const entry = entries[0]
    //             if (!entry.isIntersecting) return;

    //             if (triggerLockRef.current || isLoading || !isMore || initialLoading) return;

    //             triggerLockRef.current = true;
    //             fetchPage(page).finally(() => {
    //                 triggerLockRef.current = false;
    //             });
    //         }, {
    //         root: null,
    //         rootMargin: '600px 0px',
    //         threshold: 0
    //     }
    //     );
    //     observer.observe(el);
    //     return () => observer.disconnect();

    // }, [page, isLoading, isMore, initialLoading, keyword, main, sub, name, sort, userId])

    return (
        <div className="p-6">
            <div className="mb-6 flex items-center justify-between">
                <h1 className="text-2xl font-bold">
                    {keyword ? `검색: ${keyword}` : [main, sub, name].filter(Boolean).join(' > ')}
                </h1>

                <div className="relative inline-block text-sm">
                    <select
                        className="appearance-none rounded border px-3 py-2 pr-10"
                        value={sort}
                        onChange={(e) => setSort(e.target.value as SortKey)}
                    >
                        {(Object.keys(sortKeyMap) as SortKey[]).map((val) => (
                            <option key={val} value={val}>
                                {val}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4">
                {initialLoading
                    ? Array.from({ length: PRODUCTS_PER_PAGE }).map((_, i) => (
                        <div key={i} className="animate-pulse">
                            <div className="mb-2 h-[350px] w-full rounded bg-gray-200" />
                            <div className="h-4 w-3/4 rounded bg-gray-200" />
                            <div className="mt-2 h-3 w-1/2 rounded bg-gray-100" />
                        </div>
                    ))
                    : products.map((product) => <ProductCard product={product} key={product.productId} />)}
            </div>

            {!initialLoading && products.length === 0 && (
                <div className="mt-10 text-center text-xl text-gray-500">해당 조건의 상품이 없습니다.</div>
            )}

            {!initialLoading && products.length > 0 && isMore && (
                <div className="mt-8 text-center">
                    <button
                        onClick={() => fetchPage(page)}
                        disabled={isLoading}
                        className="rounded border px-6 py-2 text-white hover:bg-[#b6974d] disabled:opacity-50"
                    >
                        {isLoading ? '로딩중...' : '더보기'}
                    </button>
                </div>
            )}
            {/* {!initialLoading && products.length > 0 && isMore && (
                <div ref={sentinelRef} className="h-10 w-full" />
            )}
            {!initialLoading && isLoading && (
                <div role="status" className="mt-4 text-center text-gray-500">
                    불러오는 중...
                </div>
            )} */}
        </div>
    );
}
