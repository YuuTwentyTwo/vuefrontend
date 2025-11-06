<template>
  <div class="files-page">
    <!-- Search Bar -->
    <transition name="search-appear">
      <div v-if="shouldShowSearchBar" class="search-container">
        <div class="search-wrapper">
          <Search :size="20" stroke-width="2" class="search-icon" />
          <input
            v-model="searchQuery"
            type="text"
            class="search-input"
            placeholder="Cari file..."
            @input="handleSearch"
          />
          <button v-if="searchQuery" @click="clearSearch" class="clear-btn" aria-label="Clear search">
            <X :size="18" stroke-width="2" />
          </button>
        </div>
      </div>
    </transition>
    
    <div v-if="loading" class="loading-container">
      <div class="loading-spinner"></div>
      <p>Memuat files...</p>
    </div>
    
    <div v-else-if="filteredFiles.length === 0" class="empty-files">
      <FileQuestion :size="64" stroke-width="1.5" />
      <p v-if="searchQuery">Tidak ada file ditemukan untuk "{{ searchQuery }}"</p>
      <p v-else>Tidak ada file tersedia</p>
    </div>
    
    <div v-else class="files-list">
      <div 
        v-for="file in filteredFiles" 
        :key="file.id" 
        class="file-item"
      >
        <div class="file-icon" :class="getFileIconClass(file)">
          <component :is="getFileIcon(file)" :size="24" stroke-width="2" />
        </div>
        <div class="file-content-wrapper">
          <div class="file-info">
            <h3 class="file-name">{{ file.name }}</h3>
            <div class="file-meta">
              <span class="file-size">{{ file.size }}</span>
              <span class="file-separator">•</span>
              <span class="file-date">{{ formatDate(file.uploadDate || file.date) }}</span>
              <span v-if="file.extension" class="file-extension">{{ file.extension.toUpperCase() }}</span>
            </div>
          </div>
          <div class="file-actions">
            <button @click="downloadFile(file)" class="download-btn" title="Download">
              <Download :size="18" stroke-width="2" />
              <span class="download-text">Download</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'
import { 
  Search, 
  X, 
  Download, 
  FileQuestion,
  File,
  Image,
  FileText,
  FileSpreadsheet,
  FileType,
  FileCode,
  Archive,
  Music,
  Video as VideoIcon,
  Presentation,
  FileJson,
  FileCheck
} from 'lucide-vue-next'

export default {
  name: 'FilesPage',
  props: {
    sidebarMobileOpen: {
      type: Boolean,
      default: false
    }
  },
  components: {
    Search,
    X,
    Download,
    FileQuestion,
    File,
    Image,
    FileText,
    FileSpreadsheet,
    FileType,
    FileCode,
    Archive,
    Music,
    VideoIcon,
    Presentation,
    FileJson,
    FileCheck
  },
  data() {
    return {
      files: [],
      loading: false,
      searchQuery: '',
      showSearchBar: false,
      sidebarTimeout: null
    }
  },
  computed: {
    filteredFiles() {
      if (!this.searchQuery) {
        return this.files
      }
      const query = this.searchQuery.toLowerCase()
      return this.files.filter(file => 
        file.name.toLowerCase().includes(query) ||
        (file.extension && file.extension.toLowerCase().includes(query))
      )
    },
    shouldShowSearchBar() {
      return this.showSearchBar && !this.sidebarMobileOpen
    }
  },
  watch: {
    sidebarMobileOpen(newVal) {
      // Clear any existing timeout
      if (this.sidebarTimeout) {
        clearTimeout(this.sidebarTimeout)
        this.sidebarTimeout = null
      }
      
      if (newVal) {
        // Sidebar opened: hide search bar immediately
        this.showSearchBar = false
      } else {
        // Sidebar closed: wait 0.3 seconds before showing search bar
        this.showSearchBar = false
        this.sidebarTimeout = setTimeout(() => {
          this.showSearchBar = true
        }, 300)
      }
    }
  },
  mounted() {
    this.loadFiles()
    // Initially hide search bar to trigger animation
    this.showSearchBar = false
    // Trigger search bar animation after 0.3 seconds
    setTimeout(() => {
      this.showSearchBar = true
    }, 300)
    
    // Listen for navigation events from parent
    this.$parent.$on && this.$parent.$on('hide-search', () => {
      this.showSearchBar = false
    })
    this.$parent.$on && this.$parent.$on('show-search', () => {
      this.showSearchBar = false
      setTimeout(() => {
        this.showSearchBar = true
      }, 300)
    })
  },
  activated() {
    // If component is kept alive, reset and animate again
    this.showSearchBar = false
    setTimeout(() => {
      this.showSearchBar = true
    }, 300)
  },
  beforeUnmount() {
    // Clear timeout if exists
    if (this.sidebarTimeout) {
      clearTimeout(this.sidebarTimeout)
      this.sidebarTimeout = null
    }
    // Hide search bar before component unmounts (when navigating away)
    this.showSearchBar = false
    // Remove event listeners
    if (this.$parent && this.$parent.$off) {
      this.$parent.$off('hide-search')
      this.$parent.$off('show-search')
    }
  },
  methods: {
    getApiUrl() {
      // Use VITE_WEBSITE_API_URL or VITE_API_URL for website backend
      return import.meta.env.VITE_WEBSITE_API_URL || 
             import.meta.env.VITE_API_URL || 
             (import.meta.env.MODE === 'production' ? 'https://archive.4yuu.xyz' : 'http://localhost:2700')
    },
    async loadFiles() {
      try {
        this.loading = true
        const response = await axios.get(`${this.getApiUrl()}/files`)
        if (response.data && response.data.success) {
          this.files = response.data.files || []
        }
      } catch (error) {
        console.error('Error loading files:', error)
      } finally {
        this.loading = false
      }
    },
    getFileIcon(file) {
      const ext = (file.extension || '').toLowerCase()
      const fileName = (file.fileName || file.name || '').toLowerCase()
      
      // Image files
      if (['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg', 'webp', 'ico'].includes(ext)) {
        return 'Image'
      }
      
      // Excel files
      if (['xls', 'xlsx', 'xlsm', 'xlsb'].includes(ext)) {
        return 'FileSpreadsheet'
      }
      
      // Word files
      if (['doc', 'docx', 'docm'].includes(ext)) {
        return 'FileText'
      }
      
      // PDF files
      if (ext === 'pdf') {
        return 'FileText'
      }
      
      // Video files
      if (['mp4', 'avi', 'mov', 'wmv', 'flv', 'mkv', 'webm'].includes(ext)) {
        return 'VideoIcon'
      }
      
      // Audio files
      if (['mp3', 'wav', 'flac', 'aac', 'ogg', 'wma'].includes(ext)) {
        return 'Music'
      }
      
      // Archive files
      if (['zip', 'rar', '7z', 'tar', 'gz'].includes(ext)) {
        return 'Archive'
      }
      
      // PowerPoint files
      if (['ppt', 'pptx', 'pptm'].includes(ext)) {
        return 'Presentation'
      }
      
      // Code files
      if (['js', 'ts', 'jsx', 'tsx', 'html', 'css', 'php', 'py', 'java', 'cpp', 'c', 'cs'].includes(ext)) {
        return 'FileCode'
      }
      
      // JSON files
      if (ext === 'json') {
        return 'FileJson'
      }
      
      // Text files
      if (['txt', 'md', 'rtf'].includes(ext)) {
        return 'FileText'
      }
      
      // Default
      return 'File'
    },
    getFileIconClass(file) {
      const ext = (file.extension || '').toLowerCase()
      
      // Image files - blue
      if (['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg', 'webp', 'ico'].includes(ext)) {
        return 'icon-image'
      }
      
      // Excel files - green
      if (['xls', 'xlsx', 'xlsm', 'xlsb'].includes(ext)) {
        return 'icon-excel'
      }
      
      // Word/PDF files - red
      if (['doc', 'docx', 'docm', 'pdf'].includes(ext)) {
        return 'icon-doc'
      }
      
      // Video files - purple
      if (['mp4', 'avi', 'mov', 'wmv', 'flv', 'mkv', 'webm'].includes(ext)) {
        return 'icon-video'
      }
      
      // Audio files - yellow
      if (['mp3', 'wav', 'flac', 'aac', 'ogg', 'wma'].includes(ext)) {
        return 'icon-audio'
      }
      
      // Archive files - orange
      if (['zip', 'rar', '7z', 'tar', 'gz'].includes(ext)) {
        return 'icon-archive'
      }
      
      // PowerPoint files - orange-red
      if (['ppt', 'pptx', 'pptm'].includes(ext)) {
        return 'icon-presentation'
      }
      
      // Code files - dark blue
      if (['js', 'ts', 'jsx', 'tsx', 'html', 'css', 'php', 'py', 'java', 'cpp', 'c', 'cs'].includes(ext)) {
        return 'icon-code'
      }
      
      // JSON files - gray
      if (ext === 'json') {
        return 'icon-json'
      }
      
      // Default - blue
      return 'icon-default'
    },
    async downloadFile(file) {
      try {
        const url = `${this.getApiUrl()}/files/${file.id}/download`
        // Create a temporary link and trigger download
        const link = document.createElement('a')
        link.href = url
        const ext = file.extension || 'zip'
        link.download = file.name.includes('.') ? file.name : `${file.name}.${ext}`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
      } catch (error) {
        console.error('Error downloading file:', error)
        alert('Gagal mendownload file')
      }
    },
    handleSearch() {
      // Search is handled by computed property
    },
    clearSearch() {
      this.searchQuery = ''
    },
    formatDate(dateString) {
      if (!dateString) return ''
      
      try {
        const date = new Date(dateString)
        if (isNaN(date.getTime())) return dateString
        
        // Format: YYYY-MM-DD
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')
        
        return `${year}-${month}-${day}`
      } catch (error) {
        return dateString
      }
    }
  }
}
</script>

<style scoped>
.files-page {
  padding: 24px;
  padding-top: 120px; /* Space for fixed search bar */
  max-width: 1200px;
  margin: 0 auto;
}

.search-container {
  position: fixed;
  top: 70px;
  left: 0;
  right: 0;
  z-index: 998;
  padding: 16px 24px;
  background: transparent;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 0;
}

.search-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  max-width: 584px;
  width: 100%;
  background: transparent;
}

.search-icon {
  position: absolute;
  left: 20px;
  color: #9aa0a6;
  pointer-events: none;
  z-index: 1;
}

.search-input {
  flex: 1;
  width: 100%;
  height: 44px;
  padding: 0 50px 0 50px;
  border: 1px solid #dadce0;
  border-radius: 24px;
  font-size: 16px;
  outline: none;
  transition: border-color 0.2s ease;
  background: #ffffff;
  color: #202124;
  box-shadow: none;
}

.search-input:hover {
  border-color: #80868b;
}

.search-input:focus {
  border-color: #4285f4;
  outline: none;
  background: #ffffff;
  box-shadow: none;
}

.search-input::placeholder {
  color: #9aa0a6;
}

.clear-btn {
  position: absolute;
  right: 16px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 8px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #70757a;
  transition: all 0.2s ease;
  z-index: 1;
  width: 32px;
  height: 32px;
}

.clear-btn:hover {
  background: rgba(60, 64, 67, 0.08);
  color: #202124;
}

.clear-btn:active {
  background: rgba(60, 64, 67, 0.12);
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  color: #64748b;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #e5e7eb;
  border-top-color: #3b82f6;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin-bottom: 16px;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.empty-files {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  text-align: center;
  background: #fff;
  border-radius: 12px;
  border: 1px dashed #e5e7eb;
}

.empty-files svg {
  margin-bottom: 16px;
  opacity: 0.4;
  color: #94a3b8;
}

.empty-files p {
  font-size: 16px;
  color: #64748b;
  margin: 0;
  font-weight: 500;
}

.files-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.file-item {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 20px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  cursor: pointer;
}

.file-item:hover {
  border-color: #3b82f6;
  transform: translateY(-4px);
  box-shadow: 0 8px 16px rgba(59, 130, 246, 0.15);
}

.file-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 10px;
  flex-shrink: 0;
}

.icon-image {
  background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
  color: #3b82f6;
}

.icon-excel {
  background: linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%);
  color: #22c55e;
}

.icon-doc {
  background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
  color: #ef4444;
}

.icon-video {
  background: linear-gradient(135deg, #ede9fe 0%, #ddd6fe 100%);
  color: #8b5cf6;
}

.icon-audio {
  background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
  color: #f59e0b;
}

.icon-archive {
  background: linear-gradient(135deg, #fed7aa 0%, #fdba74 100%);
  color: #f97316;
}

.icon-presentation {
  background: linear-gradient(135deg, #fecaca 0%, #fca5a5 100%);
  color: #f43f5e;
}

.icon-code {
  background: linear-gradient(135deg, #cffafe 0%, #a5f3fc 100%);
  color: #06b6d4;
}

.icon-json {
  background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%);
  color: #6b7280;
}

.icon-default {
  background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
  color: #3b82f6;
}

.file-content-wrapper {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.file-info {
  flex: 1;
  min-width: 0;
}

.file-name {
  font-size: 16px;
  font-weight: 600;
  color: #0f172a;
  margin: 0 0 6px 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.file-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #64748b;
  flex-wrap: wrap;
}

.file-size {
  font-weight: 500;
}

.file-separator {
  color: #cbd5e1;
}

.file-date {
  color: #94a3b8;
}

.file-extension {
  background: #f1f5f9;
  color: #64748b;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
}

.file-actions {
  flex-shrink: 0;
}

.download-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 20px;
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}

.download-text {
  margin-left: 8px;
}

.download-btn:hover {
  background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
}

.download-btn svg {
  flex-shrink: 0;
}

@media (max-width: 768px) {
  .files-page {
    padding: 16px;
    padding-top: 110px; /* Adjusted for mobile */
  }
  
  .search-container {
    top: 70px;
    padding: 12px 16px;
  }
  
  .search-wrapper {
    max-width: 100%;
  }
  
  .file-item {
    align-items: flex-start;
    gap: 12px;
  }
  
  .file-content-wrapper {
    align-items: flex-start;
  }
  
  .file-actions {
    flex-shrink: 0;
    align-self: flex-start;
  }
  
  .download-btn {
    width: auto;
    min-width: 48px;
    height: 48px;
    padding: 12px;
    border-radius: 50%;
    justify-content: center;
  }
  
  .download-btn .download-text {
    display: none;
  }
  
  .download-btn svg {
    margin: 0;
  }
  
  .file-meta {
    flex-wrap: wrap;
  }
}

@media (max-width: 480px) {
  .file-item {
    padding: 16px;
  }
  
  .file-icon {
    width: 40px;
    height: 40px;
  }
  
  .file-name {
    font-size: 15px;
  }
  
  .file-meta {
    font-size: 13px;
  }
}

/* Search Bar Appearance Animation */
.search-appear-enter-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.search-appear-leave-active {
  transition: all 0.15s cubic-bezier(0.4, 0, 0.2, 1); /* Faster hide animation */
}

.search-appear-enter-from {
  opacity: 0;
  transform: translateY(-100px) scale(0.9);
}

.search-appear-leave-to {
  opacity: 0;
  transform: translateY(-100px) scale(0.9); /* Move up quickly when hiding */
}

.search-appear-enter-to,
.search-appear-leave-from {
  opacity: 1;
  transform: translateY(0) scale(1);
}
</style>
