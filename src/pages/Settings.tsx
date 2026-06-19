import { useState } from 'react';
import { Download, Upload, Trash2, Info, AlertTriangle, CheckCircle } from 'lucide-react';
import { useBonsaiStore } from '@/store/useBonsaiStore';
import { exportData, importData, validateBackupFile } from '@/utils/exportImport';

const Settings = () => {
  const { bonsais, wateringRecords, fertilizingRecords, pruningRecords, photos, refresh, init } = useBonsaiStore();
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importOverwrite, setImportOverwrite] = useState(false);
  const [importStatus, setImportStatus] = useState<'idle' | 'validating' | 'success' | 'error'>('idle');
  const [importMessage, setImportMessage] = useState('');
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [clearing, setClearing] = useState(false);

  const totalRecords = wateringRecords.length + fertilizingRecords.length + pruningRecords.length;

  const handleExport = () => {
    exportData();
  };

  const handleImportFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportFile(file);
    setImportStatus('validating');
    
    const isValid = await validateBackupFile(file);
    if (isValid) {
      setImportStatus('success');
      setImportMessage('备份文件验证通过，可以导入');
    } else {
      setImportStatus('error');
      setImportMessage('无效的备份文件格式');
    }
  };

  const handleImport = async () => {
    if (!importFile || importStatus !== 'success') return;

    try {
      await importData(importFile, importOverwrite);
      refresh();
      setImportStatus('success');
      setImportMessage('数据导入成功！');
      setImportFile(null);
    } catch (error) {
      setImportStatus('error');
      setImportMessage('导入失败：' + (error as Error).message);
    }
  };

  const handleClearData = () => {
    setClearing(true);
    try {
      localStorage.clear();
      setShowClearConfirm(false);
      init();
      refresh();
    } finally {
      setClearing(false);
    }
  };

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <div className="space-y-8">
        <div className="card p-6 animate-fade-in-up" style={{ animationDelay: '0.1s', opacity: 0 }}>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-info flex items-center justify-center">
              <Info className="w-6 h-6 text-sky-600" />
            </div>
            <div>
              <h2 className="font-serif text-xl font-semibold text-forest-900">关于</h2>
              <p className="text-forest-600">盆景管家 · 本地版</p>
            </div>
          </div>
          
          <div className="bg-parchment/50 rounded-xl p-4">
            <p className="text-forest-700 leading-relaxed">
              盆景管家是一款专为盆景爱好者设计的本地管理工具。所有数据都保存在您的浏览器本地，
              无需联网，安全可靠。帮助您系统化管理每盆盆景的基础档案、日常养护记录和成长历程。
            </p>
          </div>

          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-forest-50 rounded-xl">
              <p className="text-2xl font-bold text-forest-800">{bonsais.length}</p>
              <p className="text-sm text-forest-600">盆景总数</p>
            </div>
            <div className="text-center p-4 bg-sky-50 rounded-xl">
              <p className="text-2xl font-bold text-sky-800">{wateringRecords.length}</p>
              <p className="text-sm text-sky-600">浇水记录</p>
            </div>
            <div className="text-center p-4 bg-forest-100 rounded-xl">
              <p className="text-2xl font-bold text-forest-800">{fertilizingRecords.length}</p>
              <p className="text-sm text-forest-600">施肥记录</p>
            </div>
            <div className="text-center p-4 bg-earth-50 rounded-xl">
              <p className="text-2xl font-bold text-earth-800">{pruningRecords.length}</p>
              <p className="text-sm text-earth-600">修剪记录</p>
            </div>
          </div>
        </div>

        <div className="card p-6 animate-fade-in-up" style={{ animationDelay: '0.2s', opacity: 0 }}>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-forest-100 flex items-center justify-center">
              <Download className="w-6 h-6 text-forest-600" />
            </div>
            <div>
              <h2 className="font-serif text-xl font-semibold text-forest-900">数据导出</h2>
              <p className="text-forest-600">将所有数据导出为备份文件</p>
            </div>
          </div>
          
          <p className="text-forest-700 mb-4">
            导出包含所有盆景档案、养护记录和照片的完整备份。建议定期导出备份，防止数据丢失。
          </p>

          <button onClick={handleExport} className="btn-primary flex items-center gap-2">
            <Download className="w-5 h-5" />
            导出备份文件
          </button>

          <div className="mt-4 p-4 bg-sky-50 border border-sky-200 rounded-xl">
            <div className="flex gap-3">
              <Info className="w-5 h-5 text-sky-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-sky-800">
                <p className="font-medium">导出内容包括：</p>
                <p>盆景档案 {bonsais.length} 条 · 养护记录 {totalRecords} 条 · 照片 {photos.length} 张</p>
              </div>
            </div>
          </div>
        </div>

        <div className="card p-6 animate-fade-in-up" style={{ animationDelay: '0.3s', opacity: 0 }}>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
              <Upload className="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <h2 className="font-serif text-xl font-semibold text-forest-900">数据导入</h2>
              <p className="text-forest-600">从备份文件恢复数据</p>
            </div>
          </div>

          <div className="mb-4">
            <label className="block w-full p-8 border-2 border-dashed border-forest-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-forest-500 hover:bg-forest-50/50 transition-all">
              <Upload className="w-10 h-10 text-forest-400 mb-2" />
              <p className="text-forest-600">点击选择备份文件</p>
              <p className="text-sm text-forest-500">支持 .json 格式</p>
              <input
                type="file"
                accept=".json"
                className="hidden"
                onChange={handleImportFileChange}
              />
            </label>
          </div>

          {importFile && (
            <div className={`p-4 rounded-xl mb-4 flex items-center gap-3 ${
              importStatus === 'success' ? 'bg-forest-50 border border-forest-200' :
              importStatus === 'error' ? 'bg-red-50 border border-red-200' :
              'bg-amber-50 border border-amber-200'
            }`}>
              {importStatus === 'validating' && (
                <div className="animate-pulse text-amber-600">验证中...</div>
              )}
              {importStatus === 'success' && (
                <CheckCircle className="w-5 h-5 text-forest-600 flex-shrink-0" />
              )}
              {importStatus === 'error' && (
                <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <p className={`font-medium truncate ${
                  importStatus === 'success' ? 'text-forest-800' :
                  importStatus === 'error' ? 'text-red-800' : 'text-amber-800'
                }`}>
                  {importFile.name}
                </p>
                <p className={`text-sm ${
                  importStatus === 'success' ? 'text-forest-600' :
                  importStatus === 'error' ? 'text-red-600' : 'text-amber-600'
                }`}>
                  {importMessage}
                </p>
              </div>
            </div>
          )}

          {importStatus === 'success' && (
            <>
              <div className="mb-4">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={importOverwrite}
                    onChange={(e) => setImportOverwrite(e.target.checked)}
                    className="w-5 h-5 rounded border-forest-300 text-forest-600 focus:ring-forest-500"
                  />
                  <span className="text-forest-700">覆盖现有数据（不勾选则合并）</span>
                </label>
              </div>
              <button onClick={handleImport} className="btn-primary flex items-center gap-2">
                <Upload className="w-5 h-5" />
                导入数据
              </button>
            </>
          )}
        </div>

        <div className="card p-6 animate-fade-in-up" style={{ animationDelay: '0.4s', opacity: 0 }}>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center">
              <Trash2 className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <h2 className="font-serif text-xl font-semibold text-forest-900">清空数据</h2>
              <p className="text-forest-600">删除所有本地数据</p>
            </div>
          </div>

          <p className="text-forest-700 mb-4">
            此操作将删除所有盆景档案、养护记录和照片。请确保已导出备份。
          </p>

          {!showClearConfirm ? (
            <button
              onClick={() => setShowClearConfirm(true)}
              className="btn-danger flex items-center gap-2"
            >
              <Trash2 className="w-5 h-5" />
              清空所有数据
            </button>
          ) : (
            <div className="p-4 bg-red-50 border border-red-200 rounded-xl">
              <div className="flex items-start gap-3 mb-4">
                <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-red-800">确定要清空所有数据吗？</p>
                  <p className="text-sm text-red-600">此操作不可撤销，请谨慎操作。</p>
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowClearConfirm(false)}
                  className="btn-outline"
                >
                  取消
                </button>
                <button
                  onClick={handleClearData}
                  disabled={clearing}
                  className="btn-danger flex items-center gap-2"
                >
                  <Trash2 className="w-5 h-5" />
                  {clearing ? '清空中...' : '确认清空'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;
