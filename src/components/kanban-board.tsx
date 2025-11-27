import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface Task {
    content: string;
    priority: string;
}

interface Column {
    title: string;
    color: string;
    tasks: Task[];
}

interface KanbanBoardProps {
    data: {
        title: string;
        columns: Column[];
    };
}

const priorityColors: Record<string, string> = {
    High: 'bg-red-100 text-red-800 border-red-200',
    Medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    Low: 'bg-blue-100 text-blue-800 border-blue-200',
};

export function KanbanBoard({ data }: KanbanBoardProps) {
    if (!data || !data.columns) {
        return <div className="text-slate-500 italic">No board data available.</div>;
    }

    return (
        <div className="w-full p-4 bg-slate-900 rounded-xl overflow-x-auto">
            <h2 className="text-2xl font-bold text-white mb-6">{typeof data.title === 'string' ? data.title : 'Project Board'}</h2>
            <div className="flex gap-4 min-w-max">
                {data.columns.map((col, idx) => (
                    <div key={idx} className="w-72 flex-shrink-0 bg-slate-800 rounded-lg p-4">
                        <div className={`flex items-center gap-2 mb-4 pb-2 border-b border-slate-700`}>
                            <div className={`w-3 h-3 rounded-full ${col.color || 'bg-slate-400'}`} />
                            <h3 className="font-semibold text-slate-100">{typeof col.title === 'string' ? col.title : 'Column'}</h3>
                            <span className="ml-auto text-xs text-slate-400 bg-slate-700 px-2 py-1 rounded-full">
                                {col.tasks ? col.tasks.length : 0}
                            </span>
                        </div>

                        <div className="space-y-3">
                            {col.tasks && col.tasks.map((task, tIdx) => (
                                <Card key={tIdx} className="bg-slate-700 border-slate-600 shadow-sm hover:shadow-md transition-shadow">
                                    <CardContent className="p-3">
                                        <p className="text-slate-200 text-sm mb-2">{typeof task.content === 'string' ? task.content : JSON.stringify(task.content)}</p>
                                        <div className="flex justify-end">
                                            <span className={`text-[10px] px-2 py-0.5 rounded-full border ${priorityColors[typeof task.priority === 'string' ? task.priority : 'Low'] || 'bg-slate-600 text-slate-300 border-slate-500'}`}>
                                                {typeof task.priority === 'string' ? task.priority : 'Low'}
                                            </span>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
