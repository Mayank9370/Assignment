import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Users, GraduationCap, BookOpen, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const { user } = useAuth();

  const quickActions = [
    {
      title: 'View Users',
      description: 'Browse all registered users in the system',
      icon: Users,
      link: '/users',
      color: 'blue'
    },
    {
      title: 'View Teachers',
      description: 'Explore teacher profiles and information',
      icon: GraduationCap,
      link: '/teachers',
      color: 'emerald'
    }
  ];

  const stats = [
    {
      title: 'Your Account',
      value: 'Active',
      icon: Users,
      color: 'bg-blue-500'
    },
    {
      title: 'Member Since',
      value: 'Today',
      icon: Calendar,
      color: 'bg-emerald-500'
    }
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome back, {user && user.firstName}!
        </h1>
        <p className="mt-2 text-gray-600">
          Manage your account and explore the educational platform.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
        {stats.map((stat, index) => (
          <div
            key={index}
            className="bg-white/70 backdrop-blur-sm rounded-xl shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center">
              <div className={`p-3 rounded-lg ${stat.color}`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {quickActions.map((action, index) => (
            <Link
              key={index}
              to={action.link}
              className="group bg-white/70 backdrop-blur-sm rounded-xl shadow-md p-6 border border-gray-200 hover:shadow-xl hover:scale-105 transition-all duration-300"
            >
              <div className="flex items-center mb-4">
                <div
                  className={`p-3 rounded-lg ${
                    action.color === 'blue' ? 'bg-blue-500' : 'bg-emerald-500'
                  } group-hover:scale-110 transition-transform`}
                >
                  <action.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="ml-4 text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                  {action.title}
                </h3>
              </div>
              <p className="text-gray-600 text-sm leading-relaxed">
                {action.description}
              </p>
            </Link>
          ))}
        </div>
      </div>

      {/* User Info Card */}
      <div className="bg-white/70 backdrop-blur-sm rounded-xl shadow-md p-6 border border-gray-200">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Your Profile</h2>
        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="text-gray-600">Email:</span>
            <span className="font-medium text-gray-900">{user && user.email}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Name:</span>
            <span className="font-medium text-gray-900">
              {user && user.firstName} {user && user.lastName}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">User ID:</span>
            <span className="font-mono text-sm text-gray-500">{user && user.id}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
