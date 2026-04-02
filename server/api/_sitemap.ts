export default defineEventHandler(async () => {
    let arr = [] as any
    const [res1] = await Promise.all([
        $fetch('/java/external/hot/new/1'),
    ]);
    if (res1.status === 'success') {
        res1.result.map((item: any) => {
            arr.push({
                loc: `/news/${item.newsId}`,
                lastmod: new Date()
            });
        });
    }
    return arr
});