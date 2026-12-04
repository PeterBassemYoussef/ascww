import { memo, useEffect, useRef } from 'react';
import type { AdminInfoResponse } from '../types';
import { ADMIN_IMAGE_ENDPOINT, sanitizeBossSpeechHtml } from '../utils/helpers';
import { getOptimizedImageSrcSet, getOptimizedImageUrl } from '../utils/imageOptimization';
import { useSiteLanguage } from '../context/SiteLanguageContext';

type BossWordProps = {
    adminInfo: AdminInfoResponse | null;
    adminInfoLoading: boolean;
    adminInfoError: string | null;
    onNearViewport: () => void;
};

function BossWord({ adminInfo, adminInfoLoading, adminInfoError, onNearViewport }: BossWordProps) {
    const sectionRef = useRef<HTMLElement>(null);
    const { language } = useSiteLanguage();
    const isEnglish = language === 'en';
    const t = (arabic: string, english: string) => (isEnglish ? english : arabic);
    const bossTitle = adminInfo?.boss_title?.trim() || t('السيد المهندس', 'Eng.');
    const bossName = adminInfo?.boss_name?.trim() || t('رئيس مجلس الإدارة', 'Chairman of the Board');
    const speechHtml = adminInfo?.boss_speech?.trim()
        ? sanitizeBossSpeechHtml(adminInfo.boss_speech)
        : isEnglish
            ? '<p>We always strive to deliver drinking water and wastewater services with the highest quality, while continuously developing infrastructure and improving operational efficiency to serve citizens.</p>'
            : '<p>نسعى دائمًا إلى تقديم خدمات مياه الشرب والصرف الصحي بأعلى جودة، مع التطوير المستمر للبنية التحتية ورفع كفاءة التشغيل لخدمة المواطنين.</p>';
    const bossImageName = (adminInfo?.boss_image || 'boss.jpg').split('/').pop() || 'boss.jpg';
    const bossImageUrl = `${ADMIN_IMAGE_ENDPOINT}/${encodeURIComponent(bossImageName)}`;

    useEffect(() => {
        const section = sectionRef.current;
        if (!section || typeof IntersectionObserver === 'undefined') {
            onNearViewport();
            return;
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    onNearViewport();
                    observer.disconnect();
                }
            },
            { rootMargin: '200px 0px' },
        );
        observer.observe(section);

        return () => observer.disconnect();
    }, [onNearViewport]);

    return (
        <section ref={sectionRef} id="boss-word" dir={isEnglish ? 'ltr' : 'rtl'} className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
            <div className="boss-word-card">
                <div className="boss-word-grid">
                    <div className="boss-word-content order-2 p-5 sm:p-8 lg:order-2">
                        <p className="boss-word-kicker">{t('كلمة السيد رئيس مجلس الإداره والعضو المنتدب', 'Message from the Chairman and Managing Director')}</p>
                        <div className="boss-word-body" aria-live="polite">
                            {adminInfoLoading ? (
                                <p className="text-sm leading-7 text-slate-600 sm:text-base sm:leading-8">{t('جاري تحميل كلمة السيد رئيس مجلس الإداره والعضو المنتدب...', 'Loading the Chairman and Managing Director message...')}</p>
                            ) : adminInfoError ? (
                                <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800">{adminInfoError}</p>
                            ) : (
                                <>
                                    <div className="boss-speech-content" dangerouslySetInnerHTML={{ __html: speechHtml }}></div>
                                    <div className="boss-word-signature">
                                        <p>{bossTitle}</p>
                                        <p>{bossName}</p>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                    <div className="boss-word-media order-1 relative overflow-hidden bg-slate-100 lg:order-1">
                        <img
                            src={getOptimizedImageUrl(bossImageUrl)}
                            srcSet={getOptimizedImageSrcSet(bossImageUrl)}
                            sizes="(max-width: 768px) 100vw, 33vw"
                            alt={isEnglish ? `Photo of ${bossName}` : `صورة ${bossName}`}
                            className="boss-word-photo h-full w-full object-cover"
                            loading="lazy"
                            decoding="async"
                            onError={(event) => {
                                const image = event.currentTarget;
                                if (image.dataset.fallbackApplied) return;
                                image.dataset.fallbackApplied = 'true';
                                image.removeAttribute('srcset');
                                image.src = `${ADMIN_IMAGE_ENDPOINT}/boss.jpg`;
                            }}
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}

export default memo(BossWord);
