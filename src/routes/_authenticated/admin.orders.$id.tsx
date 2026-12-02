import { createFileRoute } from '@tanstack/react-router';
import { OrderDetail } from '@/components/admin/OrderDetail';
export const Route = createFileRoute('/_authenticated/admin/orders/$id')({ head: () => ({ meta: [{ title:'Manage Order | STEILZA Admin' },{ name:'description',content:'Manage order fulfillment, shipment tracking and order history.' },{ property:'og:title',content:'Manage Order | STEILZA Admin' },{ property:'og:description',content:'Secure order management for STEILZA.' },{ property:'og:type',content:'website' },{ name:'twitter:card',content:'summary' },{ name:'robots',content:'noindex' }] }), component: OrderPage });
function OrderPage() { const { id } = Route.useParams(); return <OrderDetail key={id} id={id} />; }
