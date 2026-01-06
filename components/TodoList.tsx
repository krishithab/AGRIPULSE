import React, { useState } from 'react';
import { CheckSquare, Square, ChevronDown, ChevronUp, Droplet, Search, Sprout, DollarSign, AlertCircle, Calendar, Plus, X, Trash2 } from 'lucide-react';
import { Task } from '../types';
import { translations } from '../constants';

interface TodoListProps {
  todos: Task[];
  onToggleTodo: (id: string) => void;
  onAddTask: (task: Task) => void;
  onDeleteTodo: (id: string) => void;
  language?: string;
}

const TodoList: React.FC<TodoListProps> = ({ todos, onToggleTodo, onAddTask, onDeleteTodo, language = 'English' }) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const t = translations[language] || translations['English'];

  // Form State
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskType, setNewTaskType] = useState<Task['type']>('general');
  const [newTaskPriority, setNewTaskPriority] = useState<Task['priority']>('medium');

  const handleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    const newTask: Task = {
      id: Date.now().toString(),
      title: newTaskTitle,
      description: 'Manual entry',
      date: 'Today',
      completed: false,
      priority: newTaskPriority,
      type: newTaskType
    };

    onAddTask(newTask);
    setNewTaskTitle('');
    setShowAddModal(false);
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'water': return <Droplet size={16} className="text-blue-500" />;
      case 'scout': return <Search size={16} className="text-amber-500" />;
      case 'fertilize': return <Sprout size={16} className="text-green-500" />;
      case 'market': return <DollarSign size={16} className="text-purple-500" />;
      default: return <AlertCircle size={16} className="text-gray-400" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
      case 'medium': return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400';
      default: return 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400';
    }
  };

  const activeTodos = todos.filter(todo => !todo.completed);
  const completedTodos = todos.filter(todo => todo.completed);

  return (
    <div className="pb-28 md:pb-8 pt-8 px-5 animate-slide-up bg-gray-50 dark:bg-slate-950 md:bg-transparent min-h-full">
      <div className="mb-6 flex justify-between items-end">
        <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
               <CheckSquare className="text-green-600 fill-current/10" />
               {t.todoList}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {activeTodos.length} {t.pending} tasks.
            </p>
        </div>
        <button 
           onClick={() => setShowAddModal(true)}
           className="bg-green-600 hover:bg-green-700 text-white p-2.5 rounded-xl shadow-lg shadow-green-600/20 active:scale-95 transition-all"
        >
           <Plus size={22} />
        </button>
      </div>

      <div className="space-y-4 md:space-y-0 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-4">
        {activeTodos.length === 0 && completedTodos.length === 0 && (
           <div className="text-center py-12 text-gray-400 col-span-full">
             <div className="bg-gray-100 dark:bg-slate-800 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckSquare size={36} className="text-gray-300 dark:text-slate-600" />
             </div>
             <p className="font-medium text-gray-500 dark:text-gray-400">No tasks yet</p>
             <p className="text-xs mt-1">Add a crop or create a manual task</p>
           </div>
        )}

        {/* Active Tasks */}
        {activeTodos.map(todo => (
          <div 
            key={todo.id} 
            className={`bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden transition-all duration-300 ${
              expandedId === todo.id ? 'ring-2 ring-green-500/20 md:col-span-2' : ''
            }`}
          >
            {/* Collapsed Bar */}
            <div 
              onClick={() => handleExpand(todo.id)}
              className="p-4 flex items-center gap-3 cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-800/50"
            >
              <button 
                onClick={(e) => { e.stopPropagation(); onToggleTodo(todo.id); }}
                className="text-gray-400 hover:text-green-500 transition-colors"
              >
                <Square size={24} />
              </button>

              <div className="flex-1">
                <div className="flex items-center gap-2 mb-0.5">
                   <h3 className="font-bold text-gray-800 dark:text-white text-sm line-clamp-1">{todo.title}</h3>
                   <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase flex-shrink-0 ${getPriorityColor(todo.priority)}`}>
                     {todo.priority}
                   </span>
                </div>
                <div className="flex items-center gap-3 text-xs text-gray-400">
                   <span className="flex items-center gap-1">
                     {getIcon(todo.type)} 
                     <span className="capitalize">{todo.type}</span>
                   </span>
                   {todo.cropId && (
                     <span className="flex items-center gap-1 text-[10px] bg-green-50 dark:bg-green-900/20 px-1.5 py-0.5 rounded text-green-700 dark:text-green-400">
                       <Sprout size={10} /> Auto
                     </span>
                   )}
                </div>
              </div>

              <button className="text-gray-300">
                {expandedId === todo.id ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
              </button>
            </div>

            {/* Expanded Details */}
            {expandedId === todo.id && (
              <div className="px-4 pb-4 pt-0 animate-fade-in">
                <div className="border-t border-gray-100 dark:border-gray-800 pt-3 mt-1">
                  <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed bg-gray-50 dark:bg-slate-800 p-3 rounded-xl border border-gray-100 dark:border-gray-700/50">
                    {todo.description}
                  </p>
                  
                  <div className="flex justify-between items-center mt-3 pt-3 border-t border-gray-100 dark:border-gray-800">
                    <button
                      onClick={() => onDeleteTodo(todo.id)}
                      className="text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 px-3 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-2"
                    >
                      <Trash2 size={14} />
                      Ignore
                    </button>

                    <div className="flex items-center gap-3">
                        <span className="text-xs text-gray-400 flex items-center gap-1">
                          <Calendar size={12} /> {todo.date}
                        </span>
                        <button 
                          onClick={() => onToggleTodo(todo.id)}
                          className="bg-green-600 hover:bg-green-700 text-white text-xs font-bold px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
                        >
                          <CheckSquare size={14} />
                          Mark as Done
                        </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Completed Section */}
      {completedTodos.length > 0 && (
          <div className="pt-6">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 ml-2">{t.completed}</h3>
            <div className="opacity-60 space-y-2 md:space-y-0 md:grid md:grid-cols-3 md:gap-4">
              {completedTodos.map(todo => (
                <div key={todo.id} className="bg-gray-50 dark:bg-slate-800/50 rounded-xl p-3 flex items-center gap-3 border border-transparent group">
                  <button 
                    onClick={() => onToggleTodo(todo.id)}
                    className="text-green-500"
                  >
                    <CheckSquare size={20} />
                  </button>
                  <span className="text-sm font-medium text-gray-500 line-through flex-1">{todo.title}</span>
                  <button 
                      onClick={() => onDeleteTodo(todo.id)}
                      className="text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                      <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>
      )}

      {/* Add Task Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-black/40 backdrop-blur-sm animate-fade-in">
           <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-3xl p-6 shadow-2xl relative">
              <button 
                onClick={() => setShowAddModal(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              >
                <X size={20} />
              </button>
              
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">New Task</h2>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                 <div>
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1.5">Task Title</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. Repair Fence"
                      className="w-full p-3 bg-gray-50 dark:bg-slate-800 rounded-xl font-bold text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 outline-none"
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                    />
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1.5">Priority</label>
                        <select 
                          className="w-full p-3 bg-gray-50 dark:bg-slate-800 rounded-xl font-medium text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 outline-none appearance-none"
                          value={newTaskPriority}
                          onChange={(e) => setNewTaskPriority(e.target.value as any)}
                        >
                           <option value="high">High</option>
                           <option value="medium">Medium</option>
                           <option value="low">Low</option>
                        </select>
                    </div>
                    <div>
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1.5">Type</label>
                        <select 
                          className="w-full p-3 bg-gray-50 dark:bg-slate-800 rounded-xl font-medium text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 outline-none appearance-none"
                          value={newTaskType}
                          onChange={(e) => setNewTaskType(e.target.value as any)}
                        >
                           <option value="general">General</option>
                           <option value="water">Irrigation</option>
                           <option value="fertilize">Fertilizer</option>
                           <option value="scout">Scouting</option>
                           <option value="market">Market</option>
                        </select>
                    </div>
                 </div>

                 <button 
                   type="submit"
                   className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-green-600/20 active:scale-95 transition-all mt-2"
                 >
                    Add Task
                 </button>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};

export default TodoList;