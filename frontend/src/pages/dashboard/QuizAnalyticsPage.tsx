import { useEffect, useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';

interface QuestionStat {
  questionId: number;
  content: string;
  attempts: number;
  correct: number;
  incorrect: number;
  accuracy: number;
  status: string;
}

interface QuizStats {
  quizTitle: string;
  totalSessions: number;
  avgScore: number;
  highestScore: number;
  totalQuestions: number;
  questionStats: QuestionStat[];
}

type SortField = 'questionId' | 'attempts' | 'accuracy' | 'incorrect';
type SortOrder = 'asc' | 'desc';

export default function QuizAnalyticsPage() {
  const { id } = useParams<{ id: string }>();
  const [stats, setStats] = useState<QuizStats | null>(null);
  const [loading, setLoading] = useState(true);

  // Filter & Sort State
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [sortField, setSortField] = useState<SortField>('questionId');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get(`/analytics/quiz/${id}`);
        setStats(response.data);
      } catch (error) {
        console.error('Failed to fetch quiz stats', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [id]);

  // Derived state for filtered and sorted questions
  const processedQuestions = useMemo(() => {
      if (!stats) return [];

      let result = [...stats.questionStats];

      // 1. Filter by Search Term
      if (searchTerm) {
          const lowerTerm = searchTerm.toLowerCase();
          result = result.filter(q => 
              q.content.toLowerCase().includes(lowerTerm) || 
              q.questionId.toString().includes(lowerTerm)
          );
      }

      // 2. Filter by Status
      if (statusFilter !== 'All') {
          result = result.filter(q => q.status === statusFilter);
      }

      // 3. Sort
      result.sort((a, b) => {
          let valA = a[sortField];
          let valB = b[sortField];

          if (sortOrder === 'asc') {
              return valA > valB ? 1 : -1;
          } else {
              return valA < valB ? 1 : -1;
          }
      });

      return result;
  }, [stats, searchTerm, statusFilter, sortField, sortOrder]);

  const handleSort = (field: SortField) => {
      if (sortField === field) {
          setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
      } else {
          setSortField(field);
          setSortOrder('desc'); // Default to desc for metrics like accuracy/attempts usually
      }
  };

  if (loading) return <div className="p-8 text-center">Loading analytics...</div>;
  if (!stats) return <div className="p-8 text-center">Stats not found</div>;

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 justify-between items-center">
            <h1 className="text-xl font-bold text-indigo-600">Analytics: {stats.quizTitle}</h1>
            <Link to="/" className="text-sm font-medium text-gray-500 hover:text-gray-900">
              Back to Dashboard
            </Link>
          </div>
        </div>
      </nav>

      <main className="py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Overview Cards */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-4 mb-8">
            <div className="bg-white overflow-hidden shadow rounded-lg px-4 py-5 sm:p-6">
              <dt className="text-sm font-medium text-gray-500 truncate">Total Sessions</dt>
              <dd className="mt-1 text-3xl font-semibold text-gray-900">{stats.totalSessions}</dd>
            </div>
            <div className="bg-white overflow-hidden shadow rounded-lg px-4 py-5 sm:p-6">
              <dt className="text-sm font-medium text-gray-500 truncate">Average Score</dt>
              <dd className="mt-1 text-3xl font-semibold text-indigo-600">{stats.avgScore}</dd>
            </div>
            <div className="bg-white overflow-hidden shadow rounded-lg px-4 py-5 sm:p-6">
              <dt className="text-sm font-medium text-gray-500 truncate">Highest Score</dt>
              <dd className="mt-1 text-3xl font-semibold text-green-600">{stats.highestScore}</dd>
            </div>
            <div className="bg-white overflow-hidden shadow rounded-lg px-4 py-5 sm:p-6">
              <dt className="text-sm font-medium text-gray-500 truncate">Total Questions</dt>
              <dd className="mt-1 text-3xl font-semibold text-gray-900">{stats.totalQuestions}</dd>
            </div>
          </div>

          {/* Filters & Controls */}
          <div className="bg-white shadow rounded-lg p-4 mb-6 flex flex-col sm:flex-row gap-4 justify-between items-center">
              <div className="relative w-full sm:w-96">
                  <input
                    type="text"
                    placeholder="Search questions..."
                    className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 px-3"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
              </div>
              
              <div className="flex gap-2 w-full sm:w-auto">
                  <select
                    className="block w-full rounded-md border-0 py-1.5 pl-3 pr-10 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-indigo-600 sm:text-sm sm:leading-6"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                      <option value="All">All Status</option>
                      <option value="Unattempted">Unattempted</option>
                      <option value="Learning">Learning</option>
                      <option value="Mastered">Mastered</option>
                  </select>
              </div>
          </div>

          {/* Detailed Question Stats */}
          <div className="bg-white shadow overflow-hidden sm:rounded-lg">
            <div className="px-4 py-5 sm:px-6 flex justify-between items-center">
              <div>
                  <h3 className="text-lg leading-6 font-medium text-gray-900">Question Performance</h3>
                  <p className="mt-1 max-w-2xl text-sm text-gray-500">Showing {processedQuestions.length} questions</p>
              </div>
            </div>
            
            {/* Table Header for Sorting */}
            <div className="bg-gray-50 px-4 py-3 border-b border-gray-200 flex text-xs font-medium text-gray-500 uppercase tracking-wider">
                <div className="flex-1 cursor-pointer hover:text-gray-700" onClick={() => handleSort('questionId')}>
                    Question {sortField === 'questionId' && (sortOrder === 'asc' ? '↑' : '↓')}
                </div>
                <div className="w-24 text-right cursor-pointer hover:text-gray-700" onClick={() => handleSort('attempts')}>
                    Attempts {sortField === 'attempts' && (sortOrder === 'asc' ? '↑' : '↓')}
                </div>
                <div className="w-24 text-right cursor-pointer hover:text-gray-700" onClick={() => handleSort('accuracy')}>
                    Accuracy {sortField === 'accuracy' && (sortOrder === 'asc' ? '↑' : '↓')}
                </div>
                <div className="w-24 text-right cursor-pointer hover:text-gray-700" onClick={() => handleSort('incorrect')}>
                    Incorrect {sortField === 'incorrect' && (sortOrder === 'asc' ? '↑' : '↓')}
                </div>
                <div className="w-24 text-right">Status</div>
            </div>

            <div className="border-t border-gray-200">
              <ul role="list" className="divide-y divide-gray-200">
                {processedQuestions.map((q) => (
                  <li key={q.questionId} className="px-4 py-4 sm:px-6 hover:bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0 mr-4">
                        <p className="text-sm font-medium text-indigo-600 truncate">Question #{q.questionId}</p>
                        <p className="text-sm text-gray-500 truncate">{q.content}</p>
                      </div>
                      
                      <div className="flex items-center gap-6 text-sm text-gray-500">
                         <div className="w-20 text-right">{q.attempts}</div>
                         <div className={`w-20 text-right font-medium ${q.accuracy >= 70 ? 'text-green-600' : q.accuracy > 0 ? 'text-yellow-600' : 'text-gray-400'}`}>
                             {q.accuracy}%
                         </div>
                         <div className="w-20 text-right text-red-500">{q.incorrect}</div>
                         <div className="w-20 text-right">
                             <span className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 ${
                                 q.status === 'Mastered' ? 'bg-green-100 text-green-800' : 
                                 q.status === 'Unattempted' ? 'bg-gray-100 text-gray-800' : 'bg-yellow-100 text-yellow-800'
                             }`}>
                                 {q.status}
                             </span>
                         </div>
                      </div>
                    </div>
                  </li>
                ))}
                {processedQuestions.length === 0 && (
                    <li className="px-4 py-8 text-center text-gray-500">
                        No questions match your filter.
                    </li>
                )}
              </ul>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}