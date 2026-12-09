import { ContentManager } from "@/components/admin/ContentManager";
import { createFileRoute, notFound } from '@tanstack/react-router';
import { adminSections, sectionLabels, type AdminSection } from '@/lib/admin-schema';
import { AdminRecords } from '@/components/admin/AdminRecords';
export const Route = createFileRoute('/_authenticated/admin/$section')({
 beforeLoad: ({ params }) => { const section = adminSections.find(s => s === params.section); if (!section) throw notFound(); return { section }; },
 head: ({ params }) => { const label = sectionLabels[params.section as AdminSection] ?? 'Store management'; return { meta: [{ title: label + ' | STEILZA Admin' }, { name: 'description', content: 'Manage STEILZA ' + label.toLowerCase() + '.' }, { property: 'og:title', content: label + ' | STEILZA Admin' }, { property: 'og:description', content: 'Authorised STEILZA store management.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }, { name: 'robots', content: 'noindex' }] }; },
 component: SectionPage,
});
function SectionPage() { const { section } = Route.useRouteContext(); return section === "website_content" || section === "settings" ? <ContentManager key={section} settings={section === "settings"} /> : <AdminRecords key={section} section={section} />; }
