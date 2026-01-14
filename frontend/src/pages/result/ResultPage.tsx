import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import type { ExamResult } from '../../types/quiz.types';

export default function ResultPage() {
  const { id } = useParams<{ id: string }>();
  const [result, setResult] = useState<ExamResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResult = async () => {
      try {
        const response = await api.get(`/exam-sessions/${id}`);
        setResult(response.data);
      } catch (error) {
        console.error('Failed to fetch result', error);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchResult();
    }
  }, [id]);

  if (loading) return <div className="p-8 text-center">Loading result...</div>;
  if (!result) return <div className="p-8 text-center">Result not found</div>;

  const percentage = Math.round((result.score / result.totalQuestions) * 100);
  const isPassed = percentage >= 72; // AWS passing score is usually around 720/1000

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <div className="overflow-hidden rounded-lg bg-white shadow">
          <div className="px-4 py-5 sm:p-6 text-center">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              Exam Result
            </h2>
            
            <div className="mt-8 flex justify-center">
              <div className={`rounded-full p-8 border-4 ${isPassed ? 'border-green-500 text-green-600' : 'border-red-500 text-red-600'}`}>
                <span className="text-5xl font-bold">{percentage}%</span>
              </div>
            </div>

            <div className="mt-6">
              <h3 className={`text-2xl font-semibold ${isPassed ? 'text-green-600' : 'text-red-600'}`}>
                {isPassed ? 'PASSED' : 'FAILED'}
              </h3>
              <p className="mt-2 text-gray-600">
                You scored {result.score} out of {result.totalQuestions} questions.
              </p>
            </div>

            <div className="mt-10 flex justify-center gap-4">
              <Link
                to="/"
                className="rounded-md bg-indigo-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              >
                Back to Dashboard
              </Link>
              <Link
                to={`/review/${id}`}
                className="rounded-md bg-white px-3.5 py-2.5 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
              >
                Review Answers
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}