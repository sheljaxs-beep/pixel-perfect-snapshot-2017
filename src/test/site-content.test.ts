import { describe, expect, it } from 'vitest';
import { contentText, homeSectionKeys, mergeSiteSettings, orderedHomeSections, validateSiteContent } from '@/lib/site-content';
import { validateRecord } from '@/lib/admin-schema';
describe('admin website customisation',()=>{
 it('keeps existing section order when no changes are published',()=>{expect(orderedHomeSections({})).toEqual([...homeSectionKeys]);});
 it('hides the disabled homepage opening',()=>{expect(orderedHomeSections({'home-hero':{enabled:false}})).not.toContain('home-hero');});
 it('moves the newsletter before the opening when its order is lower',()=>{expect(orderedHomeSections({'home-hero':{sortOrder:10},'home-newsletter':{sortOrder:0}})[0]).toBe('home-newsletter');});
 it('reads edited story headings and retains unchanged text',()=>{expect(contentText({'story-intro':{heading:'Handmade stories'}},'story-intro','heading','Original')).toBe('Handmade stories');expect(contentText({},'story-intro','heading','Original')).toBe('Original');});
 it('merges individual social settings without removing other links',()=>{const settings=mergeSiteSettings({instagram:'https://www.instagram.com/steilza',contactEmail:'studio@steilza.com'});expect(settings.social.instagram).toBe('https://www.instagram.com/steilza');expect(settings.social.facebook).toBe('https://www.facebook.com/');expect(settings.contactEmail).toBe('studio@steilza.com');});
 it('rejects unsafe logo links',()=>{expect(()=>validateSiteContent('branding',{fullLogo:'javascript:alert(1)'})).toThrow();expect(validateSiteContent('branding',{fullLogo:'storage:logo.png'})).toEqual({fullLogo:'storage:logo.png'});});
 it('rejects settings outside the known customization fields',()=>{expect(validateSiteContent('branding',{enable3D:false,adminPassword:'invalid'})).toEqual({enable3D:false});});
 it('keeps product video, model and weight edits',()=>{const product={name:'Flower earrings',sku:'FLOWER-1',description:'Pressed flowers',price:1000,category:'earrings',collection:'flowers',images:[],dimensions:'2cm',material:'Resin',colours:[],stock:2,isNew:false,isBestseller:false,isFeatured:false,popularity:0,createdAt:'2026-12-09',isDemo:false,videos:['https://example.com/product.mp4'],model:'flower.glb',weight:'10g'};expect(validateRecord('products',product)).toMatchObject({videos:product.videos,model:'flower.glb',weight:'10g'});});
});
