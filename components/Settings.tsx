import React, { useRef } from 'react';
import { ThemeSettings } from '../types';
import { Upload, Globe, Palette, Type, Save, Image as ImageIcon } from 'lucide-react';

interface SettingsProps {
  settings: ThemeSettings;
  onUpdate: (newSettings: ThemeSettings) => void;
}

const Settings: React.FC<SettingsProps> = ({ settings, onUpdate }) => {
  // Helpers to update specific fields
  const handleChange = (field: keyof ThemeSettings, value: string) => {
    onUpdate({ ...settings, [field]: value });
  };

  const fonts = [
    { name: 'Inter (Modern Sans)', value: 'Inter, sans-serif' },
    { name: 'Roboto', value: 'Roboto, sans-serif' },
    { name: 'Playfair Display (Serif)', value: '"Playfair Display", serif' },
    { name: 'Courier Prime (Mono)', value: '"Courier Prime", monospace' },
  ];

  return (
    <div className="p-8 max-w-4xl mx-auto animate-fade-in pb-20">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">White-Label Settings</h2>
          <p className="text-slate-500">Customize the look and feel for your agency and clients.</p>
        </div>
        <button className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 shadow-sm">
          <Save size={16} className="mr-2" /> Save Changes
        </button>
      </div>

      <div className="grid gap-8">
        
        {/* Branding Section */}
        <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center space-x-3">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <Palette size={20} />
            </div>
            <h3 className="text-lg font-semibold text-slate-800">Appearance</h3>
          </div>
          
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Color Picker */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Primary Brand Color</label>
              <div className="flex items-center space-x-3">
                <input 
                  type="color" 
                  value={settings.primaryColor}
                  onChange={(e) => handleChange('primaryColor', e.target.value)}
                  className="h-10 w-10 rounded-lg border border-slate-300 cursor-pointer p-1"
                />
                <div className="flex-1">
                  <input 
                    type="text" 
                    value={settings.primaryColor}
                    onChange={(e) => handleChange('primaryColor', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono"
                  />
                </div>
              </div>
              <p className="text-xs text-slate-500 mt-2">Used for buttons, active states, and charts.</p>
            </div>

            {/* Font Selector */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center">
                <Type size={14} className="mr-2" /> Typography
              </label>
              <select 
                value={settings.fontFamily}
                onChange={(e) => handleChange('fontFamily', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                {fonts.map(f => <option key={f.value} value={f.value}>{f.name}</option>)}
              </select>
            </div>
          </div>
        </section>

        {/* Logos Section */}
        <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
           <div className="p-6 border-b border-slate-100 flex items-center space-x-3">
            <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
              <ImageIcon size={20} />
            </div>
            <h3 className="text-lg font-semibold text-slate-800">Logos & Assets</h3>
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
            <LogoUploader 
              label="Agency Logo" 
              description="Displayed on the login screen and sidebar footer."
              value={settings.agencyLogoUrl}
              onChange={(val) => handleChange('agencyLogoUrl', val)}
            />
            <LogoUploader 
              label="Client Logo" 
              description="Displayed in the top navigation bar."
              value={settings.clientLogoUrl}
              onChange={(val) => handleChange('clientLogoUrl', val)}
            />
          </div>
        </section>

        {/* Domain Section */}
        <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center space-x-3">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
              <Globe size={20} />
            </div>
            <h3 className="text-lg font-semibold text-slate-800">Custom Domain</h3>
          </div>
          
          <div className="p-6">
            <label className="block text-sm font-medium text-slate-700 mb-2">Client Portal URL</label>
            <div className="flex items-center">
               <input 
                  type="text" 
                  value={settings.subdomain}
                  onChange={(e) => handleChange('subdomain', e.target.value)}
                  placeholder="client-name"
                  className="flex-1 px-3 py-2 border border-r-0 border-slate-300 rounded-l-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-right pr-1"
                />
                <div className="px-3 py-2 bg-slate-100 border border-l-0 border-slate-300 rounded-r-lg text-sm text-slate-500 font-medium">
                  .editstudio.agency
                </div>
            </div>
            <p className="text-xs text-slate-500 mt-2">
              CNAME records will be generated automatically after saving.
            </p>
          </div>
        </section>

      </div>
    </div>
  );
};

// Internal Helper for Upload UI
const LogoUploader = ({ label, description, value, onChange }: any) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Create a fake local URL for preview
      const url = URL.createObjectURL(file);
      onChange(url);
    }
  };

  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
      <p className="text-xs text-slate-500 mb-3">{description}</p>
      
      <div className="flex items-start space-x-4">
        <div className="w-16 h-16 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden">
           {value ? (
             <img src={value} alt="Logo" className="w-full h-full object-cover" />
           ) : (
             <ImageIcon size={24} className="text-slate-400" />
           )}
        </div>
        <div className="flex-1">
           <input 
             type="file" 
             ref={fileInputRef}
             className="hidden" 
             accept="image/*"
             onChange={handleFileChange}
           />
           <button 
             onClick={() => fileInputRef.current?.click()}
             className="px-3 py-1.5 border border-slate-300 rounded text-xs font-medium text-slate-700 hover:bg-slate-50"
           >
             {value ? 'Replace Logo' : 'Upload Image'}
           </button>
           <p className="text-[10px] text-slate-400 mt-1">PNG, JPG or SVG. Max 2MB.</p>
        </div>
      </div>
    </div>
  );
};

export default Settings;