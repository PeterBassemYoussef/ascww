import fs from 'fs';
import path from 'path';
import localizedRoutePaths from '../src/constants/localized-route-paths.json' with { type: 'json' };

const SITE_URL = 'https://ascww.org';
const SITE_TITLE = 'شركة مياه الشرب والصرف الصحي بأسيوط والوادي الجديد';
const HOME_DESCRIPTION = 'البوابة الإلكترونية لشركة مياه الشرب والصرف الصحي بأسيوط والوادي الجديد: خدمات المياه، الصرف الصحي، التوعية، المناقصات، والتواصل مع المواطنين.';
const NEWS_DESCRIPTION = 'أرشيف الأخبار الرسمي لشركة مياه الشرب والصرف الصحي بأسيوط والوادي الجديد.';
const PROJECTS_DESCRIPTION = 'أرشيف المشروعات الرسمي لشركة مياه الشرب والصرف الصحي بأسيوط والوادي الجديد.';
const TENDERS_DESCRIPTION = 'أرشيف المناقصات الرسمي لشركة مياه الشرب والصرف الصحي بأسيوط والوادي الجديد.';
const LOGO_PATH = '/images/ascww-logo.webp';
const localizedRouteSet = new Set(localizedRoutePaths);
const ROUTE_TITLES = {
  '/': SITE_TITLE,
  '/about': 'نبذه عن الشركة',
  '/about-us': 'نبذه عن الشركة',
  '/about-company': 'نبذه عن الشركة',
  '/branches': 'فروع الشركه',
  '/an-elsherka': 'نبذه عن الشركة',
  '/branch-of-company': 'فروع الشركه',
  '/about/vision-mission': 'الرؤيه والرساله',
  '/vision-and-message': 'الرؤيه والرساله',
  '/about/regulations': 'اللائحة الموحدة للعقود والمشتريات',
  '/contracts-regulation': 'اللائحة الموحدة للعقود والمشتريات',
  '/about/structure': 'الهيكل التنظيمي',
  '/organization-structure': 'الهيكل التنظيمي',
  '/contract-and-sell': 'اللائحة الموحدة للعقود والمشتريات',
  '/about/achievements': 'إنجازات الشركة',
  '/company-achievements': 'إنجازات الشركة',
  '/company-achivement': 'إنجازات الشركة',
  '/awareness': 'التوعية والأتصال',
  '/awareness/contact': 'التوعية والأتصال',
  '/advice-and-contact': 'التوعية والأتصال',
  '/adviceAndContact': 'التوعية والأتصال',
  '/awareness/cyber-security': 'ارشادات الامن السيبرانى',
  '/cyber-security-guidelines': 'ارشادات الامن السيبرانى',
  '/awareness/community-outreach': 'ركن الأطفال ولكِ سيدتي',
  '/for-kids-and-women': 'ركن الأطفال ولكِ سيدتي',
  '/forKidsAndWomen': 'ركن الأطفال ولكِ سيدتي',
  '/forKids': 'ركن الأطفال ولكِ سيدتي',
  '/toWomen': 'ركن الأطفال ولكِ سيدتي',
  '/sanitation': 'الصرف الصحي',
  '/sanitation/treatment': 'معالجه الصرف الصحي',
  '/sewage-treatment': 'معالجه الصرف الصحي',
  '/sanitation/safe-disposal': 'أهمية التخلص الآمن من الصرف الصحى',
  '/safe-sewage-disposal': 'أهمية التخلص الآمن من الصرف الصحى',
  '/Riddence-waste-water': 'أهمية التخلص الآمن من الصرف الصحى',
  '/sanitation/network-preservation': 'أهمية الحفاظ على شبكة الصرف الصحى',
  '/save-sewage-network': 'أهمية الحفاظ على شبكة الصرف الصحى',
  '/save-web-waste-water': 'أهمية الحفاظ على شبكة الصرف الصحى',
  '/sanitation/industrial-waste': 'الصرف الصناعي',
  '/industrial-waste': 'الصرف الصناعي',
  '/manufactring-waste': 'الصرف الصناعي',
  '/sanitation/industrial-waste-management': 'دور إداره الصرف الصناعي',
  '/industrial-waste-role': 'دور إداره الصرف الصناعي',
  '/waste-water-in-manufactring': 'دور إداره الصرف الصناعي',
  '/news-archive': 'أرشيف الأخبار',
  '/news-company': 'أرشيف الأخبار',
  '/news': 'أرشيف الأخبار',
  '/projects': 'أرشيف المشروعات',
  '/projects-archive': 'أرشيف المشروعات',
  '/waste-water-in-manufactring': 'دور إداره الصرف الصناعي',
  '/news-archive': 'أرشيف الأخبار',
  '/news-company': 'أرشيف الأخبار',
  '/news': 'أرشيف الأخبار',
  '/projects': 'أرشيف المشروعات',
  '/projects-archive': 'أرشيف المشروعات',
  '/projects-company': 'أرشيف المشروعات',
  '/tenders-archive': 'المناقصات',
  '/tenders': 'المناقصات',
  '/allTenders': 'المناقصات',
  '/alltenders': 'المناقصات',
  '/general-admin-training': 'الإدارة العامة للتدريب',
  '/training/administrative': 'الإدارة العامة للتدريب',
  '/jobs-and-competition': 'مسابقات و وظائف',
  '/careers/vacancies': 'مسابقات و وظائف',
  '/result_of_worker': 'نتائج المسابقات',
  '/careers/results': 'نتائج المسابقات',
  '/inquire-your-bill': 'استعلم عن فاتورتك',
  '/call-center': 'خدمه العملاء',
  '/services/customer-care': 'خدمه العملاء',
  '/Customer-Charter': 'ميثاق المتعاملين',
  '/services/customer-charter': 'ميثاق المتعاملين',
  '/Services-Evidance': 'دليل الخدمات',
  '/services/guide': 'دليل الخدمات',
  '/Contract-On-Service': 'رحلة المتعامل للتعاقد على طلب خدمة',
  '/services/contract-procedures': 'رحلة المتعامل للتعاقد على طلب خدمة',
  '/provide-request': 'تقديم طلب',
  '/services/inquiries': 'تقديم طلب',
  '/provide-complaine': 'تقديم شكوي',
  '/services/complaints': 'تقديم شكوي',
  '/nabza-an-daam-elnazaha': 'نبذه عن إداره دعم النزاهة',
  '/about/integrity': 'نبذه عن إداره دعم النزاهة',
  '/abrz-amaal-daam-elnazaha': 'أبرز أعمال دعم النزاهة',
  '/about/integrity-activities': 'أبرز أعمال دعم النزاهة',
  '/elslookElwazefy': 'السلوك الوظيفي',
  '/professional-conduct': 'السلوك الوظيفي',
  '/about/code-of-conduct': 'السلوك الوظيفي',
  '/trips-the-boss': 'جولات رئيس مجلس الإداره',
  '/lab-of-company': 'معامل الشركه',
  '/waste-of-company': 'محطات الصرف',
  '/traning-of-company': 'مركز التدريب',
  '/it-management': 'قطاع تكنولوجيا المعلومات',
  '/information-technology-of-company': 'قطاع تكنولوجيا المعلومات',
  '/school-submission-data': 'المدرسه الفنيه',
  '/sport-of-company': 'النشاط الرياضي',
  '/enter-reading': 'إدخل قراءه عدادك',
  '/hotline-app': 'تطبيق الخط الساخن',
  '/services/hotline-app': 'تطبيق الخط الساخن',
  '/my-reading-app': 'تطبيق قرائتي',
  '/services/meter-reading': 'تطبيق قرائتي',
  '/hotline125': 'تطبيق الخط الساخن',
  '/readme': 'تطبيق قرائتي',
  '/send-your-reader': 'استعلم عن فاتورتك',
  '/search': 'البحث',
  '/services/search': 'البحث',
  '/under-build': 'الخدمة قيد التطوير',
};

const ORG_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'GovernmentOrganization',
  name: SITE_TITLE,
  email: 'media-water@ascww.com.eg',
  telephone: '2331604',
  sameAs: [
    'https://www.facebook.com/ASCWWeg',
    'https://api.whatsapp.com/send?phone=01280733990',
    'https://www.youtube.com/@waterassiutguide',
  ],
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'أسيوط',
    addressCountry: 'EG',
  },
};

const stripHtml = (html = '') =>
  html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const isImagePath = (path = '') => /\.(png|jpe?g|webp|gif|bmp|svg)$/i.test(String(path).trim());

const escapeHtmlAttr = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const extractItems = (payload) => {
  const payloadObject = payload && typeof payload === 'object' ? payload : {};
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payloadObject.data)) return payloadObject.data;
  if (Array.isArray(payloadObject.value)) return payloadObject.value;
  if (Array.isArray(payloadObject.items)) return payloadObject.items;
  return [];
};

const normalizeRouteBase = (value, fallback) => {
  const raw = String(value || '').split(/[?#]/, 1)[0].trim();
  if (!raw) return fallback;
  const withSlash = raw.startsWith('/') ? raw : `/${raw}`;
  const normalized = withSlash.replace(/\/+$/, '');
  return normalized || '/';
};

const resolveSiteUrl = () => SITE_URL;

const buildPageUrl = (siteUrl, routeBase, id = '') => {
  const normalizedBase = normalizeRouteBase(routeBase, '/');
  const trimmedId = String(id || '').trim();
  if (!trimmedId) {
    if (normalizedBase === '/en') return `${siteUrl}/en/`;
    return normalizedBase === '/' ? `${siteUrl}/` : `${siteUrl}${normalizedBase}`;
  }
  return `${siteUrl}${normalizedBase}/${encodeURIComponent(trimmedId)}`;
};

const getRouteTitle = (routeBase) => {
  const normalizedRoute = normalizeRouteBase(routeBase, '/');
  const routeWithoutLanguage = normalizedRoute === '/en'
    ? '/'
    : normalizedRoute.startsWith('/en/')
      ? normalizedRoute.slice(3)
      : normalizedRoute;
  return ROUTE_TITLES[routeWithoutLanguage] || '';
};

const getRouteLanguage = (routeBase) => {
  const normalizedRoute = normalizeRouteBase(routeBase, '/');
  return normalizedRoute === '/en' || normalizedRoute.startsWith('/en/') ? 'en' : 'ar';
};

const getRouteAlternates = (routeBase) => {
  const normalizedRoute = normalizeRouteBase(routeBase, '/');
  const routeWithoutLanguage = normalizedRoute === '/en'
    ? '/'
    : normalizedRoute.startsWith('/en/')
      ? normalizedRoute.slice(3)
      : normalizedRoute;
  if (!localizedRouteSet.has(routeWithoutLanguage)) return [];

  const arabicUrl = `${SITE_URL}${routeWithoutLanguage}`;
  const englishUrl = `${SITE_URL}${routeWithoutLanguage === '/' ? '/en/' : `/en${routeWithoutLanguage}`}`;
  return [
    { language: 'ar', url: arabicUrl },
    { language: 'en', url: englishUrl },
    { language: 'x-default', url: arabicUrl },
  ];
};

const getImagePath = (item, type) => {
  if (type === 'tender') {
    const files = Array.isArray(item?.tender_files) ? item.tender_files : [];
    const typedImage = files.find((file) => String(file?.type || '').toLowerCase() === 'image' && String(file?.path || '').trim() !== '');
    if (typedImage?.path) return String(typedImage.path).trim();

    const fallbackImage = files.find((file) => isImagePath(file?.path || ''));
    return String(fallbackImage?.path || '').trim();
  }

  const imageKey = type === 'project' ? 'project_images' : 'news_images';
  const images = Array.isArray(item?.[imageKey]) ? item[imageKey] : [];
  const mainImage = images.find((image) => Number(image?.main_image) === 1);
  const fallback = images[0];
  return String(mainImage?.path || fallback?.path || '').trim();
};

const getRouteId = (item, type) => {
  const directId = item?.id ?? item?.slug;
  if (directId !== undefined && directId !== null && String(directId).trim() !== '') {
    return String(directId).trim();
  }

  if (type === 'project') {
    const title = String(item?.title || '').trim();
    const createdAt = String(item?.created_at || '').trim();
    const updatedAt = String(item?.updated_at || '').trim();
    const fallbackId = [title, createdAt, updatedAt].filter(Boolean).join('|').trim();
    return fallbackId || null;
  }

  if (type === 'tender') {
    const title = String(item?.title || '').trim();
    const createdAt = String(item?.created_at || '').trim();
    const expirationDate = String(item?.expiration_date || '').trim();
    const fallbackId = [title, createdAt, expirationDate].filter(Boolean).join('|').trim();
    return fallbackId || null;
  }

  return null;
};

const getEntityConfig = (type, apiBase, siteUrl, id, routeBaseInput) => {
  if (type === 'home') {
    const routeBase = normalizeRouteBase(routeBaseInput, '/');
    const routeTitle = getRouteTitle(routeBase);
    return {
      listUrls: [],
      imageBase: '',
      ogType: 'website',
      twitterCard: 'summary',
      imageWidth: '400',
      imageHeight: '328',
      meta: {
        title: routeTitle && routeTitle !== SITE_TITLE ? `${routeTitle} | ${SITE_TITLE}` : SITE_TITLE,
        description: HOME_DESCRIPTION,
        image: `${siteUrl}${LOGO_PATH}`,
        url: buildPageUrl(siteUrl, routeBase, ''),
      },
    };
  }

  if (type === 'project') {
    const routeBase = normalizeRouteBase(routeBaseInput, '/projects-company');
    return {
      listUrls: [`${apiBase}/projects`, `${apiBase}/projects/home`],
      imageBase: `${apiBase}/projects/image/`,
      ogType: 'article',
      twitterCard: 'summary_large_image',
      imageWidth: '1200',
      imageHeight: '630',
      meta: {
        title: SITE_TITLE,
        description: PROJECTS_DESCRIPTION,
        image: `${siteUrl}${LOGO_PATH}`,
        url: buildPageUrl(siteUrl, routeBase, id),
      },
    };
  }

  if (type === 'tender') {
    const routeBase = normalizeRouteBase(routeBaseInput, '/allTenders');
    return {
      listUrls: [`${apiBase}/tenders`],
      imageBase: `${apiBase}/tenders/file/`,
      ogType: 'article',
      twitterCard: 'summary_large_image',
      imageWidth: '1200',
      imageHeight: '630',
      meta: {
        title: SITE_TITLE,
        description: TENDERS_DESCRIPTION,
        image: `${siteUrl}${LOGO_PATH}`,
        url: buildPageUrl(siteUrl, routeBase, id),
      },
    };
  }

  const routeBase = normalizeRouteBase(routeBaseInput, '/news');
  return {
    listUrls: [`${apiBase}/news`, `${apiBase}/news/home`],
    imageBase: `${apiBase}/news/image/`,
    ogType: 'article',
    twitterCard: 'summary_large_image',
    imageWidth: '1200',
    imageHeight: '630',
    meta: {
      title: SITE_TITLE,
      description: NEWS_DESCRIPTION,
      image: `${siteUrl}${LOGO_PATH}`,
      url: buildPageUrl(siteUrl, routeBase, id),
    },
  };
};

const loadHtmlTemplate = () => {
  const possiblePaths = [
    path.join(process.cwd(), 'dist', 'index.html'),
    path.join(process.cwd(), 'index.html'),
    path.join(process.cwd(), 'public', 'index.html'),
  ];

  for (const p of possiblePaths) {
    if (fs.existsSync(p)) {
      return fs.readFileSync(p, 'utf-8');
    }
  }

  return '<!doctype html><html><head></head><body><div id="root"></div></body></html>';
};

export default async function handler(request, response) {
  const rawId = request?.query?.id ?? '';
  const id = decodeURIComponent(String(rawId)).trim();
  const rawType = String(request?.query?.type ?? 'news').trim().toLowerCase();
  const type = rawType === 'project' || rawType === 'home' || rawType === 'tender' ? rawType : 'news';
  const routeBase = request?.query?.routeBase ?? request?.query?.routebase ?? '';

  const siteUrl = resolveSiteUrl();
  const language = getRouteLanguage(routeBase);
  const hreflangAlternates = id ? [] : getRouteAlternates(routeBase);
  const rawApiBase = process.env.VITE_API_BASE_URL || 'https://backend.ascww.org/api';
  const apiBase = rawApiBase.startsWith('/') ? `${siteUrl}${rawApiBase}` : rawApiBase;

  const entityConfig = getEntityConfig(type, apiBase, siteUrl, id, routeBase);
  const defaultMeta = entityConfig.meta;
  let meta = { ...defaultMeta };

  if (id && entityConfig.listUrls.length > 0) {
    try {
      for (const url of entityConfig.listUrls) {
        const res = await fetch(url, {
          headers: {
            'User-Agent': 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)',
            Accept: 'application/json',
          },
        });

        if (!res.ok) continue;
        const payload = await res.json();
        const items = extractItems(payload);
        const item = items.find((entry) => {
          if (!entry || typeof entry !== 'object') return false;
          const entryRouteId = getRouteId(entry, type);
          return Boolean(entryRouteId && id === entryRouteId);
        });

        if (!item) continue;
        const imagePath = getImagePath(item, type);
        const image = imagePath
          ? `${entityConfig.imageBase}${encodeURIComponent(imagePath)}`
          : defaultMeta.image;

        meta = {
          title: String(item.title || defaultMeta.title),
          description: stripHtml(String(item.description || defaultMeta.description)).slice(0, 200),
          image,
          url: defaultMeta.url,
        };
        break;
      }
    } catch {
      // keep default metadata
    }
  }

  let html = loadHtmlTemplate();
  html = html.replace(/<title>.*?<\/title>/is, '');
  html = html.replace(/<link[^>]+rel=["']canonical["'][^>]*>/gi, '');
  html = html.replace(/<link[^>]+rel=["']alternate["'][^>]*>/gi, '');
  html = html.replace(/<meta[^>]+name=["']description["'][^>]*>/gi, '');
  html = html.replace(/<meta[^>]+name=["']robots["'][^>]*>/gi, '');
  html = html.replace(/<meta[^>]+property=["']og:[^"']*["'][^>]*>/gi, '');
  html = html.replace(/<meta[^>]+name=["']twitter:[^"']*["'][^>]*>/gi, '');
  html = html.replace(/<script[^>]+type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi, '');
  html = html.replace(/<html\b([^>]*)>/i, (match, attributes) => {
    const cleanedAttributes = attributes.replace(/\s+lang=["'][^"']*["']/i, '').replace(/\s+dir=["'][^"']*["']/i, '');
    return `<html${cleanedAttributes} lang="${language}" dir="${language === 'en' ? 'ltr' : 'rtl'}">`;
  });

  const safeTitle = escapeHtmlAttr(meta.title);
  const safeDescription = escapeHtmlAttr(meta.description);
  const safeImage = escapeHtmlAttr(meta.image);
  const safeUrl = escapeHtmlAttr(meta.url);
  const safeImageAlt = escapeHtmlAttr(`صورة ${meta.title}`);
  const hreflangTags = hreflangAlternates
    .map(({ language: alternateLanguage, url }) => `<link data-rh="true" rel="alternate" hreflang="${alternateLanguage}" href="${escapeHtmlAttr(url)}" />`)
    .join('');

  const orgJsonLd = {
    ...ORG_SCHEMA,
    url: `${siteUrl}/`,
    logo: `${siteUrl}${LOGO_PATH}`,
  };
  const websiteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${siteUrl}/#website`,
    url: `${siteUrl}/`,
    inLanguage: language === 'en' ? 'en' : 'ar-EG',
    name: SITE_TITLE,
    description: HOME_DESCRIPTION,
    publisher: {
      '@id': `${siteUrl}/#organization`,
    },
  };
  const webpageJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${meta.url}#webpage`,
    url: meta.url,
    name: meta.title,
    description: meta.description,
    inLanguage: language === 'en' ? 'en' : 'ar-EG',
    isPartOf: {
      '@id': `${siteUrl}/#website`,
    },
    about: {
      '@id': `${siteUrl}/#organization`,
    },
  };
  const safeOrgJsonLd = JSON.stringify(orgJsonLd).replace(/</g, '\\u003c');
  const safeWebsiteJsonLd = JSON.stringify(websiteJsonLd).replace(/</g, '\\u003c');
  const safeWebpageJsonLd = JSON.stringify(webpageJsonLd).replace(/</g, '\\u003c');

  const metaTags = `
    <title>${safeTitle}</title>
    <meta data-rh="true" name="description" content="${safeDescription}" />
    <meta data-rh="true" name="robots" content="index, follow, max-image-preview:large" />
    <link data-rh="true" rel="canonical" href="${safeUrl}" />
    ${hreflangTags}
    <meta data-rh="true" property="og:type" content="${entityConfig.ogType}" />
    <meta data-rh="true" property="og:locale" content="${language === 'en' ? 'en_US' : 'ar_EG'}" />
    <meta data-rh="true" property="og:site_name" content="${escapeHtmlAttr(SITE_TITLE)}" />
    <meta data-rh="true" property="og:title" content="${safeTitle}" />
    <meta data-rh="true" property="og:description" content="${safeDescription}" />
    <meta data-rh="true" property="og:url" content="${safeUrl}" />
    <meta data-rh="true" property="og:image" content="${safeImage}" />
    <meta data-rh="true" property="og:image:url" content="${safeImage}" />
    <meta data-rh="true" property="og:image:secure_url" content="${safeImage}" />
    <meta data-rh="true" property="og:image:type" content="image/png" />
    <meta data-rh="true" property="og:image:width" content="${entityConfig.imageWidth}" />
    <meta data-rh="true" property="og:image:height" content="${entityConfig.imageHeight}" />
    <meta data-rh="true" property="og:image:alt" content="${safeImageAlt}" />
    <meta data-rh="true" name="twitter:card" content="${entityConfig.twitterCard}" />
    <meta data-rh="true" name="twitter:title" content="${safeTitle}" />
    <meta data-rh="true" name="twitter:description" content="${safeDescription}" />
    <meta data-rh="true" name="twitter:image" content="${safeImage}" />
    <meta data-rh="true" name="twitter:image:src" content="${safeImage}" />
    <meta data-rh="true" name="twitter:image:alt" content="${safeImageAlt}" />
    <script data-rh="true" type="application/ld+json">${safeWebsiteJsonLd}</script>
    <script data-rh="true" type="application/ld+json">${safeOrgJsonLd}</script>
    <script data-rh="true" type="application/ld+json">${safeWebpageJsonLd}</script>
  `;

  html = html.replace('</head>', `${metaTags}</head>`);

  response.setHeader('Content-Type', 'text/html; charset=utf-8');
  response.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
  return response.status(200).send(html);
}
