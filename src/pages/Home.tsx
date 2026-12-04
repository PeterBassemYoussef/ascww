import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import type { AdminInfoResponse, NewsItem } from '../types';
import { ADMIN_INFO_ENDPOINT, NEWS_ENDPOINT } from '../utils/helpers';
import { ROUTES } from '../constants/routes';
import Header from '../components/Header';
import HeroSlider, { setHeroSlideImageLoaded } from '../components/HeroSlider';
import { useSiteLanguage } from '../context/SiteLanguageContext';

const BossWord = lazy(() => import('../components/BossWord'));
const LatestNews = lazy(() => import('../components/LatestNews'));
const MainContent = lazy(() => import('../components/MainContent'));
const Footer = lazy(() => import('../components/Footer'));
const SERVICES_PROMPT_DISMISSED_KEY = 'ascww-services-prompt-dismissed';

function hasDismissedServicesPrompt() {
  try {
    return window.localStorage.getItem(SERVICES_PROMPT_DISMISSED_KEY) === 'true';
  } catch (error) {
    console.error('Unable to read services prompt preference.', error);
    return false;
  }
}

function HomePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { language } = useSiteLanguage();
  const isEnglish = language === 'en';
  const t = (arabic: string, english: string) => (isEnglish ? english : arabic);
  const [showServicesPrompt, setShowServicesPrompt] = useState(
    () => location.pathname === ROUTES.home && location.hash !== '#our-services' && !hasDismissedServicesPrompt(),
  );
  const [adminInfo, setAdminInfo] = useState<AdminInfoResponse | null>(null);
  const [adminInfoLoading, setAdminInfoLoading] = useState(true);
  const [adminInfoError, setAdminInfoError] = useState<string | null>(null);
  const [shouldLoadAdminInfo, setShouldLoadAdminInfo] = useState(false);
  const [latestNews, setLatestNews] = useState<NewsItem[]>([]);
  const [newsLoading, setNewsLoading] = useState(true);
  const [newsError, setNewsError] = useState<string | null>(null);
  const [shouldLoadNews, setShouldLoadNews] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const loadAdminInfoWhenVisible = useCallback(() => setShouldLoadAdminInfo(true), []);
  const loadNewsWhenVisible = useCallback(() => setShouldLoadNews(true), []);

  const dismissServicesPrompt = () => {
    try {
      window.localStorage.setItem(SERVICES_PROMPT_DISMISSED_KEY, 'true');
    } catch (error) {
      console.error('Unable to save services prompt preference.', error);
    }
    setShowServicesPrompt(false);
  };

  useEffect(() => {
    if (!showServicesPrompt) return;

    const previousBodyOverflow = document.body.style.overflow;
    const previousDocumentOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setShowServicesPrompt(false);
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousDocumentOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [showServicesPrompt]);

  useEffect(() => {
    if (!shouldLoadAdminInfo) return;

    const controller = new AbortController();
    let active = true;
    const loadAdminInfo = async () => {
      try {
        const response = await fetch(ADMIN_INFO_ENDPOINT, { signal: controller.signal });
        if (!response.ok) {
          throw new Error(`Admin info request failed with status ${response.status}`);
        }
        const data = (await response.json()) as AdminInfoResponse;
        if (!active) return;
        setAdminInfo(data);
      } catch {
        if (!active) return;
        setAdminInfoError(t('تعذر تحميل كلمة السيد رئيس مجلس الإداره والعضو المنتدب حاليًا.', 'Unable to load the Chairman and Managing Director message right now.'));
      } finally {
        if (active) setAdminInfoLoading(false);
      }
    };
    loadAdminInfo();
    return () => {
      active = false;
      controller.abort();
    };
  }, [language, shouldLoadAdminInfo]);

  useEffect(() => {
    if (!shouldLoadNews) return;

    const controller = new AbortController();
    let active = true;

    const loadLatestNews = async () => {
      try {
        const response = await fetch(NEWS_ENDPOINT, { signal: controller.signal });
        if (!response.ok) {
          throw new Error(`News request failed with status ${response.status}`);
        }

        const payload = (await response.json()) as unknown;
        const payloadObject = (payload && typeof payload === 'object' ? payload : {}) as {
          data?: unknown;
          value?: unknown;
          items?: unknown;
        };

        const rawNewsItems = Array.isArray(payload)
          ? payload
          : Array.isArray(payloadObject.data)
            ? payloadObject.data
            : Array.isArray(payloadObject.value)
              ? payloadObject.value
              : Array.isArray(payloadObject.items)
                ? payloadObject.items
                : [];

        const validNewsItems = rawNewsItems
          .filter((item): item is NewsItem => typeof item === 'object' && item !== null)
          .filter((item) => Number(item.active ?? 1) !== 0)
          .sort((first, second) => {
            const firstDate = new Date(first.created_at || first.updated_at || '').getTime();
            const secondDate = new Date(second.created_at || second.updated_at || '').getTime();

            if (!Number.isNaN(secondDate - firstDate) && secondDate !== firstDate) {
              return secondDate - firstDate;
            }

            return Number(second.id ?? 0) - Number(first.id ?? 0);
          })
          .slice(0, 4);

        if (!active) return;
        setLatestNews(validNewsItems);
      } catch {
        if (!active) return;
        setNewsError(t('تعذر تحميل أحدث الأخبار حاليًا.', 'Unable to load the latest news right now.'));
      } finally {
        if (active) setNewsLoading(false);
      }
    };

    loadLatestNews();

    return () => {
      active = false;
      controller.abort();
    };
  }, [language, shouldLoadNews]);

  useEffect(() => {
    const yearEl = document.getElementById('current-year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    const heroSlides = Array.from(document.querySelectorAll<HTMLElement>('.hero-slide'));
    const heroTitle = document.getElementById('hero-title');
    const heroSubtitle = document.getElementById('hero-subtitle');
    const heroCta = document.getElementById('hero-cta') as HTMLAnchorElement | null;
    const heroContent = document.getElementById('hero-content');
    const heroPrev = document.getElementById('hero-prev') as HTMLButtonElement | null;
    const heroNext = document.getElementById('hero-next') as HTMLButtonElement | null;
    const heroDots = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-hero-dot]'));

    const cleanups: Array<() => void> = [];
    const getLocalizedSlideText = (slide: HTMLElement, key: 'title' | 'subtitle' | 'cta') => {
      const localizedValue = isEnglish
        ? slide.dataset[`${key}En` as 'titleEn' | 'subtitleEn' | 'ctaEn']
        : slide.dataset[`${key}Ar` as 'titleAr' | 'subtitleAr' | 'ctaAr'];

      return (localizedValue || slide.dataset[key] || '').trim();
    };

    const updateHeroContent = (slideIndex: number) => {
      const slide = heroSlides[slideIndex];
      if (!slide) return;
      const title = getLocalizedSlideText(slide, 'title');
      const subtitle = getLocalizedSlideText(slide, 'subtitle');
      const link = (slide.dataset.link || '').trim();
      const cta = getLocalizedSlideText(slide, 'cta');
      if (heroContent) {
        heroContent.setAttribute('dir', isEnglish ? 'ltr' : 'rtl');
      }
      if (heroTitle && title) heroTitle.textContent = title;
      if (heroSubtitle) {
        if (subtitle) {
          heroSubtitle.textContent = subtitle;
          heroSubtitle.classList.remove('hidden');
        } else {
          heroSubtitle.textContent = '';
          heroSubtitle.classList.add('hidden');
        }
      }
      if (heroCta) {
        if (link) {
          heroCta.href = link;
          const linkUrl = new URL(link, window.location.origin);
          if (linkUrl.origin !== window.location.origin) {
            heroCta.target = '_blank';
            heroCta.rel = 'noopener noreferrer';
          } else {
            heroCta.removeAttribute('target');
            heroCta.removeAttribute('rel');
          }
          heroCta.classList.remove('hidden');
        } else {
          heroCta.classList.add('hidden');
        }
        if (cta) heroCta.textContent = cta;
      }
    };

    if (heroCta) {
      const onHeroCtaClick = (event: MouseEvent) => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
          return;
        }

        const href = heroCta.getAttribute('href');
        if (!href) return;
        const url = new URL(href, window.location.origin);
        if (url.origin !== window.location.origin) return;

        event.preventDefault();
        navigate(`${url.pathname}${url.search}${url.hash}`);
      };

      heroCta.addEventListener('click', onHeroCtaClick);
      cleanups.push(() => heroCta.removeEventListener('click', onHeroCtaClick));
    }

    if (heroSlides.length > 0) {
      let currentSlide = heroSlides.findIndex((slide) => slide.classList.contains('is-active'));
      if (currentSlide < 0) currentSlide = 0;

      const triggerHeroTextAnimation = () => {
        if (!heroContent) return;
        heroContent.classList.remove('hero-content-animate');
        void heroContent.offsetWidth;
        heroContent.classList.add('hero-content-animate');
      };

      const transitionDurationMs = 1200;
      type HeroDirectionClass = 'dir-right' | 'dir-left' | 'dir-up' | 'dir-down';
      let autoplayDirectionIndex = 0;
      let transitionTimeoutId: number | undefined;
      let autoplayStartTimeoutId: number | undefined;
      let autoplayLoadHandler: (() => void) | undefined;
      const getHorizontalDirection = (forward: boolean): HeroDirectionClass => {
        const isRtl = document.documentElement.dir === 'rtl';
        return forward === !isRtl ? 'dir-right' : 'dir-left';
      };
      const autoplayDirections: HeroDirectionClass[] = [
        getHorizontalDirection(true),
        getHorizontalDirection(false),
        'dir-up',
        'dir-down',
      ];

      const clearTransientSlideClasses = () => {
        heroSlides.forEach((slide) => {
          slide.classList.remove('is-entering', 'is-leaving', 'dir-forward', 'dir-backward', 'dir-right', 'dir-left', 'dir-up', 'dir-down');
        });
      };

      const updateActiveDot = (activeIndex: number) => {
        heroDots.forEach((dot, dotIndex) => {
          const isActive = dotIndex === activeIndex;
          dot.classList.toggle('hero-dot--active', isActive);
          dot.setAttribute('aria-current', isActive ? 'true' : 'false');
        });
      };

      const moveToSlide = (nextIndex: number, directionClass: HeroDirectionClass = 'dir-right') => {
        if (nextIndex === currentSlide) return;
        const current = heroSlides[currentSlide];
        const next = heroSlides[nextIndex];
        if (!current || !next) return;

        setHeroSlideImageLoaded(next, true);

        if (transitionTimeoutId) {
          clearTimeout(transitionTimeoutId);
          transitionTimeoutId = undefined;
        }

        clearTransientSlideClasses();

        next.classList.add('is-active', 'is-entering', directionClass);
        current.classList.add('is-leaving', directionClass);

        transitionTimeoutId = window.setTimeout(() => {
          current.classList.remove('is-active', 'is-leaving', 'dir-forward', 'dir-backward', 'dir-right', 'dir-left', 'dir-up', 'dir-down');
          next.classList.remove('is-entering', 'dir-forward', 'dir-backward', 'dir-right', 'dir-left', 'dir-up', 'dir-down');
          const followingSlide = (currentSlide + 1) % heroSlides.length;
          heroSlides.forEach((slide, index) => {
            setHeroSlideImageLoaded(slide, index === currentSlide || index === followingSlide);
          });
          transitionTimeoutId = undefined;
        }, transitionDurationMs);

        currentSlide = nextIndex;
        updateActiveDot(currentSlide);
        updateHeroContent(currentSlide);
        triggerHeroTextAnimation();
      };

      updateActiveDot(currentSlide);
      updateHeroContent(currentSlide);
      triggerHeroTextAnimation();

      if (heroPrev) {
        heroPrev.setAttribute('aria-label', isEnglish ? 'Previous slide' : 'السلايد السابق');
      }

      if (heroNext) {
        heroNext.setAttribute('aria-label', isEnglish ? 'Next slide' : 'السلايد التالي');
      }

      heroDots.forEach((dot, index) => {
        dot.setAttribute('aria-label', isEnglish ? `Slide ${index + 1}` : `الشريحة ${index + 1}`);
      });

      let intervalId: number | undefined;
      const moveToNextAutoplaySlide = () => {
        const nextIndex = (currentSlide + 1) % heroSlides.length;
        const directionClass = autoplayDirections[autoplayDirectionIndex % autoplayDirections.length];
        autoplayDirectionIndex += 1;
        moveToSlide(nextIndex, directionClass);
      };
      const startAutoplayInterval = () => {
        intervalId = window.setInterval(moveToNextAutoplaySlide, 6000);
      };
      const stopAutoplay = () => {
        if (intervalId !== undefined) {
          clearInterval(intervalId);
          intervalId = undefined;
        }
        if (autoplayStartTimeoutId !== undefined) {
          clearTimeout(autoplayStartTimeoutId);
          autoplayStartTimeoutId = undefined;
        }
        if (autoplayLoadHandler) {
          window.removeEventListener('load', autoplayLoadHandler);
          autoplayLoadHandler = undefined;
        }
      };
      const startAutoplay = (delayMs: number) => {
        if (heroSlides.length <= 1) return;
        stopAutoplay();

        const beginAfterPageLoad = () => {
          autoplayLoadHandler = undefined;
          autoplayStartTimeoutId = window.setTimeout(() => {
            autoplayStartTimeoutId = undefined;
            moveToNextAutoplaySlide();
            startAutoplayInterval();
          }, delayMs);
        };

        if (document.readyState === 'complete') {
          beginAfterPageLoad();
        } else {
          autoplayLoadHandler = beginAfterPageLoad;
          window.addEventListener('load', beginAfterPageLoad, { once: true });
        }
      };
      const restartAutoplay = () => startAutoplay(6000);

      startAutoplay(15000);

      if (heroPrev) {
        const onPrevClick = () => {
          stopAutoplay();
          const nextIndex = (currentSlide - 1 + heroSlides.length) % heroSlides.length;
          moveToSlide(nextIndex, getHorizontalDirection(false));
          restartAutoplay();
        };
        heroPrev.addEventListener('click', onPrevClick);
        cleanups.push(() => heroPrev.removeEventListener('click', onPrevClick));
      }

      if (heroNext) {
        const onNextClick = () => {
          stopAutoplay();
          const nextIndex = (currentSlide + 1) % heroSlides.length;
          moveToSlide(nextIndex, getHorizontalDirection(true));
          restartAutoplay();
        };
        heroNext.addEventListener('click', onNextClick);
        cleanups.push(() => heroNext.removeEventListener('click', onNextClick));
      }

      heroDots.forEach((dot, dotIndex) => {
        const onDotClick = () => {
          if (dotIndex === currentSlide) return;
          stopAutoplay();
          const directionClass = getHorizontalDirection(dotIndex > currentSlide);
          moveToSlide(dotIndex, directionClass);
          restartAutoplay();
        };
        dot.addEventListener('click', onDotClick);
        cleanups.push(() => dot.removeEventListener('click', onDotClick));
      });

      const heroSection = document.getElementById('home');
      let touchStart: { x: number; y: number } | undefined;
      const onHeroTouchStart = (event: TouchEvent) => {
        const target = event.target;
        if (target instanceof Element && target.closest('a, button')) {
          touchStart = undefined;
          return;
        }

        const touch = event.touches[0];
        touchStart = touch ? { x: touch.clientX, y: touch.clientY } : undefined;
      };
      const onHeroTouchEnd = (event: TouchEvent) => {
        const start = touchStart;
        const touch = event.changedTouches[0];
        touchStart = undefined;
        if (!start || !touch) return;

        const deltaX = touch.clientX - start.x;
        const deltaY = touch.clientY - start.y;
        if (Math.abs(deltaX) < 50 || Math.abs(deltaX) <= Math.abs(deltaY)) return;

        const forward = document.documentElement.dir === 'rtl' ? deltaX > 0 : deltaX < 0;
        stopAutoplay();
        const nextIndex = (currentSlide + (forward ? 1 : -1) + heroSlides.length) % heroSlides.length;
        moveToSlide(nextIndex, getHorizontalDirection(forward));
        restartAutoplay();
      };
      const onHeroTouchCancel = () => {
        touchStart = undefined;
      };

      heroSection?.addEventListener('touchstart', onHeroTouchStart, { passive: true });
      heroSection?.addEventListener('touchend', onHeroTouchEnd, { passive: true });
      heroSection?.addEventListener('touchcancel', onHeroTouchCancel, { passive: true });
      if (heroSection) {
        cleanups.push(() => {
          heroSection.removeEventListener('touchstart', onHeroTouchStart);
          heroSection.removeEventListener('touchend', onHeroTouchEnd);
          heroSection.removeEventListener('touchcancel', onHeroTouchCancel);
        });
      }

      cleanups.push(() => {
        stopAutoplay();
        if (transitionTimeoutId) {
          clearTimeout(transitionTimeoutId);
        }
      });
    }

    return () => cleanups.forEach((fn) => fn());
  }, [language, navigate]);

  useEffect(() => {
    const observerOptions = { root: null, rootMargin: '0px 0px 100px 0px', threshold: 0 };
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const target = entry.target as HTMLElement;
          const delay = target.dataset.delay;
          if (delay) {
            setTimeout(() => {
              target.classList.add('in-view');
            }, Number(delay));
          } else {
            target.classList.add('in-view');
          }
          obs.unobserve(target);
        }
      });
    }, observerOptions);

    const observeTargets = (root: ParentNode) => {
      if (root instanceof Element && root.matches('.animate-on-scroll') && !root.classList.contains('in-view')) {
        observer.observe(root);
      }

      root.querySelectorAll('.animate-on-scroll:not(.in-view)').forEach((element) => observer.observe(element));
    };

    observeTargets(document);
    const mutationObserver = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node instanceof Element) observeTargets(node);
        });
      });
    });
    mutationObserver.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutationObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const nextProgress = maxScroll > 0 ? Math.min(window.scrollY / maxScroll, 1) : 0;

      setShowScrollTop(window.scrollY > 420);
      setScrollProgress(nextProgress);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const messengerUrl = 'https://m.me/ASCWWeg';
  const scrollRingDegrees = Math.max(scrollProgress * 360, 0);
  const servicesPromptImage = isEnglish ? '/images/services/pop-upE.webp' : '/images/services/pop-up.webp';
  const servicesPromptImageVariants = isEnglish ? '/image-variants/services/pop-upE' : '/image-variants/services/pop-up';

  return (
    <>
    {showServicesPrompt && (
      <div
        className="fixed inset-0 z-[150] flex items-center justify-center bg-slate-950/65 p-3 backdrop-blur-sm sm:p-5"
        onClick={dismissServicesPrompt}
        role="dialog"
        aria-modal="true"
        aria-labelledby="services-prompt-title"
      >
        <div
          className="relative aspect-[3/2] w-[min(96vw,600px,138vh)] shadow-2xl"
          onClick={(event) => event.stopPropagation()}
        >
          <img
            src={`${servicesPromptImageVariants}-700.webp`}
            srcSet={`${servicesPromptImageVariants}-400.webp 400w, ${servicesPromptImageVariants}-600.webp 600w, ${servicesPromptImageVariants}-700.webp 700w, ${servicesPromptImage} 1536w`}
            sizes="(max-width: 625px) 96vw, 600px"
            alt={t('مرحبًا بك في موقعنا الإلكتروني. خدماتك الإلكترونية أصبحت أسهل! اكتشف جميع الخدمات الإلكترونية.', 'Welcome to our website. Your electronic services are easier! Discover all electronic services.')}
            width={1536}
            height={1024}
            className="absolute inset-0 h-full w-full object-contain"
          />
          <button
            type="button"
            aria-label={t('إغلاق', 'Close')}
            onClick={dismissServicesPrompt}
            className={`absolute ${isEnglish ? 'left-0' : 'right-0'} top-0 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#0a3555] shadow-md transition hover:scale-105 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d7b05a]`}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-2/5 w-2/5">
              <path d="m6 6 12 12M18 6 6 18" strokeLinecap="round" />
            </svg>
          </button>
          <h2 id="services-prompt-title" className="sr-only">
            {t('مرحبًا بك في موقعنا الإلكتروني. خدماتك الإلكترونية أصبحت أسهل!', 'Welcome to our website. Your electronic services are easier!')}
          </h2>
          <button
            type="button"
            onClick={() => {
              setShowServicesPrompt(false);
              navigate(`${ROUTES.home}#our-services`);
            }}
            aria-label={t('اكتشف جميع الخدمات الإلكترونية', 'Discover all electronic services')}
            className="absolute bottom-[8%] left-[28%] h-[10%] w-[44%] rounded-full bg-transparent transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#d7b05a]"
          >
          </button>
        </div>
      </div>
    )}
    <Header />
    <main>
      <HeroSlider />
      <Suspense
        fallback={
          <section className="mx-auto max-w-7xl px-4 py-8 text-center text-sm font-semibold text-slate-500 sm:px-6 lg:px-8">
            {t('جاري تحميل المحتوى...', 'Loading content...')}
          </section>
        }
      >
        <BossWord
          adminInfo={adminInfo}
          adminInfoLoading={adminInfoLoading}
          adminInfoError={adminInfoError}
          onNearViewport={loadAdminInfoWhenVisible}
        />
      </Suspense>
      <Suspense
        fallback={
          <section className="mx-auto max-w-7xl px-4 py-8 text-center text-sm font-semibold text-slate-500 sm:px-6 lg:px-8">
            {t('جاري تحميل الأخبار...', 'Loading news...')}
          </section>
        }
      >
        <LatestNews
          latestNews={latestNews}
          newsLoading={newsLoading}
          newsError={newsError}
          onNearViewport={loadNewsWhenVisible}
        />
      </Suspense>
      <Suspense
        fallback={
          <section className="mx-auto max-w-7xl px-4 py-8 text-center text-sm font-semibold text-slate-500 sm:px-6 lg:px-8">
            {t('جاري تحميل أقسام الصفحة...', 'Loading page sections...')}
          </section>
        }
      >
        <MainContent />
      </Suspense>
    </main>
    <Suspense
      fallback={
        <footer className="px-4 py-6 text-center text-xs font-semibold text-slate-500">
          {t('جاري تحميل التذييل...', 'Loading footer...')}
        </footer>
      }
    >
      <Footer />
    </Suspense>
      <a
        href={messengerUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t('فتح محادثة ماسنجر', 'Open Messenger chat')}
        className="fixed bottom-5 right-3 z-50 inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#0084ff] text-white shadow-lg transition-transform duration-200 hover:scale-105"
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden="true">
          <path d="M12 2C6.48 2 2 6.14 2 11.25c0 2.92 1.46 5.53 3.75 7.23V22l3.23-1.77c.98.27 2 .41 3.02.41 5.52 0 10-4.14 10-9.25S17.52 2 12 2zm1.16 12.32-2.54-2.7-4.95 2.7 5.45-5.79 2.59 2.7 4.89-2.7-5.44 5.79z" />
        </svg>
      </a>
      <div
        className={`fixed bottom-4 left-4 z-50 flex h-14 w-14 items-center justify-center rounded-full transition-all duration-300 ${
          showScrollTop ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
        }`}
      >
        <button
          type="button"
          aria-label={t('العودة إلى أعلى الصفحة', 'Back to top')}
          onClick={scrollToTop}
          className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#0a3555] text-white transition-all duration-300 hover:bg-[#082b47] focus:outline-none focus-visible:outline-none"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
          </svg>
        </button>
      </div>
    </>
  );
}

export default HomePage;
