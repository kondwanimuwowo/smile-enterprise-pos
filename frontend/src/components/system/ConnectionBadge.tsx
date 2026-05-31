import React from 'react';

interface Props {
    online: boolean;
}

export const ConnectionBadge: React.FC<Props> = ({ online }) => {
    return (
        <div
            className={`fixed bottom-4 right-4 px-3 py-2 rounded-full text-xs font-semibold shadow-lg ${
                online ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'
            }`}
        >
            {online ? 'Online' : 'Offline mode'}
        </div>
    );
};
