import { NavLink } from 'react-router-dom';
import { Home, TreePine, Plus, Settings } from 'lucide-react';

const Sidebar = () => {
  const navItems = [
    { path: '/', icon: Home, label: '首页' },
    { path: '/bonsai', icon: TreePine, label: '盆景列表' },
    { path: '/bonsai/new', icon: Plus, label: '新增盆景' },
    { path: '/settings', icon: Settings, label: '设置' },
  ];

  return (
    <aside className="w-64 min-h-screen bg-gradient-to-b from-forest-800 to-forest-900 text-white p-4 flex flex-col">
      <div className="mb-8 px-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-forest-600 flex items-center justify-center">
            <TreePine className="w-7 h-7" />
          </div>
          <div>
            <h1 className="font-serif text-xl font-semibold">盆景管家</h1>
            <p className="text-xs text-forest-300">Bonsai Manager</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-2">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                isActive
                  ? 'bg-forest-600 text-white shadow-lg'
                  : 'text-forest-200 hover:bg-forest-700 hover:text-white'
              }`
            }
          >
            <item.icon className="w-5 h-5" />
            <span className="font-medium">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto pt-6 border-t border-forest-700">
        <div className="px-4 text-center">
          <p className="text-xs text-forest-400">本地数据存储</p>
          <p className="text-xs text-forest-500 mt-1">无需联网 · 安全可靠</p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
