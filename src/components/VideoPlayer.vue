<template>
  <div class="video-player-container" v-if="currentVideo">
    <div class="video-player-wrapper">
      <div class="video-player">
        <iframe
          v-if="embedUrl"
          :src="embedUrl"
          frameborder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen
          class="video-iframe"
          @load="handleVideoLoad"
        ></iframe>
        <div v-else class="video-placeholder">
          <p>Video URL tidak valid</p>
        </div>
      </div>
      <div class="video-info-panel">
        <h1 class="video-title">{{ videoInfo.title || currentVideo.title }}</h1>
        <div class="video-stats">
          <span>
            <Eye :size="14" stroke-width="2" />
            {{ formatViews(videoViews) }} views
          </span>
          <span>{{ formatDate(videoInfo.publishedAt || currentVideo.uploadDate) }}</span>
          <span v-if="videoInfo.durationFormatted">{{ videoInfo.durationFormatted }}</span>
          <span v-else-if="currentVideo.duration">{{ currentVideo.duration }}</span>
        </div>
        <div class="video-actions">
          <button 
            class="action-btn like-btn" 
            :class="{ 'active': userReaction === 'like' }"
            @click="handleLike"
          >
            <ThumbsUp :size="20" stroke-width="2" />
            <span>{{ formatViewCount(videoLikes) }}</span>
            <span class="action-label">Suka</span>
          </button>
          <button 
            class="action-btn dislike-btn" 
            :class="{ 'active': userReaction === 'dislike' }"
            @click="handleDislike"
          >
            <ThumbsDown :size="20" stroke-width="2" />
            <span>{{ formatViewCount(videoDislikes) }}</span>
            <span class="action-label">Tidak Suka</span>
          </button>
          <button class="action-btn" @click="handleShare">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path>
              <polyline points="16 6 12 2 8 6"></polyline>
              <line x1="12" y1="2" x2="12" y2="15"></line>
            </svg>
            <span>Bagikan</span>
          </button>
        </div>
        <div v-if="videoInfo.description" class="video-description">
          <p>{{ videoInfo.description }}</p>
        </div>
        <div class="video-channel-info">
          <img src="/src/assets/bram.png" alt="BRAM Archive" class="channel-avatar" />
          <div class="channel-details">
            <h3>BRAM Archive</h3>
          </div>
        </div>
        
        <!-- Comments Section -->
        <div class="comments-section">
          <h3 class="comments-title">{{ comments.length }} Komentar</h3>
          
          <!-- Comment Form -->
          <div class="comment-form">
            <div v-if="!isLoggedIn" class="comment-login-prompt">
              <p>Silakan login untuk berkomentar</p>
              <button @click="handleLogin" class="login-prompt-btn">Login</button>
            </div>
            <div v-else class="comment-input-wrapper">
              <input
                v-model="newComment"
                type="text"
                class="comment-input"
                placeholder="Tulis komentar..."
                @keyup.enter="submitComment"
              />
              <button 
                @click="submitComment" 
                class="comment-submit-btn"
                :disabled="!newComment.trim() || submittingComment"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13"></line>
                  <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                </svg>
              </button>
            </div>
          </div>
          
          <!-- Comments List -->
          <div class="comments-list">
            <div v-if="loadingComments" class="loading-comments">
              <p>Memuat komentar...</p>
            </div>
            <div v-else-if="comments.length === 0" class="no-comments">
              <p>Belum ada komentar. Jadilah yang pertama berkomentar!</p>
            </div>
            <div v-else>
              <div 
                v-for="comment in comments" 
                :key="comment.id" 
                class="comment-item"
              >
                <div class="comment-avatar">
                  <img 
                    v-if="getCommentPhoto(comment.userId)" 
                    :src="getCommentPhoto(comment.userId)" 
                    :alt="comment.userName || 'User'" 
                    class="comment-avatar-img"
                  />
                  <div v-else class="comment-avatar-placeholder">
                    {{ getInitials(comment.userName) }}
                  </div>
                </div>
                <div class="comment-content">
                  <div class="comment-header">
                    <span class="comment-author">{{ comment.userName || 'Anonymous' }}</span>
                    <span class="comment-date">{{ formatCommentDate(comment.timestamp) }}</span>
                  </div>
                  <p class="comment-text">{{ comment.text }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'
import { ThumbsUp, ThumbsDown, Eye } from 'lucide-vue-next'

export default {
  name: 'VideoPlayer',
  components: {
    ThumbsUp,
    ThumbsDown,
    Eye
  },
  props: {
    currentVideo: {
      type: Object,
      default: null
    }
  },
  data() {
    return {
      videoInfo: {},
      loadingVideoInfo: false,
      videoViews: 0,
      videoLikes: 0,
      videoDislikes: 0,
      userReaction: null, // 'like' or 'dislike' or null
      comments: [],
      newComment: '',
      submittingComment: false,
      loadingComments: false,
      viewIncremented: false,
      isLoggedIn: false,
      userProfiles: {} // Cache for user profile photos
    }
  },
  computed: {
    embedUrl() {
      if (!this.currentVideo) return ''
      
      const videoUrl = this.currentVideo.videoUrl || this.currentVideo.videoId
      if (!videoUrl) return ''
      
      // Get autoplay setting from localStorage
      const autoplayEnabled = localStorage.getItem('autoplay') === 'true'
      const autoplayParam = autoplayEnabled ? '?autoplay=1' : ''
      
      // Handle YouTube URLs
      if (videoUrl.includes('youtube.com/watch?v=')) {
        const videoId = videoUrl.split('v=')[1]?.split('&')[0]
        return `https://www.youtube.com/embed/${videoId}${autoplayParam}`
      }
      
      // Handle YouTube short URLs
      if (videoUrl.includes('youtu.be/')) {
        const videoId = videoUrl.split('youtu.be/')[1]?.split('?')[0]
        return `https://www.youtube.com/embed/${videoId}${autoplayParam}`
      }
      
      // Handle direct YouTube embed URLs
      if (videoUrl.includes('youtube.com/embed/')) {
        return autoplayEnabled ? `${videoUrl}${videoUrl.includes('?') ? '&' : '?'}autoplay=1` : videoUrl
      }
      
      // Handle direct video ID
      if (videoUrl && !videoUrl.includes('http')) {
        return `https://www.youtube.com/embed/${videoUrl}${autoplayParam}`
      }
      
      return videoUrl
    },
    videoId() {
      if (!this.currentVideo) return null
      
      const videoUrl = this.currentVideo.videoUrl || this.currentVideo.videoId
      if (!videoUrl) return null
      
      // Extract YouTube video ID
      const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/
      const match = videoUrl.match(regExp)
      
      if (match && match[2] && match[2].length === 11) {
        return match[2]
      }
      
      // If it's a direct video ID
      if (videoUrl && !videoUrl.includes('http') && videoUrl.length === 11) {
        return videoUrl
      }
      
      return null
    },
    currentVideoId() {
      if (!this.currentVideo) return null
      return this.currentVideo.id || this.currentVideo.videoId
    }
  },
  watch: {
    currentVideo: {
      immediate: true,
      handler(newVideo) {
        if (newVideo && this.videoId) {
          this.fetchVideoInfo()
          this.loadVideoData()
          this.checkLoginStatus()
        } else {
          this.videoInfo = {}
          this.videoViews = 0
          this.videoLikes = 0
          this.videoDislikes = 0
          this.userReaction = null
          this.comments = []
        }
      }
    }
  },
  mounted() {
    this.checkLoginStatus()
    // Listen for login/logout events
    window.addEventListener('storage', this.handleStorageChange)
    window.addEventListener('chatbot-login', this.checkLoginStatus)
    window.addEventListener('chatbot-logout', this.checkLoginStatus)
  },
  beforeUnmount() {
    window.removeEventListener('storage', this.handleStorageChange)
    window.removeEventListener('chatbot-login', this.checkLoginStatus)
    window.removeEventListener('chatbot-logout', this.checkLoginStatus)
  },
  methods: {
    async loadVideoData() {
      if (!this.currentVideoId) return
      
      // Load views, likes/dislikes, and comments
      await Promise.all([
        this.loadViews(),
        this.loadReactions(),
        this.loadComments()
      ])
    },
    checkLoginStatus() {
      const token = localStorage.getItem('chatbot_token')
      const userDetails = localStorage.getItem('chatbot_user_details')
      this.isLoggedIn = !!(token && userDetails)
    },
    handleStorageChange(e) {
      if (e.key === 'chatbot_token' || e.key === 'chatbot_user_details' || e.key === null) {
        this.checkLoginStatus()
      }
    },
    handleLogin() {
      // Emit event to parent to show login modal
      this.$emit('login')
      // Or trigger chatbot login if available
      const event = new CustomEvent('open-login')
      window.dispatchEvent(event)
    },
    async loadViews() {
      if (!this.currentVideoId) return
      
      try {
        const apiUrl = this.getApiUrl()
        const response = await axios.get(`${apiUrl}/api/videos/${this.currentVideoId}/views`)
        if (response.data && response.data.success) {
          this.videoViews = response.data.views || 0
        }
      } catch (error) {
        console.error('Error loading views:', error)
        this.videoViews = 0
      }
    },
    async incrementViews() {
      if (!this.currentVideoId || this.viewIncremented) return
      
      try {
        const apiUrl = this.getApiUrl()
        const response = await axios.post(`${apiUrl}/api/videos/${this.currentVideoId}/views`)
        if (response.data && response.data.success) {
          this.viewIncremented = true
          this.videoViews = response.data.views || this.videoViews + 1
          // Emit event to parent to refresh views in list
          this.$emit('views-updated', this.currentVideoId)
        }
      } catch (error) {
        console.error('Error incrementing views:', error)
      }
    },
    handleVideoLoad() {
      // Increment views when video starts loading
      this.incrementViews()
    },
    async loadComments() {
      if (!this.currentVideoId) return
      
      this.loadingComments = true
      try {
        const apiUrl = this.getApiUrl()
        const response = await axios.get(`${apiUrl}/api/videos/${this.currentVideoId}/comments`)
        if (response.data && response.data.success) {
          this.comments = response.data.comments || []
          // Sort by timestamp (newest first)
          this.comments.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0))
          
          // Load profile photos for all comment authors
          const userIds = [...new Set(this.comments.map(c => c.userId).filter(Boolean))]
          userIds.forEach(userId => {
            if (!this.userProfiles[userId]) {
              this.loadUserPhoto(userId)
            }
          })
        } else {
          // If no response, keep empty array but still show comments section
          this.comments = []
        }
      } catch (error) {
        console.error('Error loading comments:', error)
        // Even on error, show comments section (empty state)
        this.comments = []
      } finally {
        this.loadingComments = false
      }
    },
    async submitComment() {
      if (!this.isLoggedIn) {
        this.handleLogin()
        return
      }
      
      if (!this.newComment.trim() || !this.currentVideoId || this.submittingComment) return
      
      const userName = this.getUserName()
      const commentText = this.newComment.trim()
      
      this.submittingComment = true
      try {
        const apiUrl = this.getApiUrl()
        const userId = this.getUserId()
        const response = await axios.post(`${apiUrl}/api/videos/${this.currentVideoId}/comments`, {
          text: commentText,
          userName: userName,
          userId: userId || null
        })
        
        if (response.data && response.data.success) {
          // Add new comment to list
          const newComment = {
            id: response.data.commentId,
            text: commentText,
            userName: userName,
            userId: userId || null,
            timestamp: Date.now()
          }
          this.comments.unshift(newComment)
          
          // Load current user's photo if available
          if (userId) {
            this.loadUserPhoto(userId)
          }
          this.newComment = ''
        }
      } catch (error) {
        console.error('Error submitting comment:', error)
        alert('Gagal mengirim komentar. Silakan coba lagi.')
      } finally {
        this.submittingComment = false
      }
    },
    async loadReactions() {
      if (!this.currentVideoId) return
      
      try {
        const apiUrl = this.getApiUrl()
        const userId = this.getUserId()
        const url = userId 
          ? `${apiUrl}/api/videos/${this.currentVideoId}/reactions?userId=${userId}`
          : `${apiUrl}/api/videos/${this.currentVideoId}/reactions`
        
        const response = await axios.get(url)
        if (response.data && response.data.success) {
          this.videoLikes = response.data.likes || 0
          this.videoDislikes = response.data.dislikes || 0
          this.userReaction = response.data.userReaction || null
        } else {
          // If no response or error, set defaults but still show buttons
          this.videoLikes = this.videoLikes || 0
          this.videoDislikes = this.videoDislikes || 0
        }
      } catch (error) {
        console.error('Error loading reactions:', error)
        // Even on error, show buttons with default values (0)
        this.videoLikes = this.videoLikes || 0
        this.videoDislikes = this.videoDislikes || 0
        this.userReaction = null
      }
    },
    getUserId() {
      // Get user ID from localStorage (from chatbot login)
      const userDetails = localStorage.getItem('chatbot_user_details')
      if (userDetails) {
        try {
          const user = JSON.parse(userDetails)
          return user.Nik || user.nik || user.id || null
        } catch (e) {
          return null
        }
      }
      return null
    },
    async handleLike() {
      if (!this.currentVideoId) return
      
      if (!this.isLoggedIn) {
        this.handleLogin()
        return
      }
      
      const userId = this.getUserId()
      if (!userId) {
        alert('User ID tidak ditemukan. Silakan login ulang.')
        return
      }
      
      try {
        const apiUrl = this.getApiUrl()
        const response = await axios.post(`${apiUrl}/api/videos/${this.currentVideoId}/reactions`, {
          reaction: this.userReaction === 'like' ? null : 'like',
          userId: userId
        })
        
        if (response.data && response.data.success) {
          this.videoLikes = response.data.likes || 0
          this.videoDislikes = response.data.dislikes || 0
          this.userReaction = response.data.userReaction || null
        }
      } catch (error) {
        console.error('Error handling like:', error)
        alert('Gagal menyukai video. Silakan coba lagi.')
      }
    },
    async handleDislike() {
      if (!this.currentVideoId) return
      
      if (!this.isLoggedIn) {
        this.handleLogin()
        return
      }
      
      const userId = this.getUserId()
      if (!userId) {
        alert('User ID tidak ditemukan. Silakan login ulang.')
        return
      }
      
      try {
        const apiUrl = this.getApiUrl()
        const response = await axios.post(`${apiUrl}/api/videos/${this.currentVideoId}/reactions`, {
          reaction: this.userReaction === 'dislike' ? null : 'dislike',
          userId: userId
        })
        
        if (response.data && response.data.success) {
          this.videoLikes = response.data.likes || 0
          this.videoDislikes = response.data.dislikes || 0
          this.userReaction = response.data.userReaction || null
        }
      } catch (error) {
        console.error('Error handling dislike:', error)
        alert('Gagal tidak menyukai video. Silakan coba lagi.')
      }
    },
    handleShare() {
      const videoUrl = window.location.href
      
      // Try to use Web Share API if available
      if (navigator.share) {
        navigator.share({
          title: this.videoInfo.title || this.currentVideo.title,
          text: 'Tonton video ini!',
          url: videoUrl
        }).catch(err => {
          console.log('Error sharing:', err)
          this.copyToClipboard(videoUrl)
        })
      } else {
        // Fallback: copy to clipboard
        this.copyToClipboard(videoUrl)
      }
    },
    copyToClipboard(text) {
      navigator.clipboard.writeText(text).then(() => {
        alert('Link video berhasil disalin ke clipboard!')
      }).catch(err => {
        console.error('Error copying to clipboard:', err)
        // Fallback for older browsers
        const textarea = document.createElement('textarea')
        textarea.value = text
        document.body.appendChild(textarea)
        textarea.select()
        document.execCommand('copy')
        document.body.removeChild(textarea)
        alert('Link video berhasil disalin ke clipboard!')
      })
    },
    getUserName() {
      // Try to get user name from localStorage (from chatbot login)
      const userDetails = localStorage.getItem('chatbot_user_details')
      if (userDetails) {
        try {
          const user = JSON.parse(userDetails)
          return user.NamaLengkap || user.Name || 'Anonymous'
        } catch (e) {
          return 'Anonymous'
        }
      }
      return 'Anonymous'
    },
    getInitials(name) {
      if (!name || name === 'Anonymous') return 'A'
      const names = name.split(' ')
      if (names.length >= 2) {
        return (names[0][0] + names[1][0]).toUpperCase()
      }
      return name[0].toUpperCase()
    },
    getCommentPhoto(userId) {
      if (!userId) return null
      const profile = this.userProfiles[userId]
      if (!profile) return null
      return profile.photoBase64 
        ? `data:${profile.photoType || 'image/jpeg'};base64,${profile.photoBase64}`
        : profile.photoURL || null
    },
    async loadUserPhoto(userId) {
      if (!userId || this.userProfiles[userId]) return // Already loaded
      
      try {
        const apiUrl = this.getApiUrl()
        const response = await axios.get(`${apiUrl}/api/profile/${userId}`)
        
        if (response.data && response.data.success && response.data.data) {
          const profileData = response.data.data
          
          // Cache profile photo
          this.userProfiles[userId] = {
            photoURL: profileData.photoURL || null,
            photoBase64: profileData.photoBase64 || null,
            photoType: profileData.photoType || null
          }
        }
      } catch (error) {
        // Silently fail - user might not have profile photo
        console.warn(`Could not load photo for user ${userId}:`, error)
      }
    },
    async fetchVideoInfo() {
      if (!this.videoId) return
      
      this.loadingVideoInfo = true
      
      try {
        const apiUrl = this.getApiUrl()
        const response = await fetch(`${apiUrl}/youtube/video-info?videoId=${this.videoId}`, {
          headers: {
            'Accept': 'application/json'
          }
        })
        
        if (response.ok) {
          const data = await response.json()
          if (data && data.success !== false) {
            this.videoInfo = data
          }
        }
      } catch (error) {
        console.error('Error fetching video info:', error)
      } finally {
        this.loadingVideoInfo = false
      }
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
    },
    formatCommentDate(timestamp) {
      if (!timestamp) return ''
      
      try {
        const date = new Date(timestamp)
        const now = new Date()
        const diff = now - date
        const minutes = Math.floor(diff / 60000)
        const hours = Math.floor(diff / 3600000)
        const days = Math.floor(diff / 86400000)
        
        if (minutes < 1) return 'Baru saja'
        if (minutes < 60) return `${minutes} menit yang lalu`
        if (hours < 24) return `${hours} jam yang lalu`
        if (days < 7) return `${days} hari yang lalu`
        
        // Format: DD MMM YYYY
        const year = date.getFullYear()
        const month = date.toLocaleString('id-ID', { month: 'short' })
        const day = date.getDate()
        
        return `${day} ${month} ${year}`
      } catch (error) {
        return ''
      }
    },
    formatViewCount(count) {
      if (!count) return ''
      
      if (count >= 1000000) {
        return `${(count / 1000000).toFixed(1)}M`
      } else if (count >= 1000) {
        return `${(count / 1000).toFixed(1)}K`
      } else {
        return count.toString()
      }
    },
    formatViews(count) {
      if (count >= 1000000) {
        return `${(count / 1000000).toFixed(1)}M`
      } else if (count >= 1000) {
        return `${(count / 1000).toFixed(1)}K`
      }
      return count || 0
    },
    getApiUrl() {
      // Website backend - untuk YouTube API
      let apiUrl = import.meta.env.VITE_WEBSITE_API_URL || import.meta.env.VITE_API_URL
      if (!apiUrl) {
        const hostname = window.location.hostname
        if (hostname === 'localhost' || hostname === '127.0.0.1') {
          apiUrl = 'http://localhost:2700'
        } else {
          apiUrl = 'https://archive.4yuu.xyz'
        }
      }
      return apiUrl
    }
  }
}
</script>

<style scoped>
.video-player-container {
  width: 100%;
  margin-bottom: 24px;
}

.video-player-wrapper {
  max-width: 900px;
  margin: 0 auto;
  padding: 24px;
}

.video-player {
  position: relative;
  width: 100%;
  padding-bottom: 40%;
  background: #000;
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 16px;
}

.video-iframe {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border: none;
}

.video-placeholder {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: #fff;
  font-size: 18px;
}

.video-info-panel {
  padding: 16px 0;
}

.video-title {
  font-size: 20px;
  font-weight: 600;
  color: #0f0f0f;
  margin-bottom: 12px;
  line-height: 1.4;
}

.video-stats {
  display: flex;
  gap: 16px;
  font-size: 14px;
  color: #606060;
  margin-bottom: 16px;
}

.video-stats span {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.video-stats span svg {
  flex-shrink: 0;
}

.video-actions {
  display: flex;
  gap: 8px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e5e5e5;
  margin-bottom: 16px;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 16px;
  background: #f0f0f0;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  color: #0f0f0f;
  transition: all 0.2s;
}

.action-btn:hover {
  background: #e0e0e0;
}

.action-btn.active {
  background: #dbeafe;
  color: #3b82f6;
}

.action-btn.active svg {
  color: #3b82f6;
}

.dislike-btn.active {
  background: #fee2e2;
  color: #ef4444;
}

.dislike-btn.active svg {
  color: #ef4444;
}

.action-btn svg {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
}

.action-label {
  margin-left: 4px;
}

.video-channel-info {
  display: flex;
  align-items: center;
  gap: 16px;
  padding-top: 16px;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e5e5e5;
}

.channel-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
  background: #f0f0f0;
}

.channel-details {
  flex: 1;
}

.channel-details h3 {
  font-size: 16px;
  font-weight: 600;
  color: #0f0f0f;
  margin: 0;
}

.video-description {
  margin: 16px 0;
  padding: 16px;
  background: #f9f9f9;
  border-radius: 8px;
  max-height: 200px;
  overflow-y: auto;
}

.video-description p {
  font-size: 14px;
  color: #606060;
  line-height: 1.6;
  white-space: pre-wrap;
  margin: 0;
}

/* Comments Section */
.comments-section {
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid #e5e5e5;
}

.comments-title {
  font-size: 18px;
  font-weight: 600;
  color: #0f0f0f;
  margin-bottom: 16px;
}

.comment-form {
  margin-bottom: 24px;
}

.comment-input-wrapper {
  display: flex;
  gap: 8px;
  align-items: center;
}

.comment-input {
  flex: 1;
  padding: 12px 16px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
}

.comment-input:focus {
  border-color: #3b82f6;
}

.comment-submit-btn {
  padding: 12px 16px;
  background: #3b82f6;
  color: #fff;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s;
}

.comment-submit-btn:hover:not(:disabled) {
  background: #2563eb;
}

.comment-submit-btn:disabled {
  background: #d1d5db;
  cursor: not-allowed;
}

.comment-login-prompt {
  padding: 16px;
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  text-align: center;
  margin-bottom: 16px;
}

.comment-login-prompt p {
  margin: 0 0 12px 0;
  color: #64748b;
  font-size: 14px;
}

.login-prompt-btn {
  padding: 8px 20px;
  background: #3b82f6;
  color: #fff;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
}

.login-prompt-btn:hover {
  background: #2563eb;
}

.comments-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.loading-comments,
.no-comments {
  text-align: center;
  padding: 24px;
  color: #64748b;
  font-size: 14px;
}

.comment-item {
  display: flex;
  gap: 12px;
  padding: 12px 0;
}

.comment-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  flex-shrink: 0;
  overflow: hidden;
}

.comment-avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 50%;
  display: block;
}

.comment-avatar-placeholder {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 14px;
}

.comment-content {
  flex: 1;
  min-width: 0;
}

.comment-header {
  display: flex;
  gap: 8px;
  align-items: center;
  margin-bottom: 4px;
}

.comment-author {
  font-weight: 600;
  font-size: 14px;
  color: #0f0f0f;
}

.comment-date {
  font-size: 12px;
  color: #64748b;
}

.comment-text {
  font-size: 14px;
  color: #374151;
  line-height: 1.5;
  margin: 0;
  word-wrap: break-word;
}

@media (max-width: 768px) {
  .video-player-wrapper {
    padding: 16px;
  }
  
  .video-player {
    padding-bottom: 50%;
  }
  
  .video-title {
    font-size: 18px;
  }
  
  .video-actions {
    flex-wrap: wrap;
  }
  
  .action-btn {
    flex: 1;
    min-width: 120px;
    justify-content: center;
  }
}
</style>
