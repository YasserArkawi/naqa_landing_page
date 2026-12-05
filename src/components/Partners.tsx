import { usePublicApi } from '../publicApi';

type Partner = {
  id: number;
  name: string;
  logo_url: string;
  description: string | null;
};

function isPartner(item: unknown): item is Partner {
  if (typeof item !== 'object' || item === null) return false;
  const { id, name, logo_url, description } = item as Partial<Partner>;

  return typeof id === 'number' && typeof name === 'string' && !!name.trim()
    && typeof logo_url === 'string' && /^https?:\/\/[^\s]+$/i.test(logo_url)
    && (description === null || typeof description === 'string');
}

function readPartners(data: unknown): Partner[] {
  if (typeof data !== 'object' || data === null || !('data' in data) || !Array.isArray(data.data)) {
    throw new Error('Invalid partners response');
  }
  return data.data.filter(isPartner);
}

export default function Partners() {
  const { data: partners } = usePublicApi('partners', readPartners);
  if (!partners?.length) return null;

  return (
    <section id="partners" className="section-spacing border-t border-gray-100 bg-white" aria-labelledby="partners-title">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="section-heading text-center">
          <h2 id="partners-title" className="text-3xl font-bold text-gray-900 sm:text-4xl">شركاء نجاحنا</h2>
          <div className="mx-auto mt-4 h-1.5 w-20 rounded-full bg-brand-500" aria-hidden="true" />
        </div>
        <ul className="flex flex-wrap items-start justify-center gap-6">
          {partners.map(({ id, name, logo_url, description }) => (
            <li key={id} className="surface-card w-full max-w-sm min-w-0 p-6 text-center sm:w-64">
              <div className="mb-5 grid h-24 place-items-center rounded-2xl bg-gray-50 px-4">
                <img src={logo_url} alt="" className="h-20 w-40 max-w-full object-contain" width="160" height="80" loading="lazy" decoding="async" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 wrap-anywhere">{name}</h3>
              {description?.trim() && <p className="mt-2 leading-relaxed text-gray-600 wrap-anywhere">{description}</p>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
