import React, { useState } from 'react';
import { Task, TaskStatus, TaskPriority } from '../types';
import { 
  ListTodo, Kanban, Calendar, User, ArrowRight, ArrowLeft, 
  Plus, CheckCircle2, ChevronRight, Play, Check 
} from 'lucide-react';

interface TasksModuleProps {
  tasks: Task[];
  onAddTask: (task: Task) => void;
  onUpdateTask: (task: Task) => void;
}

export default function TasksModule({ tasks, onAddTask, onUpdateTask }: TasksModuleProps) {
  // Toggle layout sub-view: 'list' | 'kanban'
  const [taskViewType, setTaskViewType] = useState<'list' | 'kanban'>('kanban');

  // New task form state
  const [showAddTaskForm, setShowAddTaskForm] = useState(false);
  const [taskName, setTaskName] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [taskPriority, setTaskPriority] = useState<TaskPriority>('Medium');
  const [taskTargetUser, setTaskTargetUser] = useState('Support Rep Alpha');
  const [errors, setErrors] = useState<{ name?: string; description?: string }>({});

  // Status transitions
  const statusPipeline: TaskStatus[] = ['To Do', 'In Progress', 'Review', 'Completed'];

  // Handle cancellation/reset
  const handleCancel = () => {
    setShowAddTaskForm(false);
    setTaskName('');
    setTaskDescription('');
    setTaskPriority('Medium');
    setTaskTargetUser('Support Rep Alpha');
    setErrors({});
  };

  // Handle addition
  const handleAddNewTask = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newErrors: { name?: string; description?: string } = {};
    if (!taskName.trim()) {
      newErrors.name = 'Task Name is required';
    }
    if (!taskDescription.trim()) {
      newErrors.description = 'Task Description is required';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Determine task number sequence: TASK-1001, TASK-1002, etc.
    const taskIds = tasks.filter(t => t.id.startsWith('TASK-')).map(t => {
      const num = parseInt(t.id.replace('TASK-', ''), 10);
      return isNaN(num) ? 0 : num;
    });
    const nextNum = taskIds.length > 0 ? Math.max(...taskIds) + 1 : 1001;
    const newTaskId = `TASK-${nextNum}`;

    const newTask: Task = {
      id: newTaskId,
      name: taskName,
      description: taskDescription,
      priority: taskPriority,
      status: 'To Do',
      dueDate: '2026-06-22', // System current date YYYY-MM-DD format
      createdDate: '2026-06-22',
      assignedUser: taskTargetUser
    };

    onAddTask(newTask);
    handleCancel();
  };

  // Move task status forward
  const handleMoveStatusForward = (task: Task) => {
    const currentIndex = statusPipeline.indexOf(task.status);
    if (currentIndex < statusPipeline.length - 1) {
      onUpdateTask({
        ...task,
        status: statusPipeline[currentIndex + 1]
      });
    }
  };

  // Move task status backward
  const handleMoveStatusBackward = (task: Task) => {
    const currentIndex = statusPipeline.indexOf(task.status);
    if (currentIndex > 0) {
      onUpdateTask({
        ...task,
        status: statusPipeline[currentIndex - 1]
      });
    }
  };

  // Color mapping: Low: Gray (#6D6E71), Medium: Blue (#00B0F0), High: Orange (#F5A623), Critical: Red (#EF3E20)
  const getPriorityStyles = (p: TaskPriority) => {
    switch (p) {
      case 'Critical': return 'border-l-4 border-l-[#EF3E20] bg-red-50 text-[#EF3E20]';
      case 'High': return 'border-l-4 border-l-[#F5A623] bg-orange-50 text-[#F5A623]';
      case 'Medium': return 'border-l-4 border-l-[#00B0F0] bg-blue-50 text-[#00B0F0]';
      case 'Low': return 'border-l-4 border-l-[#6D6E71] bg-gray-50 text-[#6D6E71]';
    }
  };

  return (
    <div className="space-y-4 select-none font-sans text-xs">
      
      {/* Header operations bar */}
      <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="font-sans font-bold text-xs text-[#6D6E71]/80 tracking-widest block mb-1">
            Task Management Core
          </h3>
          <p className="text-[11px] text-[#6D6E71]">
            Track internal operations, configure sandbox environments, and verify billing invoices.
          </p>
        </div>

        {/* View toggle and creation keys */}
        <div className="flex gap-2 items-center shrink-0">
          
          <div className="border border-gray-200 rounded-sm p-0.5 flex bg-gray-50">
            <button
              onClick={() => setTaskViewType('list')}
              className={`p-1 px-3 text-[10px] font-bold rounded-sm transition-colors flex items-center gap-1.5 cursor-pointer ${
                taskViewType === 'list' ? 'bg-white text-black' : 'text-[#6D6E71]'
              }`}
            >
              <ListTodo className="w-3.5 h-3.5" />
              <span>List</span>
            </button>
            <button
              onClick={() => setTaskViewType('kanban')}
              className={`p-1 px-3 text-[10px] font-bold rounded-sm transition-colors flex items-center gap-1.5 cursor-pointer ${
                taskViewType === 'kanban' ? 'bg-white text-black' : 'text-[#6D6E71]'
              }`}
            >
              <Kanban className="w-3.5 h-3.5" />
              <span>Kanban Board</span>
            </button>
          </div>

          <button
            onClick={() => setShowAddTaskForm(true)}
            className="px-3.5 py-1.5 bg-[#8BC53D] hover:bg-[#8BC53D]/90 text-white rounded-sm text-[10px] font-bold transition-colors flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Work Task</span>
          </button>
        </div>
      </div>

      {/* Centered Modal Pop-up for Add Work Task */}
      {showAddTaskForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 animate-fade-in">
          <div className="bg-white border-2 border-[#6D6E71]/40 rounded-sm max-w-xl w-full p-6 space-y-4 shadow-none select-none">
            
            <div className="flex items-center justify-between border-b border-gray-100 pb-2">
              <h4 className="font-sans font-bold text-sm text-[#8BC53D] tracking-wider">
                Add Work Task
              </h4>
              <button 
                onClick={handleCancel}
                className="text-xs text-[#6D6E71] font-bold hover:text-black border border-gray-200 p-0.5 px-2 rounded-sm cursor-pointer"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleAddNewTask} className="space-y-4">
              
              {/* Task Name Field */}
              <div>
                <label className="block text-[9px] font-extrabold text-[#6D6E71] mb-1 uppercase tracking-wider">Task Name *</label>
                <input
                  type="text"
                  value={taskName}
                  onChange={(e) => {
                    setTaskName(e.target.value);
                    if (errors.name) {
                      setErrors(prev => ({ ...prev, name: undefined }));
                    }
                  }}
                  placeholder="Enter task name"
                  className={`w-full bg-gray-50 border ${errors.name ? 'border-[#EF3E20]' : 'border-gray-200'} rounded-sm py-1.5 px-3 text-xs focus:outline-none focus:border-[#8BC53D] font-sans`}
                />
                {errors.name && (
                  <p className="text-[10px] text-[#EF3E20] font-bold mt-1">{errors.name}</p>
                )}
              </div>

              {/* Task Description Field */}
              <div>
                <label className="block text-[9px] font-extrabold text-[#6D6E71] mb-1 uppercase tracking-wider">Task Description *</label>
                <textarea
                  value={taskDescription}
                  onChange={(e) => {
                    setTaskDescription(e.target.value);
                    if (errors.description) {
                      setErrors(prev => ({ ...prev, description: undefined }));
                    }
                  }}
                  placeholder="Describe the task details"
                  className={`w-full bg-gray-50 border ${errors.description ? 'border-[#EF3E20]' : 'border-gray-200'} rounded-sm p-3 text-xs h-28 focus:outline-none focus:border-[#8BC53D] font-sans`}
                />
                {errors.description && (
                  <p className="text-[10px] text-[#EF3E20] font-bold mt-1">{errors.description}</p>
                )}
              </div>

              {/* Priority and Assign To Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Priority */}
                <div>
                  <label className="block text-[9px] font-extrabold text-[#6D6E71] mb-1 uppercase tracking-wider">Priority *</label>
                  <select
                    value={taskPriority}
                    onChange={(e) => setTaskPriority(e.target.value as TaskPriority)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-sm py-1.5 px-2 text-xs focus:outline-none focus:border-[#8BC53D] font-sans cursor-pointer"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>

                {/* Assign To */}
                <div>
                  <label className="block text-[9px] font-extrabold text-[#6D6E71] mb-1 uppercase tracking-wider">Assign To *</label>
                  <select
                    value={taskTargetUser}
                    onChange={(e) => setTaskTargetUser(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-sm py-1.5 px-2 text-xs focus:outline-none focus:border-[#8BC53D] font-sans cursor-pointer"
                  >
                    <option value="Portal Admin">Portal Admin</option>
                    <option value="Administrator">Administrator</option>
                    <option value="Support Rep Alpha">Support Rep Alpha</option>
                    <option value="Technical Support Lead">Technical Support Lead</option>
                    <option value="Agent Alpha">Agent Alpha</option>
                    <option value="Billing Lead Beta">Billing Lead Beta</option>
                    <option value="QA Reviewer">QA Reviewer</option>
                    <option value="Operations Manager">Operations Manager</option>
                  </select>
                </div>

              </div>

              {/* Actions Footer */}
              <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="px-4 py-2 border border-gray-200 text-[#6D6E71] bg-white text-xs font-bold rounded-sm hover:bg-gray-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#8BC53D] hover:bg-[#8BC53D]/90 text-white text-xs font-bold rounded-sm cursor-pointer"
                >
                  Create
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* RENDER TASKS LIST */}
      {taskViewType === 'list' ? (
        <div className="bg-white border border-[#6D6E71]/20 rounded-sm overflow-hidden">
          <table className="w-full text-left text-xs font-sans">
            <thead>
              <tr className="bg-gray-55 border-b border-gray-201 text-[#6D6E71] font-extrabold text-[9px]">
                <th className="p-3">Task ID</th>
                <th className="p-3">Task Name</th>
                <th className="p-3">Assigned Rep</th>
                <th className="p-3">Due Date</th>
                <th className="p-3">Priority</th>
                <th className="p-3 text-center">Stage Column</th>
                <th className="p-3 text-right">Stage Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {tasks.map(tk => (
                <tr key={tk.id} className="hover:bg-gray-50/50">
                  <td className="p-3 font-mono font-bold text-gray-500">{tk.id}</td>
                  <td className="p-3 font-bold text-gray-800">{tk.name}</td>
                  <td className="p-3 font-medium text-slate-700">{tk.assignedUser}</td>
                  <td className="p-3 font-mono">{tk.dueDate}</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded-sm font-bold text-[9px] ${getPriorityStyles(tk.priority)}`}>
                      {tk.priority}
                    </span>
                  </td>
                  <td className="p-3 text-center">
                    <span className="bg-slate-100 text-[#6D6E71] border border-gray-200 font-bold text-[9px] px-1.5 py-0.5 rounded-sm">
                      {tk.status}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <div className="inline-flex gap-1.5">
                      {tk.status !== 'To Do' && (
                        <button
                          onClick={() => handleMoveStatusBackward(tk)}
                          className="p-1 border border-gray-200 rounded-sm text-[9px] font-bold text-[#6D6E71] flex items-center gap-1 hover:bg-gray-100"
                        >
                          <ArrowLeft className="w-3 h-3" />
                        </button>
                      )}
                      
                      {tk.status !== 'Completed' ? (
                        <button
                          onClick={() => handleMoveStatusForward(tk)}
                          className="p-1 px-2 border border-gray-200 bg-[#8BC53D]/10 rounded-sm text-[9px] font-extrabold text-[#476E2C] flex items-center gap-1 hover:bg-[#8BC53D]/15"
                        >
                          <span>Move Next</span>
                          <ArrowRight className="w-3 h-3 text-[#8BC53D]" />
                        </button>
                      ) : (
                        <span className="text-[10px] text-green-600 font-bold pr-2 flex items-center gap-1">
                          <Check className="w-3 h-3" />
                          Completed
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        /* KANBAN BOARD VIEW */
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-start select-none">
          {statusPipeline.map((columnStatus) => {
            const columnTasks = tasks.filter(t => t.status === columnStatus);
            
            return (
              <div key={columnStatus} className="bg-gray-50 border border-gray-250 rounded-sm p-3 min-h-[500px] flex flex-col">
                {/* Column header */}
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-gray-300">
                  <span className="font-sans font-bold text-xs text-[#6D6E71] tracking-wider">
                    {columnStatus}
                  </span>
                  <span className="bg-[#6D6E71]/20 text-[#6D6E71] font-extrabold font-mono text-[10px] px-2 py-0.2 rounded-full">
                    {columnTasks.length}
                  </span>
                </div>

                {/* Cards stack */}
                <div className="space-y-3 flex-1 overflow-y-auto">
                  {columnTasks.map((task) => {
                    return (
                      <div 
                        key={task.id}
                        className={`bg-white border border-gray-200 p-3.5 rounded-sm space-y-2.5 transition-all ${getPriorityStyles(task.priority)}`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[9px] font-bold text-[#6D6E71] bg-white border border-slate-200 px-1 rounded-sm">
                            {task.id}
                          </span>
                          <span className="text-[9px] font-extrabold pr-1 text-[#6D6E71]/80">
                            {task.priority} Priority
                          </span>
                        </div>

                        <h5 className="font-sans text-[11px] font-bold text-gray-800 leading-snug">
                          {task.name}
                        </h5>

                        <div className="flex items-center justify-between text-[10px] text-gray-500 pt-1.5 border-t border-gray-100">
                          <div className="flex items-center gap-1">
                            <User className="w-3 h-3" />
                            <span className="truncate max-w-[80px]" title={task.assignedUser}>
                              {task.assignedUser.split(' ')[0]}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 font-mono">
                            <Calendar className="w-3 h-3 text-gray-400" />
                            <span>{task.dueDate}</span>
                          </div>
                        </div>

                        {/* Arrows of transition */}
                        <div className="flex items-center justify-end gap-1.5 pt-1">
                          {columnStatus !== 'To Do' && (
                            <button
                              onClick={() => handleMoveStatusBackward(task)}
                              title="Shift status back"
                              className="p-1 bg-white hover:bg-gray-100 border border-gray-250 text-[#6D6E71] rounded-sm cursor-pointer"
                            >
                              <ArrowLeft className="w-3 h-3" />
                            </button>
                          )}
                          
                          {columnStatus !== 'Completed' ? (
                            <button
                              onClick={() => handleMoveStatusForward(task)}
                              title="Transition status forward"
                              className="p-1 bg-[#8BC53D] hover:bg-[#476E2C] text-white rounded-sm cursor-pointer"
                            >
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          ) : (
                            <div className="text-[9px] text-[#8BC53D] font-bold flex items-center gap-0.5">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Success
                            </div>
                          )}
                        </div>

                      </div>
                    );
                  })}

                  {columnTasks.length === 0 && (
                    <div className="text-center py-12 text-[#6D6E71] tracking-wider text-[10px] opacity-60">
                      Empty Stack
                    </div>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
