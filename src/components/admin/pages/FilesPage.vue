<template>
  <div class="files-page">
    <!-- Floating Search Bar -->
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

    <div class="page-header">
      <div class="header-content">
        <h2 class="page-title">File Management</h2>
        <p class="page-subtitle">Kelola semua file di website</p>
      </div>
      <button @click="openUploadModal" class="add-btn">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
          <polyline points="17 8 12 3 7 8"></polyline>
          <line x1="12" y1="3" x2="12" y2="15"></line>
        </svg>
        <span class="add-btn-text">Upload File</span>
      </button>
    </div>
    
    <div class="files-grid">
      <div v-for="file in filteredFiles" :key="file.id" class="file-card">
        <div class="file-icon">
          <FileText :size="32" stroke-width="2" />
        </div>
        <div class="file-info">
          <h3 class="file-name">{{ file.name }}</h3>
          <p class="file-size">{{ file.size }}</p>
          <span class="file-date">{{ formatDate(file.uploadDate || file.date) }}</span>
        </div>
        <div class="file-actions">
          <button 
            @click.stop.prevent="renameFile(file)" 
            class="file-action-btn rename" 
            title="Ubah Nama"
            aria-label="Ubah nama file"
          >
            <Edit :size="16" stroke-width="2" />
          </button>
          <button 
            @click.stop.prevent="downloadFile(file)" 
            class="file-action-btn" 
            title="Download"
            aria-label="Download file"
          >
            <Download :size="16" stroke-width="2" />
          </button>
          <button 
            @click.stop.prevent="deleteFile(file)" 
            class="file-action-btn delete" 
            title="Hapus"
            aria-label="Hapus file"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
          </button>
        </div>
      </div>
      
      <div v-if="filteredFiles.length === 0" class="empty-files">
        <FileText :size="64" stroke-width="1.5" />
        <p v-if="searchQuery">Tidak ada file ditemukan untuk "{{ searchQuery }}"</p>
        <p v-else>No files uploaded yet</p>
        <button v-if="!searchQuery" @click="openUploadModal" class="upload-btn">Upload First File</button>
      </div>
    </div>
  </div>
</template>

<script>
import { FileText, Download, Edit, Search, X } from 'lucide-vue-next'

export default {
  name: 'FilesPage',
  components: {
    FileText,
    Download,
    Edit,
    Search,
    X
  },
  props: {
    files: {
      type: Array,
      default: () => []
    },
    sidebarMobileOpen: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      searchQuery: '',
      showSearchBar: false,
      sidebarTimeout: null
    }
  },
  computed: {
    shouldShowSearchBar() {
      return this.showSearchBar && !this.sidebarMobileOpen
    },
    filteredFiles() {
      if (!this.searchQuery) {
        return this.files
      }
      const query = this.searchQuery.toLowerCase()
      return this.files.filter(file => 
        file.name.toLowerCase().includes(query) ||
        (file.extension && file.extension.toLowerCase().includes(query)) ||
        (file.fileName && file.fileName.toLowerCase().includes(query))
      )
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
        // Sidebar opened: hide search bar immediately with fast animation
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
    // Show search bar after component mounts with animation
    this.showSearchBar = false
    setTimeout(() => {
      this.showSearchBar = true
    }, 300)
  },
  activated() {
    // If component is kept alive, reset and animate again
    this.showSearchBar = false
    setTimeout(() => {
      this.showSearchBar = true
    }, 300)
  },
  beforeUnmount() {
    // Hide search bar before component unmounts
    this.showSearchBar = false
  },
  methods: {
    handleSearch() {
      // Search is handled by computed property
    },
    clearSearch() {
      this.searchQuery = ''
    },
    openUploadModal() {
      this.$emit('upload-file')
    },
    downloadFile(file) {
      this.$emit('download-file', file)
    },
    renameFile(file) {
      this.$emit('rename-file', file)
    },
    deleteFile(file, event) {
      // Prevent double trigger
      if (event) {
        event.preventDefault()
        event.stopPropagation()
      }
      
      // Emit event - confirm will be handled in parent if needed
      this.$emit('delete-file', file)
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
  padding-top: 140px; /* Space for fixed search bar */
  position: relative;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.header-content {
  flex: 1;
}

.page-title {
  font-size: 28px;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 4px 0;
}

.page-subtitle {
  font-size: 14px;
  color: #64748b;
  margin: 0;
}

.add-btn {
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
  min-height: 44px; /* Minimum touch target */
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}

.add-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4);
}

.files-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.file-card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  gap: 16px;
  transition: all 0.2s;
  position: relative;
}

.file-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

/* Disable hover effects on mobile */
@media (hover: none) and (pointer: coarse) {
  .file-card:hover {
    transform: none;
  }
}

.file-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  background: #f0f9ff;
  color: #0284c7;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.file-info {
  flex: 1;
  min-width: 0;
}

.file-name {
  font-size: 16px;
  font-weight: 600;
  color: #0f172a;
  margin: 0 0 8px 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  word-break: break-word;
  line-height: 1.4;
}

.file-size {
  font-size: 14px;
  color: #64748b;
  margin: 0 0 4px 0;
}

.file-date {
  font-size: 12px;
  color: #94a3b8;
}

.file-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 44px; /* Minimum touch target size for mobile */
}

.file-action-btn {
  width: 44px;
  height: 44px;
  min-width: 44px;
  min-height: 44px;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  background: #fff;
  color: #64748b;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  touch-action: manipulation; /* Better touch response */
  -webkit-tap-highlight-color: transparent; /* Remove tap highlight on mobile */
  user-select: none; /* Prevent text selection on mobile */
}

.file-action-btn:hover,
.file-action-btn:active {
  background: #f8fafc;
  border-color: #cbd5e1;
  transform: scale(0.95); /* Visual feedback on touch */
}

.file-action-btn.rename:hover,
.file-action-btn.rename:active {
  background: #f0f9ff;
  border-color: #bae6fd;
  color: #0284c7;
}

.file-action-btn.delete:hover,
.file-action-btn.delete:active {
  background: #fef2f2;
  border-color: #fecaca;
  color: #dc2626;
}

/* Mobile touch feedback */
@media (hover: none) and (pointer: coarse) {
  .file-action-btn:active {
    transform: scale(0.9);
    opacity: 0.8;
  }
}

.empty-files {
  grid-column: 1 / -1;
  text-align: center;
  padding: 80px 20px;
  color: #94a3b8;
}

.empty-files svg {
  margin-bottom: 16px;
  opacity: 0.5;
}

.empty-files p {
  font-size: 16px;
  margin-bottom: 20px;
}

.upload-btn {
  padding: 12px 24px;
  background: #667eea;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.upload-btn:hover {
  background: #5568d3;
}

@media (max-width: 1024px) {
  .files-page {
    padding: 20px;
  }
  
  .page-header {
    margin-bottom: 20px;
  }
  
  .page-title {
    font-size: 26px;
  }
  
  .page-subtitle {
    font-size: 13px;
  }
  
  .files-grid {
    gap: 16px;
  }
  
  .file-card {
    padding: 18px;
  }
  
  .file-actions {
    gap: 10px;
  }
  
  .file-action-btn {
    width: 40px;
    height: 40px;
    min-width: 40px;
    min-height: 40px;
  }
}

/* Floating Search Bar Styles */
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
  touch-action: manipulation;
}

.clear-btn:hover {
  background: rgba(60, 64, 67, 0.08);
  color: #202124;
}

.clear-btn:active {
  background: rgba(60, 64, 67, 0.12);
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

@media (max-width: 768px) {
  .files-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }
  
  .files-page {
    padding: 16px;
    padding-top: 280px; /* Adjusted for mobile */
  }
  
  .search-container {
    top: 70px;
    padding: 12px 16px;
  }
  
  .search-wrapper {
    max-width: 100%;
  }
  
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .page-title {
    font-size: 24px;
  }
  
  .page-subtitle {
    font-size: 13px;
  }
  
  .add-btn {
    width: 100%;
    justify-content: center;
    padding: 14px 24px;
  }
  
  .file-card {
    padding: 20px;
    flex-wrap: wrap;
    gap: 12px;
  }
  
  .file-icon {
    width: 56px;
    height: 56px;
  }
  
  .file-info {
    flex: 1 1 100%;
    min-width: 0;
    order: 2;
  }
  
  .file-icon {
    order: 1;
  }
  
  .file-actions {
    order: 3;
    flex-direction: row;
    width: 100%;
    justify-content: flex-end;
    gap: 12px;
    margin-top: 12px;
    min-width: auto;
    padding-top: 12px;
    border-top: 1px solid #f1f5f9;
  }
  
  .file-name {
    font-size: 16px;
    margin-bottom: 6px;
    white-space: normal;
    overflow: visible;
    text-overflow: clip;
    line-height: 1.5;
  }
  
  .file-size {
    font-size: 14px;
    margin-bottom: 4px;
  }
  
  .file-date {
    font-size: 12px;
  }
  
  .file-action-btn {
    width: 48px;
    height: 48px;
    min-width: 48px;
    min-height: 48px;
    flex: 0 0 48px;
    font-size: 18px; /* Larger icons for better visibility */
  }
  
  .file-action-btn svg,
  .file-action-btn :deep(svg) {
    width: 20px;
    height: 20px;
  }
}

@media (max-width: 480px) {
  .files-page {
    padding: 12px;
  }
  
  .page-title {
    font-size: 22px;
  }
  
  .file-card {
    padding: 16px;
  }
  
  .file-icon {
    width: 48px;
    height: 48px;
  }
  
  .file-name {
    font-size: 15px;
  }
  
  .file-actions {
    gap: 10px;
    margin-top: 10px;
    padding-top: 10px;
  }
  
  .file-action-btn {
    width: 44px;
    height: 44px;
    min-width: 44px;
    min-height: 44px;
    flex: 0 0 44px;
  }
}
</style>
