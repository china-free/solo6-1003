import { Droplets, Leaf, Scissors, Image } from 'lucide-react';
import type { Activity } from '@/types';
import { formatDateTime } from '@/utils/dateUtils';

interface TimelineProps {
  activities: Activity[];
}

const Timeline = ({ activities }: TimelineProps) => {
  const getActivityIcon = (type: Activity['type']) => {
    switch (type) {
      case 'watering':
        return <Droplets className="w-4 h-4" />;
      case 'fertilizing':
        return <Leaf className="w-4 h-4" />;
      case 'pruning':
        return <Scissors className="w-4 h-4" />;
      case 'photo':
        return <Image className="w-4 h-4" />;
    }
  };

  const getActivityColor = (type: Activity['type']) => {
    switch (type) {
      case 'watering':
        return 'bg-sky-500';
      case 'fertilizing':
        return 'bg-forest-500';
      case 'pruning':
        return 'bg-earth-500';
      case 'photo':
        return 'bg-purple-500';
    }
  };

  const getActivityBgColor = (type: Activity['type']) => {
    switch (type) {
      case 'watering':
        return 'bg-sky-50 border-sky-100';
      case 'fertilizing':
        return 'bg-forest-50 border-forest-100';
      case 'pruning':
        return 'bg-earth-50 border-earth-100';
      case 'photo':
        return 'bg-purple-50 border-purple-100';
    }
  };

  const getActivityLabel = (type: Activity['type']) => {
    switch (type) {
      case 'watering':
        return '浇水';
      case 'fertilizing':
        return '施肥';
      case 'pruning':
        return '修剪';
      case 'photo':
        return '拍照';
    }
  };

  if (activities.length === 0) {
    return (
      <div className="text-center py-12 text-forest-500">
        <Image className="w-12 h-12 mx-auto mb-3 opacity-50" />
        <p>暂无活动记录</p>
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="absolute left-[22px] top-2 bottom-2 w-0.5 bg-gradient-to-b from-forest-200 via-forest-100 to-transparent" />
      
      <div className="space-y-4">
        {activities.map((activity, index) => (
          <div
            key={activity.id}
            className="relative flex gap-4 animate-fade-in-up"
            style={{ animationDelay: `${index * 0.1}s`, opacity: 0 }}
          >
            <div
              className={`relative z-10 w-11 h-11 rounded-full ${getActivityColor(
                activity.type
              )} text-white flex items-center justify-center flex-shrink-0 shadow-md`}
            >
              {getActivityIcon(activity.type)}
            </div>

            <div
              className={`flex-1 p-4 rounded-xl border ${getActivityBgColor(
                activity.type
              )} transition-all duration-200 hover:shadow-md`}
            >
              <div className="flex items-start gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-xs font-medium text-white ${getActivityColor(
                          activity.type
                        )} mb-1`}
                      >
                        {getActivityLabel(activity.type)}
                      </span>
                      <h4 className="font-medium text-forest-900">
                        {activity.bonsaiName}
                      </h4>
                    </div>
                    <span className="text-xs text-forest-500 whitespace-nowrap ml-4">
                      {formatDateTime(activity.date)}
                    </span>
                  </div>
                  <p className="text-sm text-forest-700">{activity.description}</p>
                </div>
                {activity.photoThumbnailUrl && (
                  <img
                    src={activity.photoThumbnailUrl}
                    alt={`${activity.bonsaiName} 缩略图`}
                    className="w-12 h-12 rounded-lg object-cover flex-shrink-0 border border-white shadow-sm"
                  />
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Timeline;
