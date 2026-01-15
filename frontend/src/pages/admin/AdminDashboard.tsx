import { useEffect, useState } from 'react';
import api from '../../services/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import Skeleton from '../../components/common/Skeleton';

interface AdminStats {
  totalUsers: number;
  totalQuizzes: number;
  totalQuestions: number;
  totalSessions: number;
}

interface ChartData {
  sessionsByDay: { date: string; count: number }[];
  passFail: { passed: number; failed: number };
}

interface Activity {
  id: number;
  score: number;
  totalQuestions: number;
  endTime: string;
  user: { email: string };
  quiz?: { title: string };
  mode: string;
}

const COLORS = ['#10B981', '#EF4444'];

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    totalQuizzes: 0,
    totalQuestions: 0,
    totalSessions: 0,
  });
  const [chartData, setChartData] = useState<ChartData | null>(null);
  const [activity, setActivity] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, chartRes, activityRes] = await Promise.all([
            api.get('/analytics/admin/stats'),
            api.get('/analytics/admin/chart-data'),
            api.get('/analytics/admin/recent-activity')
        ]);
        
        setStats(statsRes.data);
        setChartData(chartRes.data);
        setActivity(activityRes.data);
      } catch (error) {
        console.error('Failed to fetch admin dashboard data', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const pieData = chartData ? [
      { name: 'Passed', value: chartData.passFail.passed },
      { name: 'Failed', value: chartData.passFail.failed }
  ] : [];

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold text-gray-900">Admin Dashboard</h1>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
            loading ? (
                <div key={i} className="bg-white overflow-hidden shadow rounded-lg px-4 py-5 sm:p-6">
                    <Skeleton className="h-4 w-1/2 mb-2" />
                    <Skeleton className="h-8 w-1/4" />
                </div>
            ) : (
                <div key={i} className="bg-white overflow-hidden shadow rounded-lg px-4 py-5 sm:p-6">
                  <dt className="text-sm font-medium text-gray-500 truncate">
                      {i === 0 ? 'Total Users' : i === 1 ? 'Total Quizzes' : i === 2 ? 'Total Questions' : 'Total Exam Sessions'}
                  </dt>
                  <dd className={`mt-1 text-3xl font-semibold ${i === 3 ? 'text-indigo-600' : 'text-gray-900'}`}>
                      {i === 0 ? stats.totalUsers : i === 1 ? stats.totalQuizzes : i === 2 ? stats.totalQuestions : stats.totalSessions}
                  </dd>
                </div>
            )
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Bar Chart */}
          <div className="bg-white shadow rounded-lg p-6">
              <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">Exam Sessions (Last 7 Days)</h3>
              <div className="h-64">
                  {loading ? <Skeleton variant="rectangular" /> : (
                      <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={chartData?.sessionsByDay}>
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="date" fontSize={12} tickFormatter={(val: string) => val.split('/')[0] + '/' + val.split('/')[1]} />
                              <YAxis allowDecimals={false} />
                              <Tooltip />
                              <Bar dataKey="count" fill="#4F46E5" name="Sessions" />
                          </BarChart>
                      </ResponsiveContainer>
                  )}
              </div>
          </div>

          {/* Pie Chart */}
          <div className="bg-white shadow rounded-lg p-6">
              <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">Pass / Fail Ratio</h3>
              <div className="h-64">
                  {loading ? <Skeleton variant="rectangular" /> : (
                      <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                              <Pie
                                  data={pieData}
                                  cx="50%"
                                  cy="50%"
                                  innerRadius={60}
                                  outerRadius={80}
                                  fill="#8884d8"
                                  paddingAngle={5}
                                  dataKey="value"
                              >
                                  {pieData.map((_entry, index) => (
                                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                  ))}
                              </Pie>
                              <Tooltip />
                              <Legend />
                          </PieChart>
                      </ResponsiveContainer>
                  )}
              </div>
          </div>
      </div>

      {/* Recent Activity Table */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
          <div className="px-4 py-5 sm:px-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900">Recent Activity</h3>
          </div>
          <div className="border-t border-gray-200 overflow-x-auto">
              {loading ? (
                  <div className="p-4 space-y-4">
                      {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
                  </div>
              ) : (
                  <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                          <tr>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Exam</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Score</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                          </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                          {activity.map((item) => (
                              <tr key={item.id}>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{item.user.email}</td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.quiz?.title || item.mode}</td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                          (item.score / item.totalQuestions) >= 0.72 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                      }`}>
                                          {item.score}/{item.totalQuestions}
                                      </span>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                      {new Date(item.endTime).toLocaleString()}
                                  </td>
                              </tr>
                          ))}
                      </tbody>
                  </table>
              )}
          </div>
      </div>
    </div>
  );
}