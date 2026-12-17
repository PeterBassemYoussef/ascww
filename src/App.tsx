import { Suspense, lazy, useEffect, useState, type MouseEvent } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import HomePage from './pages/Home';
import ScrollToTop from './components/ScrollToTop';
import PageTitle from './components/PageTitle';
import { LEGACY_ROUTE_REDIRECTS, ROUTES } from './constants/routes';
import { CENTRAL_LAB_DOCUMENTS, getCentralLabDocumentPath } from './constants/centralLabDocuments';
import { useSiteLanguage } from './context/SiteLanguageContext';

const News = lazy(() => import('./pages/News'));
const NewsDetails = lazy(() => import('./pages/NewsDetails'));
const Projects = lazy(() => import('./pages/Projects'));
const ProjectDetails = lazy(() => import('./pages/ProjectDetails'));
const AboutCompanyPage = lazy(() => import('./pages/About'));
const BranchesPage = lazy(() => import('./pages/Branches'));
const VisionAndMessagePage = lazy(() => import('./pages/AboutVisionMission'));
const OrganizationStructurePage = lazy(() => import('./pages/AboutStructure'));
const ContractsRegulationPage = lazy(() => import('./pages/AboutRegulations'));
const CompanyAchievementsPage = lazy(() => import('./pages/AboutAchievements'));
const AdviceAndContactPage = lazy(() => import('./pages/AwarenessContact'));
const CyberSecurityGuidelinesPage = lazy(() => import('./pages/AwarenessCyberSecurity'));
const ForKidsAndWomenPage = lazy(() => import('./pages/AwarenessCommunityOutreach'));
const LaboratoriesSectorPage = lazy(() => import('./pages/LaboratoriesSector'));
const LaboratoriesSectorCentralLabPage = lazy(() => import('./pages/LaboratoriesSectorCentralLab'));
const LaboratoriesSectorAchievementsPage = lazy(() => import('./pages/LaboratoriesSectorAchievements'));
const LaboratoriesSectorServicesPage = lazy(() => import('./pages/LaboratoriesSectorServices'));
const LaboratoriesSectorStructurePage = lazy(() => import('./pages/LaboratoriesSectorStructure'));
const LabOfCompanyPage = lazy(() => import('./pages/LabOfCompany'));
const WasteOfCompanyPage = lazy(() => import('./pages/WasteOfCompany'));
const TrainingOfCompanyPage = lazy(() => import('./pages/TrainingOfCompany'));
const InformationTechnologyOfCompanyPage = lazy(() => import('./pages/ItManagement'));
const SchoolRegistrationPage = lazy(() => import('./pages/SchoolRegistration'));
const SchoolOfCompanyPage = lazy(() => import('./pages/SchoolOfCompany'));
const SportOfCompanyPage = lazy(() => import('./pages/SportOfCompany'));
const SewageTreatmentPage = lazy(() => import('./pages/SanitationTreatment'));
const SafeSewageDisposalPage = lazy(() => import('./pages/SanitationSafeDisposal'));
const SaveSewageNetworkPage = lazy(() => import('./pages/SanitationNetworkPreservation'));
const IndustrialWastePage = lazy(() => import('./pages/SanitationIndustrialWaste'));
const IndustrialWasteRolePage = lazy(() => import('./pages/SanitationIndustrialWasteManagement'));
const CustomerCharterPage = lazy(() => import('./pages/ServicesCustomerCharter'));
const Tenders = lazy(() => import('./pages/Tenders'));
const TenderDetails = lazy(() => import('./pages/TenderDetails'));
const GeneralAdminTrainingPage = lazy(() => import('./pages/TrainingAdministrative'));
const TrainingHallsBookingPage = lazy(() => import('./pages/TrainingHallsBooking'));
const CallCenterPage = lazy(() => import('./pages/ServicesCustomerCare'));
const ProvideRequestPage = lazy(() => import('./pages/ServicesInquiries'));
const ProvideComplainePage = lazy(() => import('./pages/ServicesComplaints'));
const HotlineAppPage = lazy(() => import('./pages/ServicesHotlineApp'));
const MyReadingAppPage = lazy(() => import('./pages/ServicesMeterReading'));
const IntegritySupportOverviewPage = lazy(() => import('./pages/AboutIntegrity'));
const IntegritySupportHighlightsPage = lazy(() => import('./pages/AboutIntegrityActivities'));
const ProfessionalConductPage = lazy(() => import('./pages/AboutCodeOfConduct'));
const BossTripsPage = lazy(() => import('./pages/TripsTheBoss'));
const JobsAndCompetitionPage = lazy(() => import('./pages/CareersVacancies'));
const ResultOfWorkerPage = lazy(() => import('./pages/CareersResults'));
const ServicesEvidancePage = lazy(() => import('./pages/ServicesGuide'));
const ContractOnServicePage = lazy(() => import('./pages/ServicesContractProcedures'));
const SearchPage = lazy(() => import('./pages/ServicesSearch'));

function App() {
  const { language } = useSiteLanguage();
  const navigate = useNavigate();
  const isEnglish = language === 'en';
  const [showScrollTop, setShowScrollTop] = useState(false);
  const handleLocalizedAnchorClick = (event: MouseEvent<HTMLDivElement>) => {
    if (language !== 'en' || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!(event.target instanceof Element)) return;

    const anchor = event.target.closest<HTMLAnchorElement>('a[href]');
    const href = anchor?.getAttribute('href');
    if (!anchor || !href) return;
    if ((anchor.target && anchor.target !== '_self') || anchor.hasAttribute('download')) return;

    let targetUrl: URL;
    try {
      targetUrl = new URL(href, window.location.origin);
    } catch {
      return;
    }
    if (targetUrl.origin !== window.location.origin) return;
    if (targetUrl.pathname === '/en' || targetUrl.pathname === '/') {
      event.preventDefault();
      window.location.assign(`/en/${targetUrl.search}${targetUrl.hash}`);
      return;
    }
    if (targetUrl.pathname.startsWith('/en/')) return;

    event.preventDefault();
    navigate(`${targetUrl.pathname}${targetUrl.search}${targetUrl.hash}`);
  };

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 420);

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div style={{ display: 'contents' }} onClickCapture={handleLocalizedAnchorClick}>
      <ScrollToTop />
      <PageTitle />
      <Suspense
        fallback={
          <div className="mx-auto flex min-h-[50vh] max-w-6xl items-center justify-center px-4 text-sm font-semibold text-slate-500">
            {isEnglish ? 'Loading page...' : 'جاري تحميل الصفحة...'}
          </div>
        }
      >
        <Routes>
          <Route path={ROUTES.home} element={<HomePage />} />
          <Route path={ROUTES.aboutCompany} element={<AboutCompanyPage />} />
          <Route path={ROUTES.branches} element={<BranchesPage />} />
          <Route path={ROUTES.visionAndMessage} element={<VisionAndMessagePage />} />
          <Route path={ROUTES.organizationStructure} element={<OrganizationStructurePage />} />
          <Route path={ROUTES.contractsRegulation} element={<ContractsRegulationPage />} />
          <Route path={ROUTES.companyAchievements} element={<CompanyAchievementsPage />} />
          <Route path={ROUTES.awareness} element={<AdviceAndContactPage />} />
          <Route path={ROUTES.adviceAndContact} element={<AdviceAndContactPage />} />
          <Route path={ROUTES.cyberSecurityGuidelines} element={<CyberSecurityGuidelinesPage />} />
          <Route path={ROUTES.forKidsAndWomen} element={<ForKidsAndWomenPage />} />
          <Route path={ROUTES.laboratoriesSector} element={<LaboratoriesSectorPage />} />
          <Route path={ROUTES.laboratoriesSectorCentralLab} element={<LaboratoriesSectorCentralLabPage />} />
          {CENTRAL_LAB_DOCUMENTS.map((document) => (
            <Route
              key={document.id}
              path={`${ROUTES.laboratoriesSectorCentralLab}/${document.id}`}
              element={<Navigate to={getCentralLabDocumentPath(document)} replace />}
            />
          ))}
          <Route path={ROUTES.laboratoriesSectorCentralLabDocument} element={<LaboratoriesSectorCentralLabPage />} />
          <Route path={ROUTES.laboratoriesSectorAchievements} element={<LaboratoriesSectorAchievementsPage />} />
          <Route path={ROUTES.laboratoriesSectorServices} element={<LaboratoriesSectorServicesPage />} />
          <Route path={ROUTES.laboratoriesSectorStructure} element={<LaboratoriesSectorStructurePage />} />
          <Route path={ROUTES.labOfCompany} element={<LabOfCompanyPage />} />
          <Route path={ROUTES.wasteOfCompany} element={<WasteOfCompanyPage />} />
          <Route path={ROUTES.trainingOfCompany} element={<TrainingOfCompanyPage />} />
          <Route
            path={ROUTES.informationTechnologyOfCompany}
            element={<InformationTechnologyOfCompanyPage />}
          />
          <Route path={ROUTES.schoolRegistration} element={<SchoolRegistrationPage />} />
          <Route path={ROUTES.schoolGallery} element={<SchoolOfCompanyPage />} />
          <Route path={ROUTES.sportOfCompany} element={<SportOfCompanyPage />} />
          <Route path={ROUTES.sanitation} element={<SewageTreatmentPage />} />
          <Route path={ROUTES.sewageTreatment} element={<SewageTreatmentPage />} />
          <Route path={ROUTES.safeSewageDisposal} element={<SafeSewageDisposalPage />} />
          <Route path={ROUTES.saveSewageNetwork} element={<SaveSewageNetworkPage />} />
          <Route path={ROUTES.industrialWaste} element={<IndustrialWastePage />} />
          <Route path={ROUTES.industrialWasteRole} element={<IndustrialWasteRolePage />} />
          <Route path={ROUTES.customerCharter} element={<CustomerCharterPage />} />
          <Route path={ROUTES.newsArchive} element={<News />} />
          <Route path={ROUTES.newsDetails} element={<NewsDetails />} />
          <Route path={ROUTES.projectsArchive} element={<Projects />} />
          <Route path={ROUTES.projectDetails} element={<ProjectDetails />} />
          <Route path={ROUTES.tendersArchive} element={<Tenders />} />
          <Route path={ROUTES.tenderDetails} element={<TenderDetails />} />
          <Route path={ROUTES.generalAdminTraining} element={<GeneralAdminTrainingPage />} />
          <Route path={ROUTES.trainingHallsBooking} element={<TrainingHallsBookingPage />} />
          <Route path={ROUTES.callCenter} element={<CallCenterPage />} />
          <Route path={ROUTES.provideRequest} element={<ProvideRequestPage />} />
          <Route path={ROUTES.provideComplaine} element={<ProvideComplainePage />} />
          <Route path={ROUTES.hotlineApp} element={<HotlineAppPage />} />
          <Route path={ROUTES.myReadingApp} element={<MyReadingAppPage />} />
          <Route
            path={ROUTES.integritySupportOverview}
            element={<IntegritySupportOverviewPage />}
          />
          <Route
            path={ROUTES.integritySupportHighlights}
            element={<IntegritySupportHighlightsPage />}
          />
          <Route
            path={ROUTES.professionalConduct}
            element={<ProfessionalConductPage />}
          />
          <Route path={ROUTES.bossTrips} element={<BossTripsPage />} />
          <Route path={ROUTES.jobsAndCompetition} element={<JobsAndCompetitionPage />} />
          <Route path={ROUTES.resultOfWorker} element={<ResultOfWorkerPage />} />
          <Route path={ROUTES.servicesEvidance} element={<ServicesEvidancePage />} />
          <Route path={ROUTES.contractOnService} element={<ContractOnServicePage />} />
          <Route path={ROUTES.search} element={<SearchPage />} />
          <Route path="/news-company/:id" element={<NewsDetails />} />
          <Route path="/projects-company/:id" element={<ProjectDetails />} />
          <Route path="/allTenders/:id" element={<TenderDetails />} />
          <Route path="/alltenders/:id" element={<TenderDetails />} />
          {LEGACY_ROUTE_REDIRECTS.map((legacyRoute) => (
            <Route
              key={legacyRoute.from}
              path={legacyRoute.from}
              element={<Navigate to={legacyRoute.to} replace />}
            />
          ))}
          <Route path="*" element={<Navigate to={ROUTES.home} replace />} />
        </Routes>
      </Suspense>
      <a
        href="https://m.me/ASCWWeg"
        target="_blank"
        rel="noopener noreferrer"
        aria-label={isEnglish ? 'Open Messenger chat' : 'فتح محادثة ماسنجر'}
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
          aria-label={isEnglish ? 'Back to top' : 'العودة إلى أعلى الصفحة'}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#0a3555] text-white transition-all duration-300 hover:bg-[#082b47] focus:outline-none focus-visible:outline-none"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default App;
