<template>
  <div class="modal-overlay" @click="closeModal">
    <div class="modal-content" @click.stop>
      <div class="modal-header">
        <h3>{{ isEdit ? 'Edit Video' : 'Tambah Video' }}</h3>
        <button @click="closeModal" class="modal-close-btn">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
      
      <form @submit.prevent.stop="handleSubmit" class="modal-form" novalidate>
        <div class="form-group">
          <label>Title *</label>
          <input
            v-model="formData.title"
            type="text"
            class="form-input"
            placeholder="Masukkan judul video"
            required
          />
        </div>
        
        <div class="form-group">
          <label>Video URL (YouTube) *</label>
          <div class="input-with-button">
            <input
              v-model="formData.videoUrl"
              type="url"
              class="form-input"
              placeholder="https://www.youtube.com/watch?v=..."
              required
              @blur="handleVideoUrlBlur"
              @input="handleVideoUrlInput"
            />
            <button 
              type="button" 
              @click="fetchVideoInfo" 
              class="fetch-btn"
              :disabled="loadingVideoInfo || !formData.videoUrl"
              title="Ambil info video dari YouTube"
            >
              <svg v-if="loadingVideoInfo" class="spinner" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 12a9 9 0 1 1-6.219-8.56"></path>
              </svg>
              <svg v-else xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 12a9 9 0 1 1-6.219-8.56"></path>
                <path d="M12 3v12"></path>
              </svg>
            </button>
          </div>
          <small class="form-hint">Masukkan link YouTube video, lalu klik tombol untuk mengambil info</small>
        </div>
        
        <div class="form-group">
          <label>Thumbnail URL</label>
          <input
            v-model="formData.thumbnail"
            type="url"
            class="form-input"
            placeholder="https://img.youtube.com/vi/VIDEO_ID/maxresdefault.jpg"
          />
          <small class="form-hint">URL thumbnail (optional, akan otomatis di-generate dari YouTube)</small>
        </div>
        
        <!-- Channel Name - Hidden in add mode -->
        <div v-if="isEdit" class="form-group">
          <label>Channel Name *</label>
          <input
            :value="'Bram Archive'"
            type="text"
            class="form-input"
            placeholder="Bram Archive"
            required
            readonly
            disabled
            style="background-color: #f5f5f5; cursor: not-allowed;"
          />
          <small class="form-hint">Default: Bram Archive (tidak bisa diubah)</small>
        </div>
        
        <!-- Channel Avatar - Hidden in add mode -->
        <div v-if="isEdit" class="form-group">
          <label>Channel Avatar</label>
          <div class="avatar-preview-wrapper">
            <img 
              :src="bramAvatar" 
              alt="Channel Avatar" 
              class="avatar-preview"
            />
            <input
              type="text"
              class="form-input"
              value="Default: bram.png (tidak bisa diubah)"
              readonly
              disabled
              style="background-color: #f5f5f5; cursor: not-allowed;"
            />
          </div>
          <small class="form-hint">Menggunakan avatar default: bram.png</small>
        </div>
        
        <!-- Duration - Hidden in add mode -->
        <div v-if="isEdit" class="form-group">
          <label>Duration</label>
          <div class="duration-input-wrapper">
            <input
              v-model="formData.duration"
              type="text"
              class="form-input"
              placeholder="10:30"
              :disabled="loadingVideoInfo"
            />
            <span v-if="loadingVideoInfo" class="duration-loading-hint">Memuat durasi...</span>
            <span v-else-if="!formData.duration" class="duration-hint">Durasi akan otomatis terisi setelah mengambil info video</span>
          </div>
        </div>
        
        <div v-if="errorMessage" class="error-message">
          {{ errorMessage }}
        </div>
        
        <div class="modal-actions">
          <button type="button" @click="closeModal" class="btn-cancel">
            Batal
          </button>
          <button type="submit" class="btn-submit" :disabled="submitting || isProcessing">
            <span v-if="submitting || isProcessing">Menyimpan...</span>
            <span v-else>{{ isEdit ? 'Update' : 'Simpan' }}</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script>
import bramAvatar from '@/assets/bram.png'

export default {
  name: 'VideoUploadModal',
  props: {
    isEdit: {
      type: Boolean,
      default: false
    },
    video: {
      type: Object,
      default: null
    }
  },
  data() {
    return {
      bramAvatar: bramAvatar,
      formData: {
        title: '',
        videoUrl: '',
        thumbnail: '',
        channelName: 'Bram Archive',
        channelAvatar: bramAvatar,
        duration: ''
      },
      submitting: false,
      isProcessing: false,
      errorMessage: '',
      loadingVideoInfo: false,
      videoUrlTimeout: null
    }
  },
  watch: {
    video: {
      immediate: true,
      handler(newVideo) {
        if (newVideo) {
          this.formData = {
            title: newVideo.title || '',
            videoUrl: newVideo.videoUrl || '',
            thumbnail: newVideo.thumbnail || '',
            channelName: 'Bram Archive', // Always use default
            channelAvatar: this.bramAvatar, // Always use default
            duration: newVideo.duration || ''
          }
        } else {
          this.resetForm()
        }
      }
    }
  },
  methods: {
    resetForm() {
      this.formData = {
        title: '',
        videoUrl: '',
        thumbnail: '',
        channelName: 'Bram Archive', // Always use default
        channelAvatar: this.bramAvatar, // Always use default
        duration: ''
      }
      this.errorMessage = ''
      this.submitting = false
      this.isProcessing = false
    },
    closeModal() {
      this.$emit('close')
    },
    async handleSubmit(event) {
      // Prevent double submit
      if (event) {
        event.preventDefault()
        event.stopPropagation()
      }
      
      // Check if already processing
      if (this.isProcessing || this.submitting) {
        console.warn('Submit already in progress, ignoring duplicate submit')
        return
      }
      
      this.errorMessage = ''
      this.submitting = true
      this.isProcessing = true
      
      try {
        // Validate required fields
        const title = this.formData.title?.trim() || ''
        const videoUrl = this.formData.videoUrl?.trim() || ''
        
        if (!title) {
          this.errorMessage = 'Title harus diisi'
          this.submitting = false
          this.isProcessing = false
          return
        }
        
        if (!videoUrl) {
          this.errorMessage = 'Video URL harus diisi'
          this.submitting = false
          this.isProcessing = false
          return
        }
        
        // Validate YouTube URL format
        const videoId = this.extractYouTubeId(videoUrl)
        if (!videoId) {
          this.errorMessage = 'Video URL tidak valid. Pastikan URL YouTube valid.'
          this.submitting = false
          this.isProcessing = false
          return
        }
        
        // If duration is not set, try to fetch it before submitting
        if (!this.formData.duration || this.formData.duration.trim() === '') {
          console.log('Duration not set, fetching before submit...')
          try {
            await this.fetchVideoDuration(videoId)
          } catch (err) {
            console.warn('Could not fetch duration before submit:', err)
            // Continue with submission even if duration fetch fails
          }
        }
        
        // Generate thumbnail from YouTube URL if not provided
        let thumbnail = this.formData.thumbnail?.trim() || ''
        if (!thumbnail) {
            thumbnail = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`
          }
        
        // Always use default values for channel
        const channelName = 'Bram Archive'
        // Use default avatar - convert imported asset to string path if needed
        let channelAvatar = '/src/assets/bram.png'
        if (this.bramAvatar && typeof this.bramAvatar === 'string') {
          channelAvatar = this.bramAvatar
        } else if (this.bramAvatar && this.bramAvatar.default) {
          channelAvatar = this.bramAvatar.default
        }
        
        // Prepare video data with all required fields - ensure all are present
        const videoData = {
          title: title.trim(),
          videoUrl: videoUrl.trim(),
          thumbnail: thumbnail.trim(),
          channelName: channelName.trim(),
          channelAvatar: channelAvatar,
          duration: (this.formData.duration?.trim() || '').trim()
        }
        
        // Ensure channelName is always set before validation
        if (!videoData.channelName || String(videoData.channelName).trim() === '') {
          videoData.channelName = 'Bram Archive'
        }
        
        // Validate title
        if (!videoData.title || String(videoData.title).trim() === '') {
          this.errorMessage = 'Title harus diisi. Mohon isi field Title.'
          this.submitting = false
          this.isProcessing = false
          return
        }
        
        // Validate videoUrl
        if (!videoData.videoUrl || String(videoData.videoUrl).trim() === '') {
          this.errorMessage = 'Video URL harus diisi. Mohon isi field Video URL.'
          this.submitting = false
          this.isProcessing = false
          return
        }
        
        // Ensure channelName is set (should already be set above)
        if (!videoData.channelName || String(videoData.channelName).trim() === '') {
          videoData.channelName = 'Bram Archive'
        }
        
        // Debug log
        console.log('Submitting video data from modal:', videoData)
        console.log('All fields check:', {
          title: !!videoData.title && String(videoData.title).trim() !== '',
          videoUrl: !!videoData.videoUrl && String(videoData.videoUrl).trim() !== '',
          channelName: !!videoData.channelName && String(videoData.channelName).trim() !== '',
          values: {
            title: videoData.title,
            videoUrl: videoData.videoUrl,
            channelName: videoData.channelName
          }
        })
        
        // Final check - ensure all data is present before emitting
        // Make absolutely sure all fields are strings and trimmed
        const finalVideoData = {
          title: String(videoData.title || '').trim(),
          videoUrl: String(videoData.videoUrl || '').trim(),
          thumbnail: String(videoData.thumbnail || '').trim(),
          channelName: String(videoData.channelName || 'Bram Archive').trim(),
          channelAvatar: String(videoData.channelAvatar || '/src/assets/bram.png'),
          duration: String(videoData.duration || '').trim()
        }
        
        // Final validation - must have all required fields
        if (!finalVideoData.title || finalVideoData.title === '') {
          this.errorMessage = 'Title harus diisi'
          this.submitting = false
          this.isProcessing = false
          return
        }
        
        if (!finalVideoData.videoUrl || finalVideoData.videoUrl === '') {
          this.errorMessage = 'Video URL harus diisi'
          this.submitting = false
          this.isProcessing = false
          return
        }
        
        // Ensure channelName is always set
        if (!finalVideoData.channelName || finalVideoData.channelName === '') {
          finalVideoData.channelName = 'Bram Archive'
        }
        
        console.log('Emitting video data (final check):', finalVideoData)
        console.log('Field validation:', {
          hasTitle: !!finalVideoData.title && finalVideoData.title !== '',
          hasVideoUrl: !!finalVideoData.videoUrl && finalVideoData.videoUrl !== '',
          hasChannelName: !!finalVideoData.channelName && finalVideoData.channelName !== ''
        })
        
        if (this.isEdit && this.video) {
          this.$emit('update', { ...finalVideoData, id: this.video.id })
        } else {
          this.$emit('submit', finalVideoData)
        }
        
        // Only close if no error
        // Reset flags after successful emit
        this.submitting = false
        this.isProcessing = false
        this.closeModal()
      } catch (error) {
        console.error('Error in handleSubmit:', error)
        this.errorMessage = error.message || 'Terjadi kesalahan saat menyimpan video'
        this.submitting = false
        this.isProcessing = false
      }
    },
    extractYouTubeId(url) {
      if (!url) return null
      
      const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/
      const match = url.match(regExp)
      return (match && match[2].length === 11) ? match[2] : null
    },
    handleVideoUrlInput() {
      // Clear existing timeout
      if (this.videoUrlTimeout) {
        clearTimeout(this.videoUrlTimeout)
      }
      
      // Auto-fetch after user stops typing (1 second delay)
      const videoId = this.extractYouTubeId(this.formData.videoUrl)
      if (videoId) {
        this.videoUrlTimeout = setTimeout(() => {
          this.fetchVideoInfo()
        }, 1000)
      }
    },
    handleVideoUrlBlur() {
      // Clear timeout on blur and fetch immediately
      if (this.videoUrlTimeout) {
        clearTimeout(this.videoUrlTimeout)
        this.videoUrlTimeout = null
      }
      
      // Fetch immediately on blur
      const videoId = this.extractYouTubeId(this.formData.videoUrl)
      if (videoId) {
        this.fetchVideoInfo()
      }
    },
    async fetchVideoInfo() {
      if (!this.formData.videoUrl) return
      
      const videoId = this.extractYouTubeId(this.formData.videoUrl)
      if (!videoId) {
        this.errorMessage = 'URL YouTube tidak valid'
        return
      }
      
      this.loadingVideoInfo = true
      this.errorMessage = ''
      
      try {
        // Fetch video info using YouTube oEmbed API (for title)
        const oEmbedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(this.formData.videoUrl)}&format=json`
        const oEmbedResponse = await fetch(oEmbedUrl)
        
        if (!oEmbedResponse.ok) {
          throw new Error('Gagal mengambil info video dari YouTube')
        }
        
        const oEmbedData = await oEmbedResponse.json()
        
        // Auto-fill title if empty
        if (!this.formData.title && oEmbedData.title) {
          this.formData.title = oEmbedData.title
        }
        
        // Auto-generate thumbnail
        if (!this.formData.thumbnail) {
          this.formData.thumbnail = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`
        }
        
        // Fetch duration and wait for it to complete
        // This ensures duration is available before form submission
        await this.fetchVideoDuration(videoId).catch(err => {
          console.error('Error fetching duration:', err)
        })
        
      } catch (error) {
        console.error('Error fetching video info:', error)
        this.errorMessage = 'Gagal mengambil info video. Pastikan URL YouTube valid.'
        
        // Still generate thumbnail even if other info fails
        const videoId = this.extractYouTubeId(this.formData.videoUrl)
        if (videoId && !this.formData.thumbnail) {
          this.formData.thumbnail = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`
        }
      } finally {
        this.loadingVideoInfo = false
      }
    },
    async fetchVideoDuration(videoId) {
      if (!videoId) {
        console.warn('No video ID provided for duration fetch')
        return
      }
      
      console.log('Fetching duration for video ID:', videoId)
      
      try {
        const apiUrl = this.getApiUrl()
        
        // Try method 1: Backend API /youtube/duration/:videoId
        try {
          console.log('Trying backend API:', `${apiUrl}/youtube/duration/${videoId}`)
          const response = await fetch(`${apiUrl}/youtube/duration/${videoId}`, {
            method: 'GET',
            headers: {
              'Accept': 'application/json'
            }
          })
          
          console.log('Duration API response status:', response.status)
          
          if (response.ok) {
            const data = await response.json()
            console.log('Duration API response data:', data)
            
            if (data && data.success !== false) {
              // Prioritize durationFormatted if available (already formatted)
              if (data.durationFormatted && typeof data.durationFormatted === 'string' && data.durationFormatted.includes(':')) {
                this.formData.duration = data.durationFormatted
                console.log('Duration set (from durationFormatted):', this.formData.duration)
                return
              }
              
              // Check for duration in various response formats
              const duration = data.duration || data.data?.duration || data.contentDetails?.duration || data.durationISO
              
              console.log('Extracted duration:', duration)
              
              if (duration) {
                // If duration is already formatted (MM:SS or HH:MM:SS)
                if (typeof duration === 'string' && duration.includes(':')) {
                  this.formData.duration = duration
                  console.log('Duration set (from formatted string):', this.formData.duration)
                  return
                }
                // If duration is already in seconds (number)
                else if (typeof duration === 'number') {
                  this.formData.duration = this.formatDuration(duration)
                  console.log('Duration set (from seconds):', this.formData.duration)
                  return
                }
                // If duration is in ISO 8601 format (PT4M13S)
                else if (typeof duration === 'string' && duration.startsWith('PT')) {
                  const seconds = this.parseISO8601Duration(duration)
                  if (seconds) {
                    this.formData.duration = this.formatDuration(seconds)
                    console.log('Duration set (from ISO8601):', this.formData.duration)
                    return
                  }
                }
              }
            }
          } else {
            const errorText = await response.text()
            console.warn('Duration API returned non-OK status:', response.status, errorText)
          }
        } catch (backendError) {
          console.warn('Backend API /youtube/duration error:', backendError)
        }
        
        // Try method 2: Backend video-info endpoint
        console.log('Trying video-info endpoint...')
        await this.fetchDurationFromPage(videoId)
        
      } catch (error) {
        console.error('Error fetching duration:', error)
        // Show error message to user
        if (!this.errorMessage) {
          this.errorMessage = 'Durasi tidak dapat diambil otomatis. Silakan isi manual.'
        }
      }
    },
    async fetchDurationFromPage(videoId) {
      if (!videoId) return
      
      const apiUrl = this.getApiUrl()
      
      try {
        // Try POST to backend to fetch video info
        try {
          const response = await fetch(`${apiUrl}/youtube/video-info`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json'
            },
            body: JSON.stringify({ videoId: videoId, url: `https://www.youtube.com/watch?v=${videoId}` })
          })
          
          if (response.ok) {
            const data = await response.json()
            
            // Try multiple response formats
            let duration = null
            
            if (data.success !== false) {
              // Prioritize durationFormatted if available (already formatted)
              if (data.durationFormatted && typeof data.durationFormatted === 'string' && data.durationFormatted.includes(':')) {
                this.formData.duration = data.durationFormatted
                console.log('Duration set (from durationFormatted POST):', this.formData.duration)
                return
              }
              
              // Direct duration property
              if (data.duration) {
                duration = data.duration
              }
              // Nested in data object
              else if (data.data && data.data.duration) {
                duration = data.data.duration
              }
              // In contentDetails (YouTube API format)
              else if (data.contentDetails && data.contentDetails.duration) {
                duration = data.contentDetails.duration
              }
              // In items array (YouTube API format)
              else if (data.items && data.items.length > 0 && data.items[0].contentDetails) {
                duration = data.items[0].contentDetails.duration
              }
            }
            
            if (duration) {
              // If duration is already formatted (MM:SS or HH:MM:SS)
              if (typeof duration === 'string' && duration.includes(':')) {
                this.formData.duration = duration
                console.log('Duration set (from formatted string POST):', this.formData.duration)
                return
              }
              // If duration is already in seconds (number)
              else if (typeof duration === 'number') {
                this.formData.duration = this.formatDuration(duration)
                console.log('Duration set (from seconds POST):', this.formData.duration)
                return
              }
              // If duration is in ISO 8601 format (PT4M13S)
              else if (typeof duration === 'string' && duration.startsWith('PT')) {
                const seconds = this.parseISO8601Duration(duration)
                if (seconds) {
                  this.formData.duration = this.formatDuration(seconds)
                  console.log('Duration set (from ISO8601 POST):', this.formData.duration)
                  return
                }
              }
            }
          }
        } catch (postError) {
          console.warn('POST method tidak tersedia, mencoba GET dengan query params')
          
          // Try GET with query params
          try {
            const getResponse = await fetch(`${apiUrl}/youtube/video-info?videoId=${videoId}`, {
              headers: {
                'Accept': 'application/json'
              }
            })
            
            if (getResponse.ok) {
              const getData = await getResponse.json()
              
              // Prioritize durationFormatted if available
              if (getData.success !== false && getData.durationFormatted && typeof getData.durationFormatted === 'string' && getData.durationFormatted.includes(':')) {
                this.formData.duration = getData.durationFormatted
                console.log('Duration set (from durationFormatted GET):', this.formData.duration)
                return
              }
              
              let duration = null
              if (getData.success !== false) {
                duration = getData.duration || 
                          (getData.data && getData.data.duration) ||
                          (getData.contentDetails && getData.contentDetails.duration) ||
                          (getData.items && getData.items.length > 0 && getData.items[0].contentDetails && getData.items[0].contentDetails.duration)
              }
              
              if (duration) {
                // If duration is already formatted (MM:SS or HH:MM:SS)
                if (typeof duration === 'string' && duration.includes(':')) {
                  this.formData.duration = duration
                  console.log('Duration set (from formatted string GET):', this.formData.duration)
                  return
                }
                // If duration is in seconds (number)
                else if (typeof duration === 'number') {
                  this.formData.duration = this.formatDuration(duration)
                  console.log('Duration set (from seconds GET):', this.formData.duration)
                  return
                }
                // If duration is in ISO 8601 format (PT4M13S)
                else if (typeof duration === 'string' && duration.startsWith('PT')) {
                  const seconds = this.parseISO8601Duration(duration)
                  if (seconds) {
                    this.formData.duration = this.formatDuration(seconds)
                    console.log('Duration set (from ISO8601 GET):', this.formData.duration)
                    return
                  }
                }
              }
            }
          } catch (getError) {
            console.warn('GET method juga tidak tersedia:', getError)
          }
        }
        
        // If all else fails, try direct YouTube Data API (if API key is available)
        const apiKey = import.meta.env.VITE_YOUTUBE_API_KEY
        if (apiKey) {
          try {
            console.log('Trying YouTube Data API v3...')
            const youtubeApiUrl = `https://www.googleapis.com/youtube/v3/videos?id=${videoId}&part=contentDetails&key=${apiKey}`
            const youtubeResponse = await fetch(youtubeApiUrl)
            
            console.log('YouTube API response status:', youtubeResponse.status)
            
            if (youtubeResponse.ok) {
              const youtubeData = await youtubeResponse.json()
              console.log('YouTube API response data:', youtubeData)
              
              if (youtubeData.items && youtubeData.items.length > 0) {
                const contentDetails = youtubeData.items[0].contentDetails
                if (contentDetails && contentDetails.duration) {
                  const seconds = this.parseISO8601Duration(contentDetails.duration)
                  if (seconds) {
                    this.formData.duration = this.formatDuration(seconds)
                    console.log('Duration set (from YouTube API):', this.formData.duration)
                    return
                  }
                }
              }
            } else {
              const errorData = await youtubeResponse.json()
              console.warn('YouTube API error:', errorData)
            }
          } catch (youtubeApiError) {
            console.warn('YouTube Data API error:', youtubeApiError)
          }
        } else {
          console.log('YouTube API key not found in environment variables')
        }
        
        // If all methods fail, log final message
        console.warn('All duration fetch methods failed. User must fill manually.')
        
      } catch (error) {
        console.error('Error fetching duration from page:', error)
      }
    },
    parseISO8601Duration(duration) {
      // Parse YouTube's ISO 8601 duration format (PT4M13S -> 253 seconds)
      if (!duration || !duration.startsWith('PT')) return null
      
      const regex = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/
      const matches = duration.match(regex)
      
      if (!matches) return null
      
      const hours = parseInt(matches[1] || '0', 10)
      const minutes = parseInt(matches[2] || '0', 10)
      const seconds = parseInt(matches[3] || '0', 10)
      
      return (hours * 3600) + (minutes * 60) + seconds
    },
    formatDuration(seconds) {
      if (!seconds) return ''
      
      const hours = Math.floor(seconds / 3600)
      const minutes = Math.floor((seconds % 3600) / 60)
      const secs = seconds % 60
      
      if (hours > 0) {
        return `${hours}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
      } else {
        return `${minutes}:${String(secs).padStart(2, '0')}`
      }
    },
    getApiUrl() {
      // Website backend - untuk video dan YouTube API
      let apiUrl = import.meta.env.VITE_WEBSITE_API_URL || import.meta.env.VITE_API_URL
      if (!apiUrl) {
        const hostname = window.location.hostname
        // Use localhost only for local development, otherwise use archive.4yuu.xyz as default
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
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;
  backdrop-filter: blur(4px);
}

.modal-content {
  background: #fff;
  border-radius: 12px;
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px;
  border-bottom: 1px solid #e5e7eb;
}

.modal-header h3 {
  font-size: 20px;
  font-weight: 600;
  color: #0f172a;
  margin: 0;
}

.modal-close-btn {
  background: none;
  border: none;
  cursor: pointer;
  color: #64748b;
  padding: 8px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s;
}

.modal-close-btn:hover {
  background: #f1f5f9;
}

.modal-form {
  padding: 24px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #334155;
  margin-bottom: 8px;
}

.form-input {
  width: 100%;
  padding: 12px 16px;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
  box-sizing: border-box;
}

.form-input:focus {
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.form-hint {
  display: block;
  font-size: 12px;
  color: #64748b;
  margin-top: 4px;
}

.input-with-button {
  display: flex;
  gap: 8px;
  align-items: center;
}

.input-with-button .form-input {
  flex: 1;
}

.fetch-btn {
  padding: 12px 16px;
  background: #667eea;
  color: #fff;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  flex-shrink: 0;
}

.fetch-btn:hover:not(:disabled) {
  background: #5568d3;
}

.fetch-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.fetch-btn svg {
  width: 16px;
  height: 16px;
}

.spinner {
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.avatar-preview-wrapper {
  display: flex;
  gap: 12px;
  align-items: center;
}

.avatar-preview {
  width: 64px;
  height: 64px;
  border-radius: 8px;
  object-fit: cover;
  border: 2px solid #e5e7eb;
  flex-shrink: 0;
}

.avatar-preview-wrapper .form-input {
  flex: 1;
}

.duration-input-wrapper {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.duration-loading-hint,
.duration-hint {
  font-size: 12px;
  color: #64748b;
  font-style: italic;
}

.duration-loading-hint {
  color: #667eea;
}

.form-input:disabled {
  background-color: #f8fafc;
  cursor: not-allowed;
  opacity: 0.7;
}

.error-message {
  padding: 12px 16px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 8px;
  color: #dc2626;
  font-size: 14px;
  margin-bottom: 20px;
}

.modal-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid #e5e7eb;
}

.btn-cancel {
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

.btn-cancel:hover {
  background: #f8fafc;
  border-color: #cbd5e1;
}

.btn-submit {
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

.btn-submit:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4);
}

.btn-submit:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

@media (max-width: 768px) {
  .modal-content {
    width: 95%;
    max-height: 95vh;
  }
  
  .modal-header {
    padding: 20px;
  }
  
  .modal-form {
    padding: 20px;
  }
}
</style>
