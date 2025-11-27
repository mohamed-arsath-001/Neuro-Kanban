import React from 'react';

interface StatusPillProps {
    label: string;
    status: 'ready' | 'loading' | 'error';
}

export function StatusPill({ label, status }: StatusPillProps) {
    const getStatusColor = () => {
        switch (status) {
            case 'ready':
                return 'bg-green-500';
            case 'loading':
                return 'bg-yellow-500 animate-pulse';
            case 'error':
                return 'bg-red-500';
            default:
                return 'bg-slate-400';
        }
    };

    return (
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/30 backdrop-blur-md border border-white/20 shadow-sm">
            <div className={`w-2 h-2 rounded-full ${getStatusColor()}`} />
            <span className="text-xs font-medium text-slate-700">{label}</span>
        </div>
    );
}
