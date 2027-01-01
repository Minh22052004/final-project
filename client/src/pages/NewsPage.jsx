import { useState } from 'react';
import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { Newspaper, Tag, Calendar, ArrowRight } from 'lucide-react';
import { getNewsList } from '../services/newsService.js';

const tabs = [
  { value: 'all', label: 'Tất cả' },
  { value: 'promotion', label: 'Khuyến mãi' },
  { value: 'news', label: 'Tin tức & Cẩm nang' },
];

function NewsPage() {
  const [activeTab, setActiveTab] = useState('all');

  const { data: articles = [], isLoading } = useQuery({
    queryKey: ['news', activeTab],
    queryFn: () => getNewsList(activeTab === 'all' ? {} : { type: activeTab }),
  });

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Tin tức &amp; Khuyến mãi</h1>
          <p className="mt-1 text-sm text-slate-500">
            Cập nhật chương trình ưu đãi mới nhất và kinh nghiệm chọn mua ô tô lướt chất lượng.
          </p>
        </div>

        <div className="flex gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setActiveTab(tab.value)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                activeTab === tab.value
                  ? 'bg-blue-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:border-blue-400'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <p className="py-16 text-center text-slate-500">Đang tải bài viết...</p>
      ) : articles.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-14 text-center text-sm text-slate-500">
          Chưa có bài viết nào trong chuyên mục này.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <article
              key={article._id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <Link to={`/news/${article.slug}`} className="relative block aspect-[16/10] overflow-hidden bg-slate-100">
                {article.thumbnail ? (
                  <img
                    src={article.thumbnail}
                    alt={article.title}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-slate-300">
                    <Newspaper size={48} />
                  </div>
                )}
                <span
                  className={`absolute left-3 top-3 inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                    article.type === 'promotion' ? 'bg-red-600 text-white' : 'bg-blue-600 text-white'
                  }`}
                >
                  {article.type === 'promotion' ? <Tag size={12} /> : <Newspaper size={12} />}
                  {article.type === 'promotion' ? 'Khuyến mãi' : 'Tin tức'}
                </span>
              </Link>

              <div className="flex flex-1 flex-col p-5">
                <div className="mb-2 flex items-center gap-1.5 text-xs text-slate-400">
                  <Calendar size={13} />
                  {new Date(article.createdAt).toLocaleDateString('vi-VN')}
                </div>
                <Link
                  to={`/news/${article.slug}`}
                  className="text-lg font-bold leading-snug text-slate-900 hover:text-blue-600"
                >
                  {article.title}
                </Link>
                <p className="mt-2 flex-1 text-sm text-slate-600 line-clamp-3">{article.summary}</p>
                <Link
                  to={`/news/${article.slug}`}
                  className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:underline"
                >
                  Đọc chi tiết <ArrowRight size={15} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default NewsPage;