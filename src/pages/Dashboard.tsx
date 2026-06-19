import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { TreePine, Droplets, AlertTriangle, Leaf, ChevronRight } from 'lucide-react';
import { useBonsaiStore } from '@/store/useBonsaiStore';
import Timeline from '@/components/Timeline';
import { formatDate } from '@/utils/dateUtils';

const Dashboard = () => {
  const { init, getStats, getWateringReminders, getRecentActivities, getPhotoById, isInitialized } = useBonsaiStore();

  useEffect(() => {
    if (!isInitialized) {
      init();
    }
  }, [init, isInitialized]);

  const stats = getStats();
  const reminders = getWateringReminders();
  const recentActivities = getRecentActivities(8);

  const urgentReminders = reminders.filter(r => r.status === 'today' || r.status === 'overdue');
  const upcomingReminders = reminders.filter(r => r.status === 'upcoming').slice(0, 3);

  const getReminderStyles = (status: string) => {
    switch (status) {
      case 'overdue':
        return 'bg-gradient-to-r from-red-50 to-red-100 border-red-200';
      case 'today':
        return 'bg-gradient-to-r from-amber-50 to-amber-100 border-amber-200';
      case 'upcoming':
        return 'bg-gradient-to-r from-sky-50 to-sky-100 border-sky-200';
      default:
        return 'bg-white border-forest-100';
    }
  };

  const getReminderTextColor = (status: string) => {
    switch (status) {
      case 'overdue':
        return 'text-red-800';
      case 'today':
        return 'text-amber-800';
      case 'upcoming':
        return 'text-sky-800';
      default:
        return 'text-forest-800';
    }
  };

  return (
    <div className="p-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="card p-6 animate-fade-in-up" style={{ animationDelay: '0.1s', opacity: 0 }}>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-forest-100 flex items-center justify-center">
              <TreePine className="w-7 h-7 text-forest-700" />
            </div>
            <div>
              <p className="text-sm text-forest-600">盆景总数</p>
              <p className="text-3xl font-serif font-bold text-forest-900">{stats.total}</p>
            </div>
          </div>
        </div>

        <div className="card p-6 animate-fade-in-up" style={{ animationDelay: '0.2s', opacity: 0 }}>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-100 flex items-center justify-center">
              <Droplets className="w-7 h-7 text-amber-700" />
            </div>
            <div>
              <p className="text-sm text-forest-600">今日需浇水</p>
              <p className="text-3xl font-serif font-bold text-amber-700">{stats.needWateringToday}</p>
            </div>
          </div>
        </div>

        <div className="card p-6 animate-fade-in-up" style={{ animationDelay: '0.3s', opacity: 0 }}>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-red-100 flex items-center justify-center">
              <AlertTriangle className="w-7 h-7 text-red-700" />
            </div>
            <div>
              <p className="text-sm text-forest-600">浇水逾期</p>
              <p className="text-3xl font-serif font-bold text-red-700">{stats.overdue}</p>
            </div>
          </div>
        </div>

        <div className="card p-6 animate-fade-in-up" style={{ animationDelay: '0.4s', opacity: 0 }}>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-forest-500 flex items-center justify-center">
              <Leaf className="w-7 h-7 text-white" />
            </div>
            <div>
              <p className="text-sm text-forest-600">本月养护</p>
              <p className="text-3xl font-serif font-bold text-forest-700">{stats.thisMonthCare}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="card p-6 animate-fade-in-up" style={{ animationDelay: '0.5s', opacity: 0 }}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif text-xl font-semibold text-forest-900">浇水提醒</h3>
              <Link
                to="/bonsai"
                className="text-sm text-forest-600 hover:text-forest-800 flex items-center gap-1 transition-colors"
              >
                查看全部 <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            {urgentReminders.length > 0 && (
              <div className="mb-6">
                <h4 className="text-sm font-medium text-forest-700 mb-3 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  需要立即处理
                </h4>
                <div className="space-y-3">
                  {urgentReminders.map((reminder, index) => {
                    const photo = reminder.thumbnailId ? getPhotoById(reminder.thumbnailId) : null;
                    return (
                      <Link
                        key={reminder.bonsaiId}
                        to={`/bonsai/${reminder.bonsaiId}`}
                        className={`flex items-center gap-4 p-4 rounded-xl border transition-all duration-200 hover:shadow-md ${getReminderStyles(reminder.status)}`}
                        style={{ animationDelay: `${0.1 * index}s` }}
                      >
                        <div className="w-12 h-12 rounded-lg bg-white/60 overflow-hidden flex-shrink-0">
                          {photo ? (
                            <img src={photo.dataUrl} alt={reminder.bonsaiName} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <TreePine className="w-6 h-6 text-forest-400" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`font-medium ${getReminderTextColor(reminder.status)}`}>
                            {reminder.bonsaiName}
                          </p>
                          <p className="text-sm opacity-70">
                            {reminder.status === 'overdue'
                              ? `逾期 ${Math.abs(reminder.daysRemaining)} 天`
                              : '今天需要浇水'}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className={`text-sm font-medium ${getReminderTextColor(reminder.status)}`}>
                            {formatDate(reminder.nextWateringDate)}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            {upcomingReminders.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-forest-700 mb-3">即将到期</h4>
                <div className="space-y-2">
                  {upcomingReminders.map((reminder) => {
                    const photo = reminder.thumbnailId ? getPhotoById(reminder.thumbnailId) : null;
                    return (
                      <Link
                        key={reminder.bonsaiId}
                        to={`/bonsai/${reminder.bonsaiId}`}
                        className={`flex items-center gap-4 p-3 rounded-xl border transition-all duration-200 hover:shadow-md ${getReminderStyles(reminder.status)}`}
                      >
                        <div className="w-10 h-10 rounded-lg bg-white/60 overflow-hidden flex-shrink-0">
                          {photo ? (
                            <img src={photo.dataUrl} alt={reminder.bonsaiName} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <TreePine className="w-5 h-5 text-forest-400" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`font-medium text-sm ${getReminderTextColor(reminder.status)}`}>
                            {reminder.bonsaiName}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-forest-600">
                            {reminder.daysRemaining} 天后
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            {urgentReminders.length === 0 && upcomingReminders.length === 0 && (
              <div className="text-center py-8 text-forest-500">
                <Droplets className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>所有盆景都已按时浇水</p>
                <p className="text-sm mt-1">干得漂亮！</p>
              </div>
            )}
          </div>
        </div>

        <div>
          <div className="card p-6 animate-fade-in-up" style={{ animationDelay: '0.6s', opacity: 0 }}>
            <h3 className="font-serif text-xl font-semibold text-forest-900 mb-6">最近活动</h3>
            <Timeline activities={recentActivities} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
