import { Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend
);

const CoachMainDashboard = () => {
    const chartData = {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'],
        datasets: [
            {
                label: 'Sessions',
                data: [12, 18, 22, 19, 25, 28, 24, 28, 26, 30],
                borderColor: '#c53445',
                backgroundColor: 'rgba(197, 52, 69, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#c53445',
                pointBorderColor: '#ffffff',
                pointBorderWidth: 2,
                pointRadius: 6,
                pointHoverRadius: 8,
            },
        ],
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: true,
                position: 'bottom',
                labels: {
                    usePointStyle: true,
                    padding: 20,
                    font: {
                        size: 12,
                    },
                },
            },
            title: {
                display: false,
            },
        },
        scales: {
            y: {
                beginAtZero: true,
                max: 32,
                ticks: {
                    stepSize: 8,
                    font: {
                        size: 12,
                    },
                },
                grid: {
                    color: 'rgba(0, 0, 0, 0.1)',
                },
            },
            x: {
                ticks: {
                    font: {
                        size: 12,
                    },
                },
                grid: {
                    display: false,
                },
            },
        },
        elements: {
            point: {
                hoverBackgroundColor: '#c53445',
            },
        },
    };

    return (
        <div className="space-y-8">
            {/* Greeting */}
            <div>
                <h1 className="text-3xl font-bold text-gray-900">
                    Good morning, Coach Sarah!
                </h1>
            </div>

            {/* Key Metrics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Total Active Clients */}
                <div className="bg-white rounded-lg shadow-sm border p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600">Total Active Clients</p>
                            <p className="text-3xl font-bold text-gray-900 mt-2">35</p>
                            <p className="text-sm text-green-600 mt-1">+5 since last month</p>
                        </div>
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                            <i className="fas fa-users text-blue-600 text-xl"></i>
                        </div>
                    </div>
                </div>

                {/* Upcoming Sessions */}
                <div className="bg-white rounded-lg shadow-sm border p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600">Upcoming Sessions</p>
                            <p className="text-3xl font-bold text-gray-900 mt-2">8</p>
                            <p className="text-sm text-gray-600 mt-1">in the next 48 hours</p>
                        </div>
                        <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                            <i className="fas fa-calendar text-orange-600 text-xl"></i>
                        </div>
                    </div>
                </div>

                {/* Average Client Rating */}
                <div className="bg-white rounded-lg shadow-sm border p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600">Avg. Client Rating</p>
                            <p className="text-3xl font-bold text-gray-900 mt-2">4.9 /5</p>
                            <p className="text-sm text-gray-600 mt-1">based on 15 reviews</p>
                        </div>
                        <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                            <i className="fas fa-star text-green-600 text-xl"></i>
                        </div>
                    </div>
                </div>
            </div>

            {/* Client Engagement Overview Chart */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
                <div className="mb-6">
                    <h2 className="text-xl font-bold text-gray-900">Client Engagement Overview</h2>
                    <p className="text-gray-600 mt-1">Monthly session counts for the last 10 months.</p>
                </div>
                <div className="h-80">
                    <Line data={chartData} options={chartOptions} />
                </div>
            </div>
        </div>
    );
};

export default CoachMainDashboard;
