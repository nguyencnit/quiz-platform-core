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
    fetchQuizzes();
  }, []);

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

  const deleteQuiz = async (quizId: number) => {
      if (window.confirm('Are you sure you want to delete this quiz?')) {
          try {
              await api.delete(`/quizzes/${quizId}`);
              setQuizzes(quizzes.filter(q => q.id !== quizId));
          } catch (error) {
              console.error('Failed to delete quiz', error);
              alert('Failed to delete quiz');
          }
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
                <div key={quiz.id} className="overflow-hidden rounded-lg bg-white shadow relative group">
                  {/* Delete Button (Visible on Hover) */}
                  <button
                    onClick={() => deleteQuiz(quiz.id)}
                    className="absolute top-2 right-2 p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Delete Quiz"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                    </svg>
                  </button>

                  <div className="px-4 py-5 sm:p-6">
                    <h3 className="text-base font-semibold leading-6 text-gray-900 pr-6">{quiz.title}</h3>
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