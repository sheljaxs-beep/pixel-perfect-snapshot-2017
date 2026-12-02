import { describe, it, expect } from 'vitest';
import { fulfillmentSchema, isAdminRoles, orderStatuses } from '@/lib/admin-schema';
import { fulfillmentPatch } from '@/lib/admin-view';
const input = { id:'c07d11c9-46b4-4c9e-b1e6-d191a54c26d7',orderStatus:'Shipped',courier:' Blue Dart ',trackingNumber:' BD123456 ',expectedUpdatedAt:'2026-12-01T05:00:00+00:00' };
describe('admin order fulfillment', () => {
 it('supports the nine requested order statuses', () => { expect([...orderStatuses]).toEqual(['Pending','Confirmed','Processing','Shipped','Out for Delivery','Delivered','Cancelled','Returned','Refunded']); expect(fulfillmentSchema.safeParse({...input,orderStatus:'Paid'}).success).toBe(false); });
 it('records trimmed courier and tracking details', () => { expect(fulfillmentSchema.parse(input)).toMatchObject({courier:'Blue Dart',trackingNumber:'BD123456',orderStatus:'Shipped'}); });
 it('does not allow fulfillment input to change payment totals', () => { expect(fulfillmentSchema.safeParse({...input,total:1}).success).toBe(false); });
 it('preserves existing payment and customer details when changing fulfillment', () => { expect(fulfillmentPatch({total:2490,paymentStatus:'paid',email:'customer@example.com',orderStatus:'Pending'},input)).toEqual({total:2490,paymentStatus:'paid',email:'customer@example.com',orderStatus:'Shipped',courier:'Blue Dart',trackingNumber:'BD123456'}); });
 it('requires administrator roles rather than a customer role', () => { expect(isAdminRoles([{role:'user'}])).toBe(false); expect(isAdminRoles([{role:'admin'}])).toBe(true); });
});
