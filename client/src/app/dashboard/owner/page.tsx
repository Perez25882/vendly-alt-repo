'use client';
import React, { useMemo } from 'react';
import {
  BarChart, Bar, XAxis, Tooltip, ResponsiveContainer
} from 'recharts';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

const OwnerDashboard: React.FC = () => {
  const { data: clients = [] } = useQuery({ queryKey: ['adminClients'], queryFn: async () => { try { const { data } = await api.get('/clients'); return data.data; } catch { return []; } }});
  const { data: resellers = [] } = useQuery({ queryKey: ['adminResellers'], queryFn: async () => { try { const { data } = await api.get('/resellers'); return data.data; } catch { return []; } }});
  const { data: orders = [] } = useQuery({ queryKey: ['adminOrders'], queryFn: async () => { try { const { data } = await api.get('/orders'); return data.data; } catch { return []; } }});
  const { data: products = [] } = useQuery({ queryKey: ['adminProducts'], queryFn: async () => { try { const { data } = await api.get('/products'); return data.data; } catch { return []; } }});

  // Memoized platform-wide financial metrics to ensure performance as order volume scales.
  const metrics = useMemo(() => {
    const totalVolume = orders.reduce((sum: number, order: any) => sum + (order.totalAmount || 0), 0);
    const platformRevenue = totalVolume * 0.02;
    
    const clientRevenue = orders.reduce((sum: number, order: any) => sum + (order.baseAmount || 0), 0);
    const resellerRevenue = orders.reduce((sum: number, order: any) => sum + (order.resellerMargin || 0), 0);

    return {
      totalVolume,
      platformRevenue,
      clientRevenue,
      resellerRevenue,
      growthData: [
        { name: 'NOV', value: 30 },
        { name: 'DEC', value: 45 },
        { name: 'JAN', value: totalVolume > 0 ? 60 : 20 },
        { name: 'FEB', value: totalVolume > 500 ? 95 : 30 },
      ]
    };
  }, [orders, products]);

  const statCards = [
    { label: 'Total GMV', value: `GHS ${metrics.totalVolume.toFixed(0)}`, icon: 'analytics' },
    { label: 'Platform Revenue', value: `GHS ${metrics.platformRevenue.toFixed(0)}`, icon: 'payments' },
    { label: 'Active Clients', value: clients.length, icon: 'store' },
    { label: 'Active Resellers', value: resellers.length, icon: 'groups' },
    { label: 'Total Orders', value: orders.length, icon: 'shopping_cart' },
    { label: 'Payout Queue', value: '3', icon: 'pending_actions', color: 'text-error' },
  ];

  return (
    <div className="p-4 md:p-8 max-w-[1600px] mx-auto w-full">
      <div className="mb-8 md:mb-12">
        <h2 className="text-2xl md:text-4xl font-black text-on-surface tight-tracking mb-1 text-primary">Platform Control Center</h2>
        <p className="text-secondary text-sm font-medium">Full visibility and control across all clients and resellers.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-6 mb-8 md:mb-12">
        {statCards.map((stat, i) => (
          <div key={i} className="bg-surface-container-lowest p-4 border border-outline-variant/20 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <p className="text-[9px] uppercase tracking-widest font-bold text-secondary">{stat.label}</p>
              <span className={`material-symbols-outlined text-sm ${stat.color || 'text-primary/40'}`}>{stat.icon}</span>
            </div>
            <p className="text-xl font-black text-on-surface">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-12 gap-6 md:gap-8 mb-8 md:mb-12">
        <div className="col-span-12 lg:col-span-8 space-y-8">
          {/* Client Management */}
          <div className="bg-surface-container-lowest border border-outline-variant/20 overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-outline-variant/20 flex justify-between items-center bg-surface-container-low/30">
              <h3 className="text-[10px] uppercase tracking-[0.2em] font-bold text-on-surface">Client Management</h3>
              <button className="text-[10px] font-bold text-primary uppercase tracking-widest hover:underline">View All</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-container-low/50">
                  <tr>
                    <th className="px-6 py-3 text-[9px] uppercase tracking-widest font-bold text-secondary">Client</th>
                    <th className="px-6 py-3 text-[9px] uppercase tracking-widest font-bold text-secondary">Tier</th>
                    <th className="px-6 py-3 text-[9px] uppercase tracking-widest font-bold text-secondary text-right">GMV</th>
                    <th className="px-6 py-3 text-[9px] uppercase tracking-widest font-bold text-secondary text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/10 text-[11px]">
                  {clients.map((client: any) => (
                    <tr key={client._id || client.id} className="hover:bg-surface-container-low/20 transition-colors cursor-pointer">
                      <td className="px-6 py-4">
                        <p className="font-bold text-on-surface">{client.businessName || client.name}</p>
                        <p className="text-[9px] text-secondary">Joined: {client.createdAt ? new Date(client.createdAt).toLocaleDateString() : 'Recent'}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-0.5 bg-surface-container text-on-surface rounded text-[9px] font-bold">{client.subscriptionTier || 'Standard'}</span>
                      </td>
                      <td className="px-6 py-4 font-bold text-right">GHS {(client.totalEarnings || client.earnings || 0).toFixed(0)}</td>
                      <td className="px-6 py-4 text-right">
                        <button className="text-primary font-bold uppercase tracking-widest hover:underline">Manage</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Reseller Management */}
          <div className="bg-surface-container-lowest border border-outline-variant/20 overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-outline-variant/20 flex justify-between items-center bg-surface-container-low/30">
              <h3 className="text-[10px] uppercase tracking-[0.2em] font-bold text-on-surface">Reseller Management</h3>
              <button className="text-[10px] font-bold text-primary uppercase tracking-widest hover:underline">View All</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-container-low/50">
                  <tr>
                    <th className="px-6 py-3 text-[9px] uppercase tracking-widest font-bold text-secondary">Reseller</th>
                    <th className="px-6 py-3 text-[9px] uppercase tracking-widest font-bold text-secondary">Under Client</th>
                    <th className="px-6 py-3 text-[9px] uppercase tracking-widest font-bold text-secondary text-right">Earnings</th>
                    <th className="px-6 py-3 text-[9px] uppercase tracking-widest font-bold text-secondary text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/10 text-[11px]">
                  {resellers.map((reseller: any) => (
                    <tr key={reseller._id || reseller.id} className="hover:bg-surface-container-low/20 transition-colors">
                      <td className="px-6 py-4">
                        <p className="font-bold text-on-surface">{reseller.userId?.fullName || reseller.name}</p>
                        <p className="text-[9px] text-secondary">Active Since: {reseller.createdAt ? new Date(reseller.createdAt).toLocaleDateString() : 'Recent'}</p>
                      </td>
                      <td className="px-6 py-4 text-secondary">
                        {clients.find((c: any) => (reseller.clientIds || []).includes(c._id))?.businessName || 'Direct'}
                      </td>
                      <td className="px-6 py-4 font-bold text-right">GHS {(reseller.totalEarnings || reseller.earnings || 0).toFixed(0)}</td>
                      <td className="px-6 py-4 text-right">
                        <button className="text-error font-bold uppercase tracking-widest hover:underline">Suspend</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* OPERATIONS SIDEBAR */}
        <div className="col-span-12 lg:col-span-4 space-y-6 md:space-y-8">
          <div className="bg-surface-container-lowest border border-outline-variant/20 shadow-sm p-6">
            <h3 className="text-[12px] uppercase tracking-[0.2em] font-bold text-on-surface mb-6">Operations Hub</h3>
            <div className="space-y-4">
              {[
                { label: 'Dispute Centre', icon: 'gavel', count: 2, color: 'text-error' },
                { label: 'Transaction Log', icon: 'receipt_long', count: null, color: 'text-primary' },
                { label: 'Platform Settings', icon: 'settings', count: null, color: 'text-secondary' },
              ].map((op, i) => (
                <button key={i} className="w-full flex items-center justify-between p-4 bg-surface-container-low hover:bg-surface-container-high transition-all rounded-lg group text-left">
                  <div className="flex items-center gap-4">
                    <span className={`material-symbols-outlined ${op.color}`}>{op.icon}</span>
                    <span className="text-[11px] font-bold uppercase tracking-widest text-on-surface">{op.label}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    {op.count && <span className="bg-error text-white text-[9px] font-bold px-2 py-0.5 rounded-full">{op.count}</span>}
                    <span className="material-symbols-outlined text-sm text-outline group-hover:text-primary transition-colors">chevron_right</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-on-surface text-white p-8 border border-outline-variant/20 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-3xl -mr-16 -mt-16" />
            <h3 className="text-lg font-black tight-tracking mb-4 relative">Platform Revenue</h3>
            <div className="space-y-4 relative">
              <div className="flex justify-between items-baseline">
                <span className="text-[10px] uppercase font-bold text-white/50 tracking-widest">Fees Collected</span>
                <span className="text-xl font-black">GHS {metrics.platformRevenue.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-baseline border-t border-white/10 pt-4">
                <span className="text-[10px] uppercase font-bold text-white/50 tracking-widest">Yearly Fees</span>
                <span className="text-xl font-black">GHS 5,000</span>
              </div>
              <button className="w-full mt-6 py-3 bg-primary text-white text-[10px] font-bold uppercase tracking-widest hover:bg-primary/90 transition-colors">
                Payout Revenue
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* CHARTS & ANALYTICS */}
      <div className="grid grid-cols-12 gap-8">
        <div className="col-span-12 lg:col-span-7">
          <div className="bg-surface-container-lowest border border-outline-variant/20 p-6 shadow-sm">
            <h3 className="text-[11px] uppercase tracking-[0.2em] font-bold text-secondary mb-8">Platform Growth</h3>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics.growthData}>
                  <Bar dataKey="value" fill="#476456" radius={[2, 2, 0, 0]} />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 9, fontWeight: 700, fill: '#55615a' }}
                  />
                  <Tooltip cursor={{ fill: 'transparent' }} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="col-span-12 lg:col-span-5">
          <div className="bg-surface-container-lowest border border-outline-variant/20 shadow-sm h-full">
            <div className="px-6 py-4 border-b border-outline-variant/20 flex justify-between items-center">
              <h3 className="text-[12px] uppercase tracking-[0.2em] font-bold text-on-surface">System Audit Logs</h3>
              <span className="text-[9px] font-bold text-primary uppercase tracking-widest bg-primary/5 px-2 py-0.5">Live Feed</span>
            </div>
            <div className="p-2">
              <div className="space-y-1">
                {/* Audit logs would be fetched from API. Displaying placeholder. */}
                <div className="flex items-center gap-4 px-4 py-3 bg-surface-container-low transition-colors">
                  <div className="text-[9px] font-mono text-secondary w-20 uppercase tracking-tighter">NOW</div>
                  <div className="flex-1">
                    <p className="text-[11px] font-bold text-on-surface">SYSTEM_START</p>
                    <p className="text-[10px] text-secondary">User: admin</p>
                  </div>
                  <span className="text-[9px] font-bold uppercase tracking-widest text-primary">SUCCESS</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OwnerDashboard;

