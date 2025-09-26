import React from 'react';

const RoleTabs: React.FC<{ activeRole: string; setActiveRole: (role: string) => void }> = ({ activeRole, setActiveRole }) => {
  const roles = ['coordinador', 'profesor', 'alumno'];
  return (
    <nav className="bg-gray-50 p-4 shadow-sm">
      <div className="flex justify-center space-x-4">
        {roles.map((role) => (
          <button
            key={role}
            onClick={() => setActiveRole(role)}
            className={`px-6 py-2 rounded-full text-lg font-medium transition-all duration-200
              ${activeRole === role
                ? 'bg-blue-600 text-white shadow-md'
                : 'bg-gray-200 text-gray-700 hover:bg-blue-100 hover:text-blue-700'
              }`}
          >
            {role.charAt(0).toUpperCase() + role.slice(1)}
          </button>
        ))}
      </div>
    </nav>
  );
};

export default RoleTabs;
