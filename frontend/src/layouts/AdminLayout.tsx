/* eslint-disable react-refresh/only-export-components */
import { useCallback, useEffect, useState } from 'react';
import { Outlet, useLocation, useOutletContext } from 'react-router-dom';
import * as signalR from '@microsoft/signalr';
import { Menu } from 'lucide-react';
import api, { API_BASE_URL } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { DashboardSummary, Order, PagedResponse, Reservation } from '../types';
import AdminSidebar from '../components/admin/Sidebar';

export interface AlertItem {
    id: number;
    text: string;
    time: string;
}

export interface AdminOutletContext {
    summary: DashboardSummary | null;
    reservations: Reservation[];
    orders: Order[];
    alerts: AlertItem[];
    loading: boolean;
    refresh: () => Promise<void>;
    clearAlerts: () => void;
}

export function useAdminData() {
    return useOutletContext<AdminOutletContext>();
}

const PAGE_TITLES: Record<string, string> = {
    '/admin': 'Overview',
    '/admin/reservations': 'Reservations',
    '/admin/orders': 'Orders',
    '/admin/alerts': 'Live Alerts',
};

export default function AdminLayout() {
    const { token } = useAuth();
    const { pathname } = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const [summary, setSummary] = useState<DashboardSummary | null>(null);
    const [reservations, setReservations] = useState<Reservation[]>([]);
    const [orders, setOrders] = useState<Order[]>([]);
    const [alerts, setAlerts] = useState<AlertItem[]>([]);
    const [loading, setLoading] = useState(true);

    const refresh = useCallback(async () => {
        try {
            const [sumRes, rsvRes, ordRes] = await Promise.allSettled([
                api.get<DashboardSummary>('/admin/dashboard'),
                api.get<PagedResponse<Reservation> | Reservation[]>('/reservations'),
                api.get<PagedResponse<Order> | Order[]>('/orders'),
            ]);

            if (sumRes.status === 'fulfilled') {
                setSummary(sumRes.value.data);
            } else {
                console.error('Dashboard error:', sumRes.reason);
            }

            if (rsvRes.status === 'fulfilled') {
                const data = rsvRes.value.data;
                setReservations(Array.isArray(data) ? data : data.items ?? []);
            } else {
                console.error('Reservations error:', rsvRes.reason);
            }

            if (ordRes.status === 'fulfilled') {
                const data = ordRes.value.data;
                setOrders(Array.isArray(data) ? data : data.items ?? []);
            } else {
                console.error('Orders error:', ordRes.reason);
            }
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        refresh();

        const connection = new signalR.HubConnectionBuilder()
            .withUrl(`${API_BASE_URL}/hubs/admin-alerts`, {
                accessTokenFactory: () => token ?? '',
            })
            .withAutomaticReconnect()
            .build();

        const pushAlert = (text: string) => {
            const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            setAlerts((prev) => [{ id: Date.now() + Math.random(), text, time }, ...prev].slice(0, 30));
            refresh();
        };

        connection.on('NewReservation', (d: { bookingCode: string; guestName: string; tableNumber: string }) =>
            pushAlert(`New Reservation ${d.bookingCode}: ${d.guestName} (Table ${d.tableNumber})`)
        );
        connection.on('ReservationCancelled', (d: { bookingCode: string }) =>
            pushAlert(`Reservation Cancelled: ${d.bookingCode}`)
        );
        connection.on('NewOrder', (d: { orderCode: string; totalAmount: number; guestName: string }) =>
            pushAlert(`New Order ${d.orderCode}: $${Number(d.totalAmount).toFixed(2)} (${d.guestName})`)
        );

        connection.start().catch(() => { });

        return () => {
            connection.stop();
        };
    }, [token, refresh]);

    const title = PAGE_TITLES[pathname] ?? 'Admin Console';

    return (
        <div className="flex min-h-screen bg-bg text-ink">
            <AdminSidebar
                open={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
                alertCount={alerts.length}
            />

            <div className="flex min-w-0 flex-1 flex-col">
                <header className="sticky top-0 z-20 flex items-center justify-between border-b border-border bg-bg/85 px-4 py-3.5 backdrop-blur-md lg:px-8">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setSidebarOpen(true)}
                            aria-label="Open sidebar"
                            className="rounded-lg border border-border bg-surface p-2 text-ink lg:hidden cursor-pointer"
                        >
                            <Menu className="h-5 w-5" />
                        </button>
                        <h1 className="text-xl font-bold tracking-tight">{title}</h1>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-secondary">
                        <span className="h-2 w-2 rounded-full bg-success" />
                        SignalR Live
                    </div>
                </header>

                <main className="flex-1 p-4 lg:p-8">
                    <Outlet
                        context={{
                            summary,
                            reservations,
                            orders,
                            alerts,
                            loading,
                            refresh,
                            clearAlerts: () => setAlerts([]),
                        } satisfies AdminOutletContext}
                    />
                </main>
            </div>
        </div>
    );
}