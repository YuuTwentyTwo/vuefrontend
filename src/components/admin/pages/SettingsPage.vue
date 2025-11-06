<template>
  <div class="settings-page">
    <div class="page-header">
      <h2 class="page-title">Settings</h2>
      <p class="page-subtitle">Kelola pengaturan website</p>
    </div>
    
    <div class="settings-grid">
      <!-- General Settings -->
      <div class="settings-section">
        <h3 class="section-title">General Settings</h3>
        <div class="settings-item">
          <label class="settings-label">
            <span>Website Name</span>
            <input 
              v-model="settings.websiteName" 
              type="text" 
              class="settings-input"
              placeholder="BINA Archive"
            />
          </label>
        </div>
        <div class="settings-item">
          <label class="settings-label">
            <span>Language</span>
            <select v-model="settings.language" class="settings-select">
              <option value="id">Bahasa Indonesia</option>
              <option value="en">English</option>
            </select>
          </label>
        </div>
        <div class="settings-item">
          <label class="settings-label">
            <span>Timezone</span>
            <select v-model="settings.timezone" class="settings-select">
              <option value="Asia/Jakarta">Asia/Jakarta (WIB)</option>
              <option value="UTC">UTC</option>
            </select>
          </label>
        </div>
      </div>
      
      <!-- Appearance Settings -->
      <div class="settings-section">
        <h3 class="section-title">Appearance</h3>
        <div class="settings-item">
          <label class="settings-label">
            <span>Theme</span>
            <select v-model="settings.theme" class="settings-select">
              <option value="light">Light</option>
              <option value="dark">Dark</option>
              <option value="auto">Auto</option>
            </select>
          </label>
        </div>
        <div class="settings-item">
          <label class="settings-label">
            <span>Primary Color</span>
            <div class="color-picker-wrapper">
              <input 
                v-model="settings.primaryColor" 
                type="color" 
                class="color-picker"
              />
              <input 
                v-model="settings.primaryColor" 
                type="text" 
                class="color-input"
                placeholder="#667eea"
              />
            </div>
          </label>
        </div>
      </div>
      
      <!-- Video Settings -->
      <div class="settings-section">
        <h3 class="section-title">Video Settings</h3>
        <div class="settings-item">
          <label class="settings-checkbox">
            <input 
              v-model="settings.autoplay" 
              type="checkbox" 
              class="checkbox"
            />
            <span>Enable Autoplay</span>
          </label>
        </div>
        <div class="settings-item">
          <label class="settings-checkbox">
            <input 
              v-model="settings.subtitles" 
              type="checkbox" 
              class="checkbox"
            />
            <span>Enable Subtitles</span>
          </label>
        </div>
        <div class="settings-item">
          <label class="settings-label">
            <span>Default Video Quality</span>
            <select v-model="settings.videoQuality" class="settings-select">
              <option value="auto">Auto</option>
              <option value="1080p">1080p</option>
              <option value="720p">720p</option>
              <option value="480p">480p</option>
            </select>
          </label>
        </div>
      </div>
      
      <!-- Security Settings -->
      <div class="settings-section">
        <h3 class="section-title">Security</h3>
        <div class="settings-item">
          <label class="settings-label">
            <span>Session Timeout (minutes)</span>
            <input 
              v-model.number="settings.sessionTimeout" 
              type="number" 
              class="settings-input"
              min="5"
              max="1440"
            />
          </label>
        </div>
        <div class="settings-item">
          <label class="settings-checkbox">
            <input 
              v-model="settings.requireAuth" 
              type="checkbox" 
              class="checkbox"
            />
            <span>Require Authentication for Admin</span>
          </label>
        </div>
        <div class="settings-item">
          <button @click="changePassword" class="change-password-btn">
            Change Admin Password
          </button>
        </div>
      </div>
      
      <!-- API Settings -->
      <div class="settings-section">
        <h3 class="section-title">API Configuration</h3>
        <div class="settings-item">
          <label class="settings-label">
            <span>API URL</span>
            <input 
              v-model="settings.apiUrl" 
              type="text" 
              class="settings-input"
              placeholder="https://api.example.com"
            />
          </label>
        </div>
        <div class="settings-item">
          <label class="settings-label">
            <span>API Key</span>
            <input 
              v-model="settings.apiKey" 
              type="password" 
              class="settings-input"
              placeholder="Enter API key"
            />
          </label>
        </div>
      </div>
    </div>
    
    <div class="settings-actions">
      <button @click="saveSettings" class="save-btn">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
          <polyline points="17 21 17 13 7 13 7 21"></polyline>
          <polyline points="7 3 7 8 15 8"></polyline>
        </svg>
        <span>Save Settings</span>
      </button>
      <button @click="resetSettings" class="reset-btn">
        Reset to Default
      </button>
    </div>
  </div>
</template>

<script>
export default {
  name: 'SettingsPage',
  data() {
    return {
      settings: {
        websiteName: 'BINA Archive',
        language: 'id',
        timezone: 'Asia/Jakarta',
        theme: 'light',
        primaryColor: '#667eea',
        autoplay: false,
        subtitles: false,
        videoQuality: 'auto',
        sessionTimeout: 60,
        requireAuth: true,
        apiUrl: '',
        apiKey: ''
      }
    }
  },
  mounted() {
    this.loadSettings()
  },
  methods: {
    loadSettings() {
      const saved = localStorage.getItem('admin_settings')
      if (saved) {
        try {
          this.settings = { ...this.settings, ...JSON.parse(saved) }
        } catch (e) {
          console.error('Failed to load settings:', e)
        }
      }
    },
    saveSettings() {
      localStorage.setItem('admin_settings', JSON.stringify(this.settings))
      this.$emit('settings-saved', this.settings)
      alert('Settings saved successfully!')
    },
    resetSettings() {
      if (confirm('Are you sure you want to reset all settings to default?')) {
        localStorage.removeItem('admin_settings')
        this.loadSettings()
        alert('Settings reset to default!')
      }
    },
    changePassword() {
      this.$emit('change-password')
    }
  }
}
</script>

<style scoped>
.settings-page {
  padding: 24px;
}

.page-header {
  margin-bottom: 32px;
}

.page-title {
  font-size: 28px;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 8px 0;
}

.page-subtitle {
  font-size: 14px;
  color: #64748b;
  margin: 0;
}

.settings-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 24px;
  margin-bottom: 32px;
}

.settings-section {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 24px;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #0f172a;
  margin: 0 0 20px 0;
  padding-bottom: 12px;
  border-bottom: 1px solid #e5e7eb;
}

.settings-item {
  margin-bottom: 20px;
}

.settings-item:last-child {
  margin-bottom: 0;
}

.settings-label {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.settings-label span {
  font-size: 14px;
  font-weight: 500;
  color: #334155;
}

.settings-input,
.settings-select {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
  background: #fff;
  color: #0f172a;
}

.settings-input:focus,
.settings-select:focus {
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.settings-checkbox {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  color: #334155;
}

.checkbox {
  width: 18px;
  height: 18px;
  cursor: pointer;
  accent-color: #667eea;
}

.color-picker-wrapper {
  display: flex;
  gap: 12px;
  align-items: center;
}

.color-picker {
  width: 60px;
  height: 40px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  cursor: pointer;
}

.color-input {
  flex: 1;
  padding: 10px 12px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
  font-family: monospace;
}

.color-input:focus {
  border-color: #667eea;
}

.change-password-btn {
  width: 100%;
  padding: 12px;
  background: #fee2e2;
  color: #dc2626;
  border: 1px solid #fecaca;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.change-password-btn:hover {
  background: #fecaca;
}

.settings-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  padding-top: 24px;
  border-top: 1px solid #e5e7eb;
}

.save-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.save-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4);
}

.reset-btn {
  padding: 12px 24px;
  background: #fff;
  color: #64748b;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.reset-btn:hover {
  background: #f8fafc;
  border-color: #cbd5e1;
}

@media (max-width: 768px) {
  .settings-grid {
    grid-template-columns: 1fr;
  }
  
  .settings-actions {
    flex-direction: column;
  }
  
  .save-btn,
  .reset-btn {
    width: 100%;
  }
}
</style>
