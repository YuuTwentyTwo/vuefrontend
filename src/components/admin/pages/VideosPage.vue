<template>
  <div class="videos-page">
    <div class="page-header">
      <div class="header-content">
        <h2 class="page-title">Video Management</h2>
        <p class="page-subtitle">Kelola semua video di website</p>
      </div>
      <button @click="openAddModal" class="add-btn">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
        <span class="add-btn-text">Tambah Video</span>
      </button>
    </div>
    
    <div class="search-bar">
      <input
        v-model="searchQuery"
        type="text"
        placeholder="Cari video..."
        class="search-input"
      />
      <button class="search-btn">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="11" cy="11" r="8"></circle>
          <path d="m21 21-4.35-4.35"></path>
        </svg>
      </button>
    </div>
    
    <!-- Desktop Table View -->
    <div class="videos-table-container desktop-view">
      <table class="videos-table">
        <thead>
          <tr>
            <th>Thumbnail</th>
            <th>Title</th>
            <th>Channel</th>
            <th>Views</th>
            <th>Date</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="video in filteredVideos" :key="video.id">
            <td>
              <img :src="video.thumbnail" :alt="video.title" class="thumbnail-img" />
            </td>
            <td>
              <div class="title-cell">
                <span class="video-title">{{ video.title }}</span>
              </div>
            </td>
            <td>{{ video.channelName }}</td>
            <td>{{ video.viewCount }}</td>
            <td>{{ formatDate(video.uploadDate) }}</td>
            <td>
              <div class="action-buttons">
                <button @click="editVideo(video)" class="action-icon-btn edit" title="Edit">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                  </svg>
                </button>
                <button @click.stop.prevent="deleteVideo(video)" class="action-icon-btn delete" title="Delete">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                  </svg>
                </button>
              </div>
            </td>
          </tr>
          <tr v-if="!loading && filteredVideos.length === 0">
            <td colspan="6" class="empty-state">
              <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                <polygon points="23 7 16 12 23 17 23 7"></polygon>
                <rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect>
              </svg>
              <p>Tidak ada video</p>
              <button @click="openAddModal" class="empty-add-btn">
                Tambah Video Pertama
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    
    <!-- Mobile Card View -->
    <div class="videos-cards-container mobile-view">
      <div v-for="video in filteredVideos" :key="video.id" class="video-card">
        <div class="video-card-thumbnail">
          <img :src="video.thumbnail" :alt="video.title" class="card-thumbnail-img" />
        </div>
        <div class="video-card-content">
          <h3 class="card-video-title">{{ video.title }}</h3>
          <div class="video-card-meta">
            <span class="card-channel">{{ video.channelName }}</span>
            <span class="card-views">{{ video.viewCount }} views</span>
          </div>
          <div class="video-card-footer">
            <span class="card-date">{{ formatDate(video.uploadDate) }}</span>
            <div class="card-action-buttons">
              <button @click="editVideo(video)" class="card-action-btn edit" title="Edit">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
              </button>
              <button @click.stop.prevent="deleteVideo(video)" class="card-action-btn delete" title="Delete">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="3 6 5 6 21 6"></polyline>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
      <div v-if="!loading && filteredVideos.length === 0" class="empty-state-mobile">
        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <polygon points="23 7 16 12 23 17 23 7"></polygon>
          <rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect>
        </svg>
        <p>Tidak ada video</p>
        <button @click="openAddModal" class="empty-add-btn">
          Tambah Video Pertama
        </button>
      </div>
    </div>
    
    <div v-if="loading" class="loading-state">
      <div class="loading-spinner"></div>
      <p>Memuat video...</p>
    </div>
  </div>
</template>

<script>
export default {
  name: 'VideosPage',
  props: {
    videos: {
      type: Array,
      default: () => []
    },
    loading: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      searchQuery: ''
    }
  },
  computed: {
    filteredVideos() {
      if (!this.searchQuery) {
        return this.videos
      }
      const query = this.searchQuery.toLowerCase()
      return this.videos.filter(video => 
        video.title.toLowerCase().includes(query) ||
        video.channelName.toLowerCase().includes(query)
      )
    }
  },
  methods: {
    openAddModal() {
      this.$emit('add-video')
    },
    editVideo(video) {
      this.$emit('edit-video', video)
    },
    deleteVideo(video, event) {
      // Prevent double trigger
      if (event) {
        event.preventDefault()
        event.stopPropagation()
      }
      
      // Emit event - confirm will be handled in parent
      this.$emit('delete-video', video)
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
}

.add-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4);
}

.add-btn-text {
  display: inline;
}

.desktop-view {
  display: block;
}

.mobile-view {
  display: none;
}

.search-bar {
  display: flex;
  gap: 0;
  margin-bottom: 24px;
  max-width: 400px;
}

.search-input {
  flex: 1;
  padding: 12px 16px;
  border: 1px solid #dadce0;
  border-radius: 8px 0 0 8px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
  background: #ffffff;
}

.search-input:focus {
  border-color: #4285f4;
}

.search-btn {
  padding: 12px 20px;
  background: #667eea;
  color: #fff;
  border: 2px solid #667eea;
  border-left: none;
  border-radius: 0 8px 8px 0;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.videos-table-container {
  background: #fff;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  overflow: hidden;
}

.videos-table {
  width: 100%;
  border-collapse: collapse;
}

.videos-table thead {
  background: #f8fafc;
  border-bottom: 2px solid #e5e7eb;
}

.videos-table th {
  padding: 16px;
  text-align: left;
  font-size: 12px;
  font-weight: 600;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.videos-table td {
  padding: 16px;
  border-bottom: 1px solid #e5e7eb;
  font-size: 14px;
  color: #0f172a;
}

.videos-table tbody tr:hover {
  background: #f8fafc;
}

.videos-table tbody tr:last-child td {
  border-bottom: none;
}

.thumbnail-img {
  width: 120px;
  height: 68px;
  object-fit: cover;
  border-radius: 8px;
}

.title-cell {
  max-width: 400px;
}

.video-title {
  font-weight: 500;
  color: #0f172a;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.action-buttons {
  display: flex;
  gap: 8px;
}

.action-icon-btn {
  width: 32px;
  height: 32px;
  border-radius: 6px;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.action-icon-btn.edit {
  background: #f0f9ff;
  color: #0284c7;
}

.action-icon-btn.edit:hover {
  background: #e0f2fe;
}

.action-icon-btn.delete {
  background: #fef2f2;
  color: #dc2626;
}

.action-icon-btn.delete:hover {
  background: #fee2e2;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #94a3b8;
}

.empty-state svg {
  margin-bottom: 16px;
  opacity: 0.5;
}

.empty-state p {
  font-size: 16px;
  margin-bottom: 20px;
}

.empty-add-btn {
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

.empty-add-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4);
}

.loading-state {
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
  border-top-color: #667eea;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin-bottom: 16px;
}

.loading-state p {
  font-size: 14px;
  color: #64748b;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* Mobile Card Styles */
.video-card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 16px;
  display: flex;
  gap: 12px;
  transition: all 0.2s;
}

.video-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.video-card-thumbnail {
  flex-shrink: 0;
}

.card-thumbnail-img {
  width: 100px;
  height: 56px;
  object-fit: cover;
  border-radius: 8px;
}

.video-card-content {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.card-video-title {
  font-size: 14px;
  font-weight: 600;
  color: #0f172a;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.4;
}

.video-card-meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 12px;
  color: #64748b;
}

.card-channel {
  font-weight: 500;
}

.card-views {
  font-size: 11px;
  color: #94a3b8;
}

.video-card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: auto;
}

.card-date {
  font-size: 11px;
  color: #94a3b8;
}

.card-action-buttons {
  display: flex;
  gap: 8px;
}

.card-action-btn {
  width: 32px;
  height: 32px;
  border-radius: 6px;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.card-action-btn.edit {
  background: #f0f9ff;
  color: #0284c7;
}

.card-action-btn.edit:hover {
  background: #e0f2fe;
}

.card-action-btn.delete {
  background: #fef2f2;
  color: #dc2626;
}

.card-action-btn.delete:hover {
  background: #fee2e2;
}

.empty-state-mobile {
  text-align: center;
  padding: 60px 20px;
  color: #94a3b8;
}

.empty-state-mobile svg {
  margin-bottom: 16px;
  opacity: 0.5;
}

.empty-state-mobile p {
  font-size: 16px;
  margin-bottom: 20px;
}

@media (max-width: 1024px) {
  .desktop-view {
    display: none;
  }
  
  .mobile-view {
    display: block;
  }
  
  .add-btn {
    padding: 10px;
    width: 40px;
    height: 40px;
    justify-content: center;
    border-radius: 50%;
  }
  
  .add-btn-text {
    display: none;
  }
  
  .videos-page {
    padding: 16px;
  }
  
  .page-header {
    margin-bottom: 16px;
  }
  
  .page-title {
    font-size: 22px;
  }
  
  .page-subtitle {
    font-size: 13px;
  }
  
  .search-bar {
    margin-bottom: 16px;
    max-width: 100%;
  }
}

@media (max-width: 768px) {
  .videos-page {
    padding: 12px;
  }
  
  .page-title {
    font-size: 20px;
  }
  
  .card-thumbnail-img {
    width: 80px;
    height: 45px;
  }
  
  .card-video-title {
    font-size: 13px;
  }
}
</style>
