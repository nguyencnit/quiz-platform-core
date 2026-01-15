import { useEffect, useState } from 'react';
import api from '../../services/api';
import TopicForm from '../../components/admin/TopicForm';
import Skeleton from '../../components/common/Skeleton';

interface Topic {
  id: number;
  name: string;
  description: string;
}

export default function TopicManagement() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editingTopic, setEditingTopic] = useState<Topic | undefined>(undefined);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedTopicId, setSelectedTopicId] = useState<number | null>(null);

  useEffect(() => {
      const timer = setTimeout(() => setDebouncedSearch(search), 500);
      return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    fetchTopics();
  }, [debouncedSearch]);

  const fetchTopics = async () => {
    setLoading(true);
    try {
      let url = '/topics';
      if (debouncedSearch) url += `?search=${debouncedSearch}`;
      const response = await api.get(url);
      setTopics(response.data);
    } catch (error) {
      console.error('Failed to fetch topics', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
      setSelectedTopicId(id);
      if (window.confirm('Are you sure you want to delete this topic?')) {
          try {
              await api.delete(`/topics/${id}`);
              setTopics(topics.filter(t => t.id !== id));
              setSelectedTopicId(null);
          } catch (error: any) {
              console.error('Failed to delete topic', error);
              alert(error.response?.data?.message || 'Failed to delete topic');
          }
      }
  };

  const handleEdit = (topic: Topic) => {
      setSelectedTopicId(topic.id);
      setEditingTopic(topic);
      setIsEditing(true);
  };

  const handleCreate = () => {
      setSelectedTopicId(null);
      setEditingTopic(undefined);
      setIsEditing(true);
  };

  const handleSuccess = () => {
      setIsEditing(false);
      fetchTopics();
  };

  return (
    <div>
      <div className="sm:flex sm:items-center mb-6">
        <div className="sm:flex-auto">
          <h1 className="text-2xl font-semibold text-gray-900">Topic Management</h1>
          <p className="mt-2 text-sm text-gray-700">Manage question topics and categories.</p>
        </div>
        <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
          {!isEditing && (
            <button
                onClick={handleCreate}
                className="inline-flex items-center justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:w-auto"
            >
                Create New Topic
            </button>
          )}
        </div>
      </div>

      {isEditing ? (
          <TopicForm 
            initialData={editingTopic} 
            onSuccess={handleSuccess} 
            onCancel={() => setIsEditing(false)} 
          />
      ) : (
        <div className="mt-8 flex flex-col">
            <div className="mb-4">
                <input
                    type="text"
                    placeholder="Search topics..."
                    className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 px-3"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
            <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
                <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                <table className="min-w-full divide-y divide-gray-300">
                    <thead className="bg-gray-50">
                    <tr>
                        <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">ID</th>
                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Name</th>
                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Description</th>
                        <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-6"><span class="sr-only">Actions</span></th>
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 bg-white">
                    {loading ? (
                        [...Array(5)].map((_, i) => (
                            <tr key={i}>
                                <td className="py-4 pl-4 pr-3 sm:pl-6"><Skeleton className="h-4 w-8" /></td>
                                <td className="px-3 py-4"><Skeleton className="h-4 w-32" /></td>
                                <td className="px-3 py-4"><Skeleton className="h-4 w-full" /></td>
                                <td className="px-3 py-4"><Skeleton className="h-4 w-20" /></td>
                            </tr>
                        ))
                    ) : topics.map((topic) => (
                        <tr 
                            key={topic.id}
                            onClick={() => setSelectedTopicId(topic.id)}
                            className={`cursor-pointer transition-colors ${selectedTopicId === topic.id ? 'bg-indigo-50' : 'hover:bg-gray-50'}`}
                        >
                        <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">{topic.id}</td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm font-medium text-indigo-600">{topic.name}</td>
                        <td className="px-3 py-4 text-sm text-gray-500">{topic.description}</td>
                        <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                            <button onClick={(e) => { e.stopPropagation(); handleEdit(topic); }} className="text-indigo-600 hover:text-indigo-900 mr-4">Edit</button>
                            <button onClick={(e) => { e.stopPropagation(); handleDelete(topic.id); }} className="text-red-600 hover:text-red-900">Delete</button>
                        </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
                </div>
            </div>
            </div>
        </div>
      )}
    </div>
  );
}