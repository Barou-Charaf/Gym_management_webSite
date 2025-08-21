import { Bar, Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';
import { useState, useEffect } from 'react';
import { adminApi } from '../../services/adminApi';
import { toast } from 'react-toastify';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend
);

const AdminMainDashboard = () => {
    const [summary, setSummary] = useState(null);
    const [monthlyData, setMonthlyData] = useState([]);
    const [coachMetrics, setCoachMetrics] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setLoading(true);
                const [summaryRes, monthlyRes, coachRes] = await Promise.all([
                    adminApi.getSummary(),
                    adminApi.getMonthlyOverview(),
                    adminApi.getCoachMetrics()
                ]);

                setSummary(summaryRes.data);
                setMonthlyData(monthlyRes.data);
                setCoachMetrics(coachRes.data);
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
                toast.error('Failed to load dashboard data');
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);
    const kpis = [
        {
            title: 'Total Clients',
            value: summary?.totalClients || '0',
            sub: 'Active registered clients',
            icon: 'fas fa-users'
        },
        {
            title: 'Total Coaches',
            value: summary?.totalCoaches || '0',
            sub: `${coachMetrics?.newCoachesThisMonth || 0} new this month`,
            icon: 'fas fa-user-tie'
        },
        {
            title: 'Active Memberships',
            value: summary?.activeMemberships || '0',
            sub: 'Current valid memberships',
            icon: 'fas fa-id-card'
        },
        {
            title: 'Revenue This Month',
            value: `$${(summary?.revenueThisMonth || 0).toLocaleString()}`,
            sub: 'Monthly revenue',
            icon: 'fas fa-dollar-sign'
        },
    ];

    const barData = {
        labels: monthlyData.map(item => {
            const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
            return monthNames[item.month - 1];
        }),
        datasets: [
            {
                label: 'New Sign-ups',
                data: monthlyData.map(item => item.newClients),
                backgroundColor: '#c53445',
                borderRadius: 6,
            },
        ],
    };
    const barOptions = { responsive: true, plugins: { legend: { display: false } }, scales: { x: { grid: { display: false } }, y: { beginAtZero: true } } };

    const lineData = {
        labels: monthlyData.map(item => {
            const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
            return monthNames[item.month - 1];
        }),
        datasets: [
            {
                label: 'Revenue',
                data: monthlyData.map(item => item.revenue),
                borderColor: '#c53445',
                backgroundColor: 'rgba(197,52,69,0.08)',
                tension: 0.4,
                fill: true,
                pointRadius: 4,
                pointBackgroundColor: '#c53445',
            },
        ],
    };
    const lineOptions = { responsive: true, plugins: { legend: { display: false } }, scales: { x: { grid: { display: false } }, y: { beginAtZero: false } } };

    const expirations = [
        { name: 'John Doe', date: '2024-07-15' },
        { name: 'Jane Smith', date: '2024-07-20' },
        { name: 'Mike Johnson', date: '2024-07-28' },
    ];

    const quickActions = [
        { icon: 'fas fa-user-plus', label: 'Add New Client' },
        { icon: 'fas fa-bullhorn', label: 'Create Announcement' },
        { icon: 'fas fa-dumbbell', label: 'Manage Equipment' },
        { icon: 'fas fa-plus-square', label: 'Add New Product' },
    ];

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#c53445]"></div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                {kpis.map((kpi) => (
                    <div key={kpi.title} className="bg-white rounded-lg shadow-sm border p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">{kpi.title}</p>
                                <p className="text-2xl font-bold text-gray-900 mt-2">{kpi.value}</p>
                                <p className="text-xs text-gray-500 mt-1">{kpi.sub}</p>
                            </div>
                            <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                                <i className={`${kpi.icon} text-gray-600`}></i>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Expiration Notifications */}
                <div className="bg-white rounded-lg shadow-sm border p-6 lg:col-span-2">
                    <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center space-x-2">
                        <i className="fas fa-bell text-[#c53445]"></i>
                        <span>Client Expiration Notifications</span>
                    </h2>
                    <div className="space-y-3">
                        {expirations.map((e, idx) => (
                            <div key={idx} className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded-lg p-3">
                                <div>
                                    <p className="font-medium text-gray-900">{e.name}</p>
                                    <p className="text-xs text-gray-600">Membership expires on <span className="px-2 py-1 bg-gray-200 rounded">{e.date}</span></p>
                                </div>
                                <button className="px-3 py-1 bg-[#c53445] text-white rounded hover:bg-[#b02e3d] text-sm">Renew Now</button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-white rounded-lg shadow-sm border p-6">
                    <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center space-x-2">
                        <i className="fas fa-bolt text-[#c53445]"></i>
                        <span>Quick Actions</span>
                    </h2>
                    <div className="space-y-3">
                        {quickActions.map((a) => (
                            <button key={a.label} className="w-full flex items-center justify-between border border-gray-200 rounded-lg px-4 py-2 hover:bg-gray-50">
                                <span className="flex items-center space-x-3 text-gray-700"><i className={`${a.icon}`}></i><span>{a.label}</span></span>
                                <i className="fas fa-chevron-right text-gray-400"></i>
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Charts */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div>
                        <h3 className="font-semibold text-gray-900 mb-3">New Client Sign-ups</h3>
                        <Bar data={barData} options={barOptions} height={200} />
                    </div>
                    <div>
                        <h3 className="font-semibold text-gray-900 mb-3">Revenue Trends</h3>
                        <Line data={lineData} options={lineOptions} height={200} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminMainDashboard;
