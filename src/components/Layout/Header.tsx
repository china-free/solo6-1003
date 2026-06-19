import { useLocation } from 'react-router-dom';

const Header = () => {
  const location = useLocation();

  const getPageTitle = () => {
    switch (location.pathname) {
      case '/':
        return '首页仪表板';
      case '/bonsai':
        return '盆景列表';
      case '/bonsai/new':
        return '新增盆景';
      case '/settings':
        return '系统设置';
      default:
        if (location.pathname.startsWith('/bonsai/') && location.pathname.endsWith('/edit')) {
          return '编辑盆景';
        }
        if (location.pathname.startsWith('/bonsai/')) {
          return '盆景详情';
        }
        return '盆景管家';
    }
  };

  const today = new Date().toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  });

  return (
    <header className="bg-white/80 backdrop-blur-md border-b border-forest-100 px-8 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-forest-900">
            {getPageTitle()}
          </h2>
          <p className="text-sm text-forest-600 mt-1">{today}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-sm font-medium text-forest-800">欢迎回来</p>
            <p className="text-xs text-forest-500">精心照料您的每一盆盆景</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-forest-400 to-forest-600 flex items-center justify-center">
            <span className="text-white font-medium">园</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
