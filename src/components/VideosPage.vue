<template>
  <div class="videos-page">
    <!-- Search Bar -->
    <transition name="search-appear">
      <div v-if="shouldShowSearchBar" class="search-container">
        <div class="search-wrapper">
          <Search :size="20" stroke-width="2" class="search-icon" />
          <input
            v-model="searchQuery"
            type="text"
            class="search-input"
            placeholder="Cari video..."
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
      <p>Memuat videos...</p>
    </div>
    
    <div v-else-if="filteredVideos.length === 0" class="empty-videos">
      <VideoOff :size="64" stroke-width="1.5" />
      <p v-if="searchQuery">Tidak ada video ditemukan untuk "{{ searchQuery }}"</p>
      <p v-else>Tidak ada video tersedia</p>
    </div>
    
    <div v-else class="videos-list">
      <div 
        v-for="video in filteredVideos" 
        :key="video.id || video.videoId" 
        class="video-item"
        @click="playVideo(video)"
      >
        <div class="video-thumbnail-small">
          <img :src="video.thumbnail" :alt="video.title" />
          <div class="video-play-overlay">
            <Play :size="32" stroke-width="2" />
          </div>
          <div v-if="video.duration" class="video-duration">{{ video.duration }}</div>
        </div>
        <div class="video-info">
          <h3 class="video-name">{{ video.title }}</h3>
          <div class="video-meta">
            <span class="video-channel">{{ video.channelName || video.channel }}</span>
            <span class="video-separator">•</span>
            <span class="video-views">
              <Eye :size="14" stroke-width="2" />
              {{ video.viewCount || video.views || '0' }}
            </span>
            <span class="video-separator">•</span>
            <span class="video-date">{{ formatDate(video.uploadDate || video.date) }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'
import { Search, X, Play, VideoOff, Eye } from 'lucide-vue-next'

export default {
  name: 'VideosPage',
  components: {
    Search,
    X,
    Play,
    VideoOff,
    Eye
  },
  props: {
    videos: {
      type: Array,
      default: () => []
    },
    loading: {
      type: Boolean,
      default: false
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
    filteredVideos() {
      if (!this.searchQuery) {
        return this.videos || []
      }
      const query = this.searchQuery.toLowerCase()
      return (this.videos || []).filter(video => 
        video.title?.toLowerCase().includes(query) ||
        (video.channelName || video.channel)?.toLowerCase().includes(query)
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
    playVideo(video) {
      this.$emit('video-click', video)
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
.videos-page {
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

.empty-videos {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  text-align: center;
  background: transparent;
  border-radius: 12px;
  border: 1px dashed #e5e7eb;
}

.empty-videos svg {
  margin-bottom: 16px;
  opacity: 0.4;
  color: #94a3b8;
}

.empty-videos p {
  font-size: 16px;
  color: #64748b;
  margin: 0;
  font-weight: 500;
}

.videos-list {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}

.video-item {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  padding: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.video-item:hover {
  border-color: #3b82f6;
  transform: translateY(-4px);
  box-shadow: 0 8px 16px rgba(59, 130, 246, 0.15);
}

.video-thumbnail-small {
  position: relative;
  width: 100%;
  padding-bottom: 56.25%; /* 16:9 aspect ratio */
  border-radius: 0;
  overflow: hidden;
  background: #000;
  flex-shrink: 0;
  cursor: pointer;
}

.video-thumbnail-small::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.2);
  opacity: 0;
  transition: opacity 0.3s ease;
  z-index: 1;
  pointer-events: none;
}

.video-item:hover .video-thumbnail-small::before {
  opacity: 1;
}

.video-thumbnail-small img {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: filter 0.3s ease;
}

.video-item:hover .video-thumbnail-small img {
  filter: grayscale(0.2);
}

.video-play-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  color: #fff;
  pointer-events: none;
  z-index: 2;
}

.video-item:hover .video-play-overlay {
  opacity: 0.8;
  transform: scale(1.1);
}

.video-duration {
  position: absolute;
  bottom: 8px;
  right: 8px;
  background: rgba(0, 0, 0, 0.8);
  color: #fff;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  z-index: 2;
}

.video-info {
  flex: 1;
  min-width: 0;
  padding: 16px;
}

.video-name {
  font-size: 16px;
  font-weight: 600;
  color: #0f172a;
  margin: 0 0 6px 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.video-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #64748b;
  flex-wrap: wrap;
}

.video-channel {
  font-weight: 500;
}

.video-separator {
  color: #cbd5e1;
}

.video-views {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: #94a3b8;
}

.video-views svg {
  flex-shrink: 0;
}

.video-date {
  color: #94a3b8;
}


@media (max-width: 1024px) {
  .videos-list {
    grid-template-columns: repeat(2, 1fr);
    gap: 20px;
  }
}

@media (max-width: 768px) {
  .videos-page {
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
  
  .videos-list {
    grid-template-columns: 1fr;
    gap: 16px;
  }
  
  .video-item {
    flex-direction: column;
    align-items: stretch;
  }
  
  .video-info {
    width: 100%;
  }
  
  .video-meta {
    flex-wrap: wrap;
  }
}

@media (max-width: 480px) {
  .video-item {
    padding: 16px;
  }
  
  .video-name {
    font-size: 15px;
  }
  
  .video-meta {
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

