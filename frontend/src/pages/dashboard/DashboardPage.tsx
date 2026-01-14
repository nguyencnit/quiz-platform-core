import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';
import { useQuizStore } from '../../store/useQuizStore';
import api from '../../services/api';

interface Quiz {
  id: number;
  title: string;
  description: string;
  durationMinutes: number;
  questionCount: number;
}

export default function DashboardPage() {
  const { user, logout } = useAuthStore();
  const { setExamSession } = useQuizStore();
  const navigate = useNavigate();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchQuizzes = async () => {
      try {
        const response = await api.get('/quizzes');
        setQuizzes(response.data);
      } catch (error) {
        console.error('Failed to fetch quizzes', error);
      } finally {
        setLoading(false);
      }
    };
    fetchQuizzes();
  }, []);

  const startQuiz = async (quizId: number) => {
    try {
      const response = await api.post('/exam-sessions/start', {
        quizId,
        mode: 'Exam',
      });
      
      const { sessionId, questions, mode, durationMinutes } = response.data;
      setExamSession(sessionId, mode, questions);
      useQuizStore.setState({ durationMinutes });
      navigate('/exam');
    } catch (error) {
      console.error('Failed to start quiz', error);
      alert('Failed to start quiz. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 justify-between">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-indigo-600">AWS SAA-C03 Prep</h1>
              <div className="ml-10 flex items-baseline space-x-4">
                <Link to="/bookmarks" className="text-gray-500 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                  Bookmarks
                </Link>
                <Link to="/history" className="text-gray-500 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                  History
                </Link>
                <Link to="/analytics" className="text-gray-500 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                  Analytics
                </Link>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-700">Welcome, {user?.fullName || user?.email}</span>
              <button
                onClick={logout}
                className="rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold mb-6">Available Quizzes</h2>
          {loading ? (
            <p>Loading quizzes...</p>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {quizzes.map((quiz) => (
                <div key={quiz.id} className="overflow-hidden rounded-lg bg-white shadow">
                  <div className="px-4 py-5 sm:p-6">
                    <h3 className="text-base font-semibold leading-6 text-gray-900">{quiz.title}</h3>
                    <div className="mt-2 max-w-xl text-sm text-gray-500">
                      <p>{quiz.description}</p>
                      <p className="mt-2 text-xs text-gray-400">
                        {quiz.questionCount} questions | {quiz.durationMinutes} minutes
                      </p>
                    </div>
                    <div className="mt-5 flex gap-3">
                      <button 
                        onClick={() => startQuiz(quiz.id)}
                        className="flex-1 inline-flex justify-center items-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                      >
                        Start Quiz
                      </button>
                      <Link
                        to={`/analytics/quiz/${quiz.id}`}
                        className="inline-flex justify-center items-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
                      >
                        Analytics
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}