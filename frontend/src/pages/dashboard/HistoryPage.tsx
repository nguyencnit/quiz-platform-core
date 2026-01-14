import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

interface ExamHistoryItem {
  id: number;
  mode: string;
  score: number;
  totalQuestions: number;
  startTime: string;
  endTime: string;
  quiz?: {
      title: string;
  };
}

export default function HistoryPage() {
  const [history, setHistory] = useState<ExamHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await api.get('/exam-sessions/history');
      setHistory(response.data);
    } catch (error) {
      console.error('Failed to fetch history', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteSession = async (id: number, e: React.MouseEvent) => {
      e.preventDefault(); // Prevent navigation to result page
      if (window.confirm('Are you sure you want to delete this exam record? This action cannot be undone.')) {
          try {
              await api.delete(`/exam-sessions/${id}`);
              setHistory(history.filter(item => item.id !== id));
          } catch (error) {
              console.error('Failed to delete session', error);
              alert('Failed to delete session');
          }
      }
  };

  if (loading) return <div className="p-8 text-center">Loading history...</div>;

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 justify-between items-center">
            <h1 className="text-xl font-bold text-indigo-600">Exam History</h1>
            <Link to="/" className="text-sm font-medium text-gray-500 hover:text-gray-900">
              Back to Dashboard
            </Link>
          </div>
        </div>
      </nav>

      <main className="py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {history.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg shadow">
              <p className="text-gray-500">No exam history found.</p>
              <div className="mt-6">
                <Link
                  to="/"
                  className="inline-flex items-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
                >
                  Take a Quiz
                </Link>
              </div>
            </div>
          ) : (
            <div className="overflow-hidden bg-white shadow sm:rounded-md">
              <ul role="list" className="divide-y divide-gray-200">
                {history.map((item) => {
                   const percentage = Math.round((item.score / item.totalQuestions) * 100);
                   const isPassed = percentage >= 72;
                   const date = new Date(item.endTime).toLocaleDateString();
                   const time = new Date(item.endTime).toLocaleTimeString();

                   return (
                    <li key={item.id} className="relative hover:bg-gray-50">
                      <Link to={`/result/${item.id}`} className="block">
                        <div className="px-4 py-4 sm:px-6">
                          <div className="flex items-center justify-between">
                            <p className="truncate text-sm font-medium text-indigo-600">
                              {item.quiz?.title || `${item.mode} Session`}
                            </p>
                            <div className="ml-2 flex flex-shrink-0 items-center gap-4">
                              <p className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 ${isPassed ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                {isPassed ? 'Passed' : 'Failed'}
                              </p>
                              
                              {/* Delete Button */}
                              <button
                                onClick={(e) => deleteSession(item.id, e)}
                                className="text-gray-400 hover:text-red-600 transition-colors p-1 rounded-full hover:bg-red-50"
                                title="Delete Record"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                                </svg>
                              </button>
                            </div>
                          </div>
                          <div className="mt-2 sm:flex sm:justify-between">
                            <div className="sm:flex">
                              <p className="flex items-center text-sm text-gray-500">
                                Score: {item.score}/{item.totalQuestions} ({percentage}%)
                              </p>
                            </div>
                            <div className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0">
                              <p>
                                Completed on {date} at {time}
                              </p>
                            </div>
                          </div>
                        </div>
                      </Link>
                    </li>
                   );
                })}
              </ul>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}