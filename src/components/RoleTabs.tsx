import React from 'react';

interface RoleTabsProps {
  activeRole: string;
  setActiveRole: (role: string) => void;
  userRole: string; // New prop for the current user's role
}

const RoleTabs: React.FC<RoleTabsProps> = ({ activeRole, setActiveRole, userRole }) => {
  let visibleRoles: string[] = [];

  if (userRole === 'profesor') {
    visibleRoles = ['coordinador', 'profesor']; // Professor can see both
  } else if (userRole === 'alumno') {
    visibleRoles = ['alumno'];
  } else {
    visibleRoles = ['alumno']; // Default to alumno if role is not recognized
  }

  return (
    <nav className="bg-gray-50 p-4 shadow-sm">
      <div className="flex justify-center space-x-4">
        {visibleRoles.map((role) => (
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
