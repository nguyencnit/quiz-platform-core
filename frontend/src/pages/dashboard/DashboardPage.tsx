import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';
import { useQuizStore } from '../../store/useQuizStore';
import api from '../../services/api';

export default function DashboardPage() {
  const { user, logout } = useAuthStore();
  const { setExamSession } = useQuizStore();
  const navigate = useNavigate();

  const startExam = async (mode: 'Practice' | 'Exam' | 'Custom') => {
    try {
      const response = await api.post('/exam-sessions/start', {
        mode,
        // topic: 'S3', // Hardcode for now
        // questionCount: 10
      });
      
      const { sessionId, questions, mode: returnedMode } = response.data;
      setExamSession(sessionId, returnedMode, questions);
      navigate('/exam');
    } catch (error) {
      console.error('Failed to start exam', error);
      alert('Failed to start exam. Please try again.');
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
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {/* Practice Mode Card */}
            <div className="overflow-hidden rounded-lg bg-white shadow">
              <div className="px-4 py-5 sm:p-6">
                <h3 className="text-base font-semibold leading-6 text-gray-900">Practice Mode</h3>
                <div className="mt-2 max-w-xl text-sm text-gray-500">
                  <p>Practice questions by topic with immediate feedback and explanations.</p>
                </div>
                <div className="mt-5">
                  <button 
                    onClick={() => startExam('Practice')}
                    className="inline-flex items-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                  >
                    Start Practice
                  </button>
                </div>
              </div>
            </div>

            {/* Exam Mode Card */}
            <div className="overflow-hidden rounded-lg bg-white shadow">
              <div className="px-4 py-5 sm:p-6">
                <h3 className="text-base font-semibold leading-6 text-gray-900">Exam Mode</h3>
                <div className="mt-2 max-w-xl text-sm text-gray-500">
                  <p>Simulate the real exam environment with timed sessions and no immediate feedback.</p>
                </div>
                <div className="mt-5">
                  <button 
                    onClick={() => startExam('Exam')}
                    className="inline-flex items-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                  >
                    Start Exam
                  </button>
                </div>
              </div>
            </div>

            {/* Custom Quiz Card */}
            <div className="overflow-hidden rounded-lg bg-white shadow">
              <div className="px-4 py-5 sm:p-6">
                <h3 className="text-base font-semibold leading-6 text-gray-900">Custom Quiz</h3>
                <div className="mt-2 max-w-xl text-sm text-gray-500">
                  <p>Create a custom quiz based on specific topics and difficulty levels.</p>
                </div>
                <div className="mt-5">
                  <button 
                    onClick={() => startExam('Custom')}
                    className="inline-flex items-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                  >
                    Create Custom
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}