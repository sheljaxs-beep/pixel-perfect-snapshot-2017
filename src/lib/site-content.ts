import { z } from 'zod';
import { siteSettings } from './catalog';

export interface ContentField { key: string; label: string; type?: 'area' | 'image' | 'boolean' | 'number' | 'email' | 'url' }
export interface ContentSection { slug: string; label: string; group: 'Website' | 'Settings'; fields: ContentField[]; defaults: Record<string, unknown> }
const field = (key: string, label: string, type?: ContentField['type']): ContentField => ({ key, label, ...(type ? { type } : {}) });
const section = (slug: string, label: string, defaults: Record<string, unknown> = {}, extra: ContentField[] = []): ContentSection => ({ slug, label, group: 'Website', defaults, fields: [field('heading','Heading'), field('description','Description','area'), ...extra] });
export const homeSectionKeys = ['home-hero','home-categories','home-arrivals','home-collections','home-bestsellers','home-story','home-values','home-gifting','home-testimonials','home-instagram','home-newsletter'] as const;
const home = (slug: string, label: string, defaults: Record<string, unknown> = {}, extra: ContentField[] = []): ContentSection => ({ ...section(slug,label,defaults,extra), fields: [field('enabled','Show this section','boolean'),field('sortOrder','Display order','number'),field('eyebrow','Small heading'),field('heading','Heading'),field('description','Description','area'),...extra], defaults: { enabled: true, sortOrder: homeSectionKeys.indexOf(slug as typeof homeSectionKeys[number]), ...defaults } });
export const contentSections: ContentSection[] = [
 { slug:'site-settings',label:'Contact & social links',group:'Settings',defaults:{announcement:siteSettings.announcement,contactEmail:siteSettings.contactEmail,instagram:siteSettings.social.instagram,facebook:siteSettings.social.facebook,pinterest:siteSettings.social.pinterest},fields:[field('announcement','Announcement'),field('contactEmail','Contact email','email'),field('phone','Contact phone'),field('instagram','Instagram','url'),field('facebook','Facebook','url'),field('pinterest','Pinterest','url')] },
 { slug:'branding',label:'Logos & presentation',group:'Settings',defaults:{enable3D:true},fields:[field('wordmarkGold','Gold wordmark','image'),field('wordmarkNavy','Navy wordmark','image'),field('fullLogo','Full logo','image'),field('enable3D','Enable desktop 3D scenes','boolean')] },
 { slug:'catalog-mode',label:'Live catalogue',group:'Settings',defaults:{enabled:false},fields:[field('enabled','Use only published products, categories and collections','boolean')] },
 home('home-hero','Homepage opening',{eyebrow:'Handcrafted resin art jewellery',heading:'',description:'Discover a world where handcrafted resin jewellery becomes wearable art.',ctaText:'Shop Collection',secondaryCtaText:'Explore STEILZA'},[field('image','Background photo','image'),field('ctaText','Shop button'),field('secondaryCtaText','Story button')]),
 home('home-categories','Jewellery categories',{eyebrow:'Shop by category',heading:'Discover Your Style'}),
 home('home-arrivals','New arrivals',{eyebrow:'New arrivals',heading:'New Expressions of Art',ctaText:'View all new pieces'},[field('ctaText','Button text')]),
 home('home-collections','Signature collections',{eyebrow:'Signature collections',heading:'Six Stories, Poured by Hand',description:'Each collection begins with a single inspiration — a garden, a tide, a sky full of stars.'}),
 home('home-bestsellers','Bestsellers',{eyebrow:'Bestsellers',heading:'The Pieces Everyone Loves'}),
 home('home-story','Homepage story',{eyebrow:'Our story',heading:'More Than Jewellery. A Form of Art.',description:'At STEILZA, every creation begins with imagination. We transform colours, textures and artistic inspiration into distinctive jewellery pieces. Each design celebrates individuality and brings a little piece of art into everyday life.',ctaText:'Discover Our Story'},[field('image','Story photo','image'),field('ctaText','Button text')]),
 home('home-values','Brand values',{eyebrow:'Why STEILZA',heading:'Art, Made to Be Worn'},Array.from({length:4},(_,i)=>[field(`title${i}`,'Value '+(i+1)),field(`body${i}`,'Value description '+(i+1),'area')]).flat()),
 home('home-gifting','Gifting',{eyebrow:'Gifting',heading:'Gift Something Different.',description:'A handcrafted piece of art says more than any ordinary gift.'},Array.from({length:4},(_,i)=>[field(`title${i}`,'Occasion '+(i+1)),field(`note${i}`,'Occasion note '+(i+1)),field(`image${i}`,'Occasion photo '+(i+1),'image'),field(`collection${i}`,'Collection URL name '+(i+1))]).flat()),
 home('home-testimonials','Testimonials',{eyebrow:'Kind words',heading:'Loved by Our Community'}),home('home-instagram','Instagram gallery',{eyebrow:'@steilza',heading:'The World of STEILZA',ctaText:'Follow us on Instagram'},[field('ctaText','Button text')]),
 home('home-newsletter','Newsletter',{eyebrow:'Newsletter',heading:'Stay Inspired.',description:'Be the first to see new collections, studio stories and gifting edits.'}),
 section('story-hero','Our Story opening',{},[field('image','Opening photo','image')]),
 section('story-intro','Our Story introduction',{},[field('image0','Left photo','image'),field('image1','Right photo','image')]),
 section('story-process','Our Story process',{},Array.from({length:4},(_,i)=>[field(`title${i}`,'Step '+(i+1)),field(`body${i}`,'Step description '+(i+1),'area')]).flat()),
 section('story-closing','Our Story closing',{},[field('ctaText','Button text')]),
 section('contact-page','Contact page'),
 ...['shop','collections','cart','wishlist','account'].map(slug=>({...section('page-'+slug,slug+' page',{},[field('eyebrow','Small heading'),field('image','Banner photo','image')])})),
 section('page-checkout','Checkout headings',{},[field('shippingHeading','Shipping heading'),field('deliveryHeading','Delivery heading'),field('reviewHeading','Review heading')]),
 section('footer','Footer',{heading:'Join the STEILZA circle',description:'New collections, studio stories and gifting ideas — never spam.',tagline:'Artistry you can wear.',copyright:'STEILZA. Handcrafted in India.'},[field('tagline','Tagline'),field('copyright','Copyright text')]),
 ...['shipping-policy','return-policy','refund-policy','privacy-policy','terms','order-tracking'].map(slug=>section('help-'+slug,slug.replaceAll('-',' '),{},[field('body','Page content','area')])),
 section('help-faqs','Frequently asked questions',{},Array.from({length:8},(_,i)=>[field(`question${i}`,'Question '+(i+1)),field(`answer${i}`,'Answer '+(i+1),'area')]).flat()),
];
export function contentText(content: Record<string, Record<string, unknown>>, slug: string, key: string, fallback: string): string {
 const value = content[slug]?.[key]; return typeof value === 'string' && value.trim() ? value : fallback;
}
export function orderedHomeSections(content: Record<string, Record<string, unknown>>) {
 return homeSectionKeys.filter(key=>content[key]?.['enabled'] !== false).sort((a,b)=>Number(content[a]?.['sortOrder'] ?? homeSectionKeys.indexOf(a))-Number(content[b]?.['sortOrder'] ?? homeSectionKeys.indexOf(b)));
}
export function mergeSiteSettings(data: Record<string, unknown> = {}) {
 const social = typeof data['social'] === 'object' && data['social'] !== null ? data['social'] as Record<string,unknown> : {};
 const string = (key: string, fallback: string) => typeof data[key] === 'string' ? String(data[key]) : fallback;
 return { ...siteSettings, announcement:string('announcement',siteSettings.announcement),contactEmail:string('contactEmail',siteSettings.contactEmail), social:{instagram:string('instagram',String(social['instagram'] ?? siteSettings.social.instagram)),facebook:string('facebook',String(social['facebook'] ?? siteSettings.social.facebook)),pinterest:string('pinterest',String(social['pinterest'] ?? siteSettings.social.pinterest))} };
}
const safeImage = z.string().max(2000).refine(value=>!value || /^https:\/\//.test(value) || /^storage:[a-zA-Z0-9/_ .-]+$/.test(value),'Use an HTTPS image URL or an uploaded image.');
export function validateSiteContent(slug: string, data: Record<string,unknown>) {
 const definition = contentSections.find(item=>item.slug === slug);
 if (!definition) throw new Error('Unknown website section');
 const shape: Record<string,z.ZodTypeAny> = {};
 for (const f of definition.fields) shape[f.key] = (f.type === 'boolean' ? z.boolean() : f.type === 'number' ? z.number().int().min(0).max(1000) : f.type === 'image' ? safeImage : f.type === 'url' ? z.union([z.literal(''),z.string().url().startsWith('https://')]) : f.type === 'email' ? z.union([z.literal(''),z.string().email()]) : z.string().max(f.type === 'area' ? 20000 : 500)).optional();
 return z.object(shape).parse(data);
}
