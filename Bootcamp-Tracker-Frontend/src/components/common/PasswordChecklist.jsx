import React from 'react';

const PasswordChecklist = ({ password = "" }) => {
    const checks = [
        {
            label: "At least 8 characters long",
            valid: password.length >= 8,
        },
        {
            label: "Must include numbers and symbols",
            valid: /\d/.test(password) && /[^a-zA-Z0-9]/.test(password),
        },
    ];

    return (
        <div className="mt-4 px-1">
            <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">
                Password Requirements:
            </h4>
            <ul className="space-y-1.5">
                {checks.map((check, i) => (
                    <li key={i} className="text-[11px] flex items-center gap-2"
                        style={{ color: check.valid ? '#22c55e' : '#6b7280' }}>
                        <div className={`w-1.5 h-1.5 rounded-full ${check.valid ? 'bg-green-400' : 'bg-gray-300'}`} />
                        {check.label}
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default PasswordChecklist;