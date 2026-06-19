import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Filter, TreePine } from 'lucide-react';
import { useBonsaiStore } from '@/store/useBonsaiStore';
import BonsaiCard from '@/components/BonsaiCard';
import type { WateringStatus } from '@/types';

const BonsaiList = () => {
  const { init, bonsais, getPhotoById, isInitialized } = useBonsaiStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<WateringStatus | 'all'>('all');

  useEffect(() => {
    if (!isInitialized) {
      init();
    }
  }, [init, isInitialized]);

  const filteredBonsais = bonsais.filter(bonsai => {
    const matchesSearch =
      bonsai.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bonsai.species.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  if (!isInitialized) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[60vh]">
        <div className="animate-pulse text-forest-600">加载中...</div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-forest-900 mb-2">
            我的盆景
          </h2>
          <p className="text-forest-600">共 {filteredBonsais.length} 盆盆景</p>
        </div>
        <Link to="/bonsai/new" className="btn-primary flex items-center gap-2">
          <Plus className="w-5 h-5" />
          新增盆景
        </Link>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-forest-400" />
          <input
            type="text"
            placeholder="搜索盆景名称或树种..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field pl-12"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-forest-500" />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as WateringStatus | 'all')}
            className="input-field max-w-[180px]"
          >
            <option value="all">全部状态</option>
            <option value="overdue">浇水逾期</option>
            <option value="today">今日需浇水</option>
            <option value="upcoming">即将浇水</option>
            <option value="normal">正常</option>
          </select>
        </div>
      </div>

      {filteredBonsais.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredBonsais.map((bonsai, index) => {
            const photo = bonsai.thumbnailId ? getPhotoById(bonsai.thumbnailId) : null;
            return (
              <div key={bonsai.id} style={{ animationDelay: `${index * 0.05}s` }}>
                <BonsaiCard
                  bonsai={bonsai}
                  thumbnailUrl={photo?.dataUrl}
                />
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card p-12 text-center">
          <TreePine className="w-16 h-16 mx-auto mb-4 text-forest-300" />
          <h3 className="font-serif text-xl font-semibold text-forest-900 mb-2">
            {searchTerm ? '没有找到匹配的盆景' : '还没有盆景'}
          </h3>
          <p className="text-forest-600 mb-6">
            {searchTerm ? '尝试其他搜索词' : '添加您的第一盆盆景开始记录吧'}
          </p>
          {!searchTerm && (
            <Link to="/bonsai/new" className="btn-primary inline-flex items-center gap-2">
              <Plus className="w-5 h-5" />
              新增盆景
            </Link>
          )}
        </div>
      )}
    </div>
  );
};

export default BonsaiList;
