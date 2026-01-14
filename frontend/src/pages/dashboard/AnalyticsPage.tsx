import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useQuizStore } from '../../store/useQuizStore';

interface TopicStat {
  topicId: number;
  topicName: string;
  totalQuestions: number;
  attemptedQuestions: number;
  unattemptedCount: number;
  progress: number;
  accuracy: number;
  unattemptedQuestionIds: number[];
}

export default function AnalyticsPage() {
  const [stats, setStats] = useState<TopicStat[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { setExamSession } = useQuizStore();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/analytics/topics');
        setStats(response.data);
      } catch (error) {
        console.error('Failed to fetch topic stats', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const startUnattemptedQuiz = async (topicStat: TopicStat) => {
      if (topicStat.unattemptedCount === 0) {
          alert('You have attempted all questions in this topic!');
          return;
      }

      try {
          const response = await api.post('/exam-sessions/start', {
            mode: 'Practice',
            questionIds: topicStat.unattemptedQuestionIds
          });
          
          const { sessionId, questions, mode, durationMinutes } = response.data;
          setExamSession(sessionId, mode, questions);
          useQuizStore.setState({ durationMinutes });
          navigate('/exam');
          
      } catch (error) {
          console.error('Failed to start quiz', error);
          alert('Failed to start practice session. Please try again.');
      }
  };

  if (loading) return <div className="p-8 text-center">Loading analytics...</div>;

  // Calculate overall stats
  const totalQuestions = stats.reduce((acc, curr) => acc + curr.totalQuestions, 0);
  const totalAttempted = stats.reduce((acc, curr) => acc + curr.attemptedQuestions, 0);
  const overallProgress = totalQuestions > 0 ? Math.round((totalAttempted / totalQuestions) * 100) : 0;
  
  // Weighted accuracy
  const totalCorrectWeighted = stats.reduce((acc, curr) => acc + (curr.accuracy * curr.attemptedQuestions), 0);
  const overallAccuracy = totalAttempted > 0 ? Math.round(totalCorrectWeighted / totalAttempted) : 0;

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 justify-between items-center">
            <h1 className="text-xl font-bold text-indigo-600">Overall Learning Analytics</h1>
            <Link to="/" className="text-sm font-medium text-gray-500 hover:text-gray-900">
              Back to Dashboard
            </Link>
          </div>
        </div>
      </nav>

      <main className="py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          {/* Overall Summary Cards */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 mb-8">
            <div className="bg-white overflow-hidden shadow rounded-lg px-4 py-5 sm:p-6">
              <dt className="text-sm font-medium text-gray-500 truncate">Total Progress</dt>
              <dd className="mt-1 text-3xl font-semibold text-indigo-600">{overallProgress}%</dd>
              <div className="mt-2 w-full bg-gray-200 rounded-full h-1.5">
                  <div className="bg-indigo-600 h-1.5 rounded-full" style={{ width: `${overallProgress}%` }}></div>
              </div>
            </div>
            <div className="bg-white overflow-hidden shadow rounded-lg px-4 py-5 sm:p-6">
              <dt className="text-sm font-medium text-gray-500 truncate">Overall Accuracy</dt>
              <dd className="mt-1 text-3xl font-semibold text-green-600">{overallAccuracy}%</dd>
              <div className="mt-2 w-full bg-gray-200 rounded-full h-1.5">
                  <div className="bg-green-500 h-1.5 rounded-full" style={{ width: `${overallAccuracy}%` }}></div>
              </div>
            </div>
            <div className="bg-white overflow-hidden shadow rounded-lg px-4 py-5 sm:p-6">
              <dt className="text-sm font-medium text-gray-500 truncate">Questions Mastered</dt>
              <dd className="mt-1 text-3xl font-semibold text-gray-900">{totalAttempted}/{totalQuestions}</dd>
            </div>
          </div>

          <h2 className="text-lg font-medium leading-6 text-gray-900 mb-4">Topic Breakdown</h2>
          
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {stats.map((stat) => (
              <div key={stat.topicId} className="bg-white overflow-hidden shadow rounded-lg flex flex-col">
                <div className="px-4 py-5 sm:p-6 flex-1">
                  <h3 className="text-lg font-medium leading-6 text-gray-900">{stat.topicName}</h3>
                  
                  <div className="mt-4 space-y-4">
                    <div>
                        <div className="flex justify-between text-sm font-medium mb-1">
                            <span className="text-gray-500">Progress</span>
                            <span className="text-indigo-600">{stat.attemptedQuestions}/{stat.totalQuestions} ({stat.progress}%)</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                            <div className="bg-indigo-600 h-2 rounded-full" style={{ width: `${stat.progress}%` }}></div>
                        </div>
                    </div>

                    <div>
                        <div className="flex justify-between text-sm font-medium mb-1">
                            <span className="text-gray-500">Accuracy</span>
                            <span className={`${stat.accuracy >= 70 ? 'text-green-600' : 'text-yellow-600'}`}>{stat.accuracy}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                            <div className={`h-2 rounded-full ${stat.accuracy >= 70 ? 'bg-green-500' : 'bg-yellow-500'}`} style={{ width: `${stat.accuracy}%` }}></div>
                        </div>
                    </div>
                  </div>
                </div>
                
                <div className="bg-gray-50 px-4 py-4 sm:px-6">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-sm text-gray-500">Unattempted:</span>
                        <span className="text-sm font-bold text-gray-900">{stat.unattemptedCount} questions</span>
                    </div>
                    <button
                    onClick={() => startUnattemptedQuiz(stat)}
                    disabled={stat.unattemptedCount === 0}
                    className="w-full inline-flex justify-center items-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                    Practice Unattempted
                    </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}