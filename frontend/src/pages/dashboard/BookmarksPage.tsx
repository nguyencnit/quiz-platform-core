import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import type { Question } from '../../types/quiz.types';

interface BookmarkItem {
  id: number;
  question: Question;
  createdAt: string;
}

export default function BookmarksPage() {
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookmarks();
  }, []);

  const fetchBookmarks = async () => {
    try {
      const response = await api.get('/bookmarks');
      setBookmarks(response.data);
    } catch (error) {
      console.error('Failed to fetch bookmarks', error);
    } finally {
      setLoading(false);
    }
  };

  const removeBookmark = async (questionId: number) => {
    try {
      await api.delete(`/bookmarks/${questionId}`);
      setBookmarks(bookmarks.filter(b => b.question.id !== questionId));
    } catch (error) {
      console.error('Failed to remove bookmark', error);
    }
  };

  if (loading) return <div className="p-8 text-center">Loading bookmarks...</div>;

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 justify-between items-center">
            <h1 className="text-xl font-bold text-indigo-600">My Bookmarks</h1>
            <Link to="/" className="text-sm font-medium text-gray-500 hover:text-gray-900">
              Back to Dashboard
            </Link>
          </div>
        </div>
      </nav>

      <main className="py-10">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          {bookmarks.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg shadow">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">No bookmarks</h3>
              <p className="mt-1 text-sm text-gray-500">Start practicing and bookmark questions to review them later.</p>
              <div className="mt-6">
                <Link
                  to="/"
                  className="inline-flex items-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                >
                  Go to Dashboard
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {bookmarks.map((item) => (
                <div key={item.id} className="bg-white shadow overflow-hidden rounded-lg">
                  <div className="px-4 py-5 sm:px-6 flex justify-between items-start">
                    <div>
                      <h3 className="text-lg leading-6 font-medium text-gray-900">
                        Topic: {item.question.topic}
                      </h3>
                      <p className="mt-1 max-w-2xl text-sm text-gray-500">
                        Saved on {new Date(item.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <button
                      onClick={() => removeBookmark(item.question.id)}
                      className="text-red-600 hover:text-red-800 text-sm font-medium"
                    >
                      Remove
                    </button>
                  </div>
                  <div className="border-t border-gray-200 px-4 py-5 sm:p-6">
                    <p className="text-gray-900 whitespace-pre-wrap mb-4">{item.question.content}</p>
                    
                    <div className="space-y-2">
                        {item.question.options.map(opt => (
                            <div key={opt.id} className={`p-3 rounded border ${opt.isCorrect ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'}`}>
                                <span className={`text-sm ${opt.isCorrect ? 'font-medium text-green-800' : 'text-gray-700'}`}>
                                    {opt.content} {opt.isCorrect && '(Correct Answer)'}
                                </span>
                            </div>
                        ))}
                    </div>

                    {item.question.explanation && (
                        <div className="mt-4 bg-blue-50 p-3 rounded text-sm text-blue-800">
                            <strong>Explanation:</strong> {item.question.explanation}
                        </div>
                    )}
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