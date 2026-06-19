import { Link } from 'react-router-dom';
import { Droplets, Calendar, TreePine } from 'lucide-react';
import type { Bonsai, WateringStatus } from '@/types';
import { formatDate, getNextWateringDate, getDaysFromToday, getWateringStatus } from '@/utils/dateUtils';

interface BonsaiCardProps {
  bonsai: Bonsai;
  thumbnailUrl?: string | null;
}

const BonsaiCard = ({ bonsai, thumbnailUrl }: BonsaiCardProps) => {
  const nextWateringDate = getNextWateringDate(
    bonsai.lastWateredDate,
    bonsai.createdAt,
    bonsai.wateringCycle
  );
  const daysRemaining = getDaysFromToday(nextWateringDate);
  const status: WateringStatus = getWateringStatus(daysRemaining);

  const getStatusStyles = () => {
    switch (status) {
      case 'overdue':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'today':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'upcoming':
        return 'bg-sky-100 text-sky-800 border-sky-200';
      default:
        return 'bg-forest-100 text-forest-800 border-forest-200';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'overdue':
        return `逾期 ${Math.abs(daysRemaining)} 天`;
      case 'today':
        return '今日需浇水';
      case 'upcoming':
        return `${daysRemaining} 天后浇水`;
      default:
        return `${daysRemaining} 天后浇水`;
    }
  };

  return (
    <Link
      to={`/bonsai/${bonsai.id}`}
      className="card card-hover block animate-fade-in-up"
    >
      <div className="aspect-[4/3] bg-gradient-to-br from-forest-100 to-forest-200 relative overflow-hidden">
        {thumbnailUrl ? (
          <img
            src={thumbnailUrl}
            alt={bonsai.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <TreePine className="w-16 h-16 text-forest-300" />
          </div>
        )}
        <div className="absolute top-3 right-3">
          <span
            className={`badge border ${getStatusStyles()}`}
          >
            <Droplets className="w-3 h-3 mr-1" />
            {getStatusText()}
          </span>
        </div>
      </div>

      <div className="p-5">
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-serif text-xl font-semibold text-forest-900">
            {bonsai.name}
          </h3>
          <span className="badge bg-earth-100 text-earth-800">
            {bonsai.age} 年桩
          </span>
        </div>

        <p className="text-forest-600 text-sm mb-4">{bonsai.species}</p>

        <div className="flex items-center justify-between text-sm text-forest-500">
          <div className="flex items-center gap-1">
            <Calendar className="w-4 h-4" />
            <span>上次浇水：{bonsai.lastWateredDate ? formatDate(bonsai.lastWateredDate) : '暂无记录'}</span>
          </div>
        </div>

        {bonsai.lastPrunedDate && (
          <div className="mt-2 text-sm text-forest-500">
            上次修剪：{formatDate(bonsai.lastPrunedDate)}
          </div>
        )}
      </div>
    </Link>
  );
};

export default BonsaiCard;
