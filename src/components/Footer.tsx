import { memo } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../constants/routes';
import { useSiteLanguage } from '../context/SiteLanguageContext';

function Footer() {
    const { language } = useSiteLanguage();
    const isEnglish = language === 'en';
    const t = (arabic: string, english: string) => (isEnglish ? english : arabic);

    return (
        <footer dir={isEnglish ? 'ltr' : 'rtl'} className="relative overflow-hidden bg-slate-950 text-slate-300">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(17,112,176,0.22),_transparent_55%)]"></div>
            <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
                <div className="grid gap-6 text-center sm:gap-8 md:grid-cols-2 md:text-start lg:grid-cols-3">
                    <div className="h-full">
                        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-[#f1f5f9d9] p-3 shadow-[0_14px_35px_rgba(2,6,23,0.35)]">
                            <div className="mb-3 flex items-center justify-between">
                                <h3 className="text-base font-bold text-slate-900">{t('مقر الشركة', 'Company Headquarters')}</h3>
                                <span className="rounded-full bg-[#0a3555]/80 px-2.5 py-1 text-[11px] font-bold text-slate-100">{t('أسيوط', 'Assiut')}</span>
                            </div>
                            <iframe
                                title={t('موقع شركة مياه الشرب والصرف الصحي بأسيوط والوادي الجديد', 'Assiut and New Valley Water and Wastewater Company location')}
                                src="https://maps.google.com/maps?q=%D8%B4%D8%B1%D9%83%D8%A9%20%D9%85%D9%8A%D8%A7%D9%87%20%D8%A7%D9%84%D8%B4%D8%B1%D8%A8%20%D9%88%D8%A7%D9%84%D8%B5%D8%B1%D9%81%20%D8%A7%D9%84%D8%B5%D8%AD%D9%8A%20%D8%A8%D8%A3%D8%B3%D9%8A%D9%88%D8%B7%20%D9%88%D8%A7%D9%84%D9%88%D8%A7%D8%AF%D9%8A%20%D8%A7%D9%84%D8%AC%D8%AF%D9%8A%D8%AF&z=14&output=embed"
                                className="h-48 w-full rounded-xl border-0 sm:h-56"
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                            ></iframe>
                            <a
                                href="https://www.google.com/maps/search/?api=1&query=%D8%B4%D8%B1%D9%83%D8%A9+%D9%85%D9%8A%D8%A7%D9%87+%D8%A7%D9%84%D8%B4%D8%B1%D8%A8+%D9%88%D8%A7%D9%84%D8%B5%D8%B1%D9%81+%D8%A7%D9%84%D8%B5%D8%AD%D9%8A+%D8%A8%D8%A3%D8%B3%D9%8A%D9%88%D8%B7+%D9%88%D8%A7%D9%84%D9%88%D8%A7%D8%AF%D9%8A+%D8%A7%D9%84%D8%AC%D8%AF%D9%8A%D8%AF"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#0a3555] to-[#1170b0] px-5 py-2 text-sm font-bold text-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:from-[#082b47] hover:to-[#0a3555]"
                            >
                                {t('فتح في خرائط جوجل', 'Open in Google Maps')}
                            </a>
                        </div>
                    </div>

                    <div className="h-full px-1 py-1">
                        <h3 className="mb-4 text-base font-bold text-white">{t('بيانات الشركة', 'Company Information')}</h3>
                        <div className="space-y-3 text-sm leading-7 text-slate-300">
                            <p>{t('عنوان الفرع الرئيسى : محطة مياه المرشحة بنزلة عبد اللاه - أسيوط', 'Main branch address: Al-Marshaha Water Station, Nazlet Abdallah, Assiut')}</p>
                            <p>{t('رقم الهاتف : 2331604-088', 'Phone: 088-2331604')}</p>
                            <p>{t('صندوق بريد : 71111', 'P.O. Box: 71111')}</p>
                            <p>{t('رقم الفاكس : 2131662-088', 'Fax: 088-2131662')}</p>
                        </div>
                        <div className="mt-5 flex flex-wrap items-center justify-center gap-2 md:justify-start">
                            <a href="https://www.instagram.com/mediawater2022/" target="_blank" rel="noopener noreferrer" aria-label={t('إنستجرام', 'Instagram')} className="social-icon social-icon--instagram order-4">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                    <rect x="3" y="3" width="18" height="18" rx="5" />
                                    <circle cx="12" cy="12" r="4" />
                                    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                                </svg>
                            </a>
                            <a href="https://www.tiktok.com/@ascww.media.center" target="_blank" rel="noopener noreferrer" aria-label={t('تيك توك', 'TikTok')} className="social-icon social-icon--tiktok order-5">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                    <path d="M19.6 7.3a5.8 5.8 0 0 1-3.7-1.4v8.2a5.7 5.7 0 1 1-5.7-5.7c.4 0 .8 0 1.2.1v3.2a2.5 2.5 0 1 0 1.4 2.3V2h3.2c.2 2 1.7 3.7 3.6 4.1v1.2Z" />
                                </svg>
                            </a>
                            <a href="https://www.facebook.com/ASCWWeg" target="_blank" rel="noopener noreferrer" aria-label={t('فيسبوك', 'Facebook')} className="social-icon social-icon--facebook order-1">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 2h-3a6 6 0 0 0-6 6v4H7v4h2v6h4v-6h3l1-4h-4V8a2 2 0 0 1 2-2h1z" /></svg>
                            </a>
                            <a href="https://api.whatsapp.com/send?phone=201281565653" target="_blank" rel="noopener noreferrer" aria-label={t('واتساب', 'WhatsApp')} className="social-icon social-icon--whatsapp order-2">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
                            </a>
                            <a href="https://www.youtube.com/@waterassiutguide" target="_blank" rel="noopener noreferrer" aria-label={t('يوتيوب', 'YouTube')} className="social-icon social-icon--youtube order-3">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.96-2C18.88 4 12 4 12 4s-6.88 0-8.58.46a2.78 2.78 0 0 0-1.96 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.42 19c1.7.46 8.58.46 8.58.46s6.88 0 8.58-.46a2.78 2.78 0 0 0 1.96-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" /><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" /></svg>
                            </a>
                        </div>
                    </div>

                    <div className="h-full px-1 py-1">
                        <h3 className="mb-4 text-base font-bold text-white">{t('روابط تهمك', 'Useful Links')}</h3>
                        <div className="space-y-2 text-sm">
                            <a className="block transition hover:text-white" href="http://bills.ascww.com.eg/Inqeury.aspx" target="_blank" rel="noopener noreferrer">{t('استعلم عن فاتورتك', 'Check your bill')}</a>
                            <Link className="block transition hover:text-white" to={ROUTES.callCenter}>{t('خدمة العملاء', 'Customer service')}</Link>
                            <Link className="block transition hover:text-white" to={ROUTES.projectsArchive}>{t('أرشيف المشروعات', 'Projects archive')}</Link>
                            <Link className="block transition hover:text-white" to={ROUTES.newsArchive}>{t('أرشيف الأخبار', 'News archive')}</Link>
                            <Link className="block transition hover:text-white" to={ROUTES.tendersArchive}>{t('المناقصات', 'Tenders')}</Link>
                            <Link className="block transition hover:text-white" to={ROUTES.generalAdminTraining}>{t('الإدارة العامة للتدريب', 'General Administration of Training')}</Link>
                            <Link className="block transition hover:text-white" to={ROUTES.schoolRegistration}>{t('المدرسة الفنية', 'Technical school')}</Link>
                        </div>
                    </div>
                </div>

                <div className="mt-10 border-t border-white/10 pt-5 text-center text-xs text-slate-400 sm:text-sm">
                    <p>{t('جميع الحقوق محفوظة © لشركة مياه الشرب و الصرف الصحى بأسيوط و الوادى الجديد 2026', 'All rights reserved © Assiut and New Valley Water and Wastewater Company 2026')}</p>
                    <p className="mt-1">{t('الموقع من تطوير الإدارة العامة لتكنولوجيا المعلومات بالشركة', 'Website developed by the General Administration of Information Technology')}</p>
                </div>
            </div>
        </footer>
    );
}

export default memo(Footer);
