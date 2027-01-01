import { Link, useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Calendar, Tag, Newspaper } from 'lucide-react';
import { getNewsDetail } from '../services/newsService.js';

function NewsDetailPage() {
  const { slug } = useParams();

  const { data: article, isLoading, isError } = useQuery({
    queryKey: ['news-detail', slug],
    queryFn: () => getNewsDetail(slug),
  });

  if (isLoading) {
    return <p className="py-20 text-center text-slate-500">Đang tải bài viết...</p>;
  }

  if (isError || !article) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-24 text-center space-y-4">
        <h1 className="text-2xl font-bold text-slate-900">Không tìm thấy bài viết</h1>
        <Link to="/news" className="inline-flex items-center gap-1.5 text-blue-600 hover:underline">
          <ArrowLeft size={16} /> Quay lại trang Tin tức
        </Link>
      </section>
    );
  }

  return (
    <article className="mx-auto max-w-3xl px-4 py-10 space-y-6">
      <Link to="/news" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-blue-600">
        <ArrowLeft size={16} /> Quay lại Tin tức &amp; Khuyến mãi
      </Link>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-semibold ${
              article.type === 'promotion' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
            }`}
          >
            {article.type === 'promotion' ? <Tag size={12} /> : <Newspaper size={12} />}
            {article.type === 'promotion' ? 'Khuyến mãi' : 'Tin tức'}
          </span>
          <span className="inline-flex items-center gap-1 text-slate-500">
            <Calendar size={13} /> {new Date(article.createdAt).toLocaleDateString('vi-VN')}
          </span>
          {article.endDate && (
            <span className="font-medium text-red-600">
              Áp dụng đến {new Date(article.endDate).toLocaleDateString('vi-VN')}
            </span>
          )}
        </div>

        <h1 className="text-3xl font-bold leading-tight text-slate-900">{article.title}</h1>
        <p className="text-base font-medium text-slate-600">{article.summary}</p>
      </div>

      {article.thumbnail && (
        <div className="overflow-hidden rounded-2xl border border-slate-200">
          <img src={article.thumbnail} alt={article.title} className="w-full object-cover" />
        </div>
      )}

      {/* whitespace-pre-line: giữ nguyên các đoạn xuống dòng khi Admin viết bài */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 text-base leading-relaxed text-slate-700 whitespace-pre-line">
        {article.content}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-blue-600 p-6 text-white">
        <div>
          <p className="font-bold">Quan tâm đến các mẫu xe tại Auto 79?</p>
          <p className="text-sm text-blue-100">Xem ngay kho xe đang sẵn có tại showroom Cẩm Khê.</p>
        </div>
        <Link to="/vehicles" className="rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-blue-600 hover:bg-blue-50">
          Xem danh sách xe
        </Link>
      </div>
    </article>
  );
}

export default NewsDetailPage;