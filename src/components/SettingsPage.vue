<template>
  <div class="settings-page">
    <div class="page-header">
      <h2 class="section-title">Profile</h2>
      <p class="page-subtitle">Informasi profil Anda</p>
    </div>
    
    <!-- Account Settings - Top Section -->
    <div v-if="isLoggedIn" class="account-section">
      <div class="account-header">
          <div class="account-profile">
          <div class="account-avatar-wrapper">
            <div class="account-avatar">
              <img 
                v-if="profilePhotoURL || userPhotoURL" 
                :src="profilePhotoURL || userPhotoURL" 
                :alt="userDisplayName || 'User'" 
                class="avatar-img"
              />
              <div v-else class="avatar-placeholder">
                {{ userInitials }}
              </div>
              <button 
                v-if="photoUploadSuccess"
                @click="handleRejectPhoto" 
                class="avatar-reject-btn"
                :disabled="uploadingPhoto"
                title="Tolak / Hapus Foto"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
              <button 
                @click="handlePhotoButtonClick" 
                class="avatar-edit-btn"
                :class="{ 'success': photoUploadSuccess }"
                :disabled="uploadingPhoto"
                :title="photoUploadSuccess ? 'Konfirmasi Foto' : 'Edit Foto Profil'"
              >
                <svg v-if="!photoUploadSuccess" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
                <svg v-else xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
              </button>
              <div v-if="uploadingPhoto" class="avatar-upload-overlay">
                <span class="spinner-small"></span>
              </div>
            </div>
            <input
              ref="photoInput"
              type="file"
              accept="image/*"
              @change="handlePhotoSelect"
              style="display: none"
            />
          </div>
          <div class="account-info">
            <h3 class="account-name">{{ userDisplayName || 'User' }}</h3>
            <p class="account-email">{{ userTlp || 'No telepon' }}</p>
            <p class="account-nik">NIK: {{ userNIK || '-' }}</p>
          </div>
        </div>
        <button @click="handleLogout" class="logout-button logout-button-desktop">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
            <polyline points="16 17 21 12 16 7"></polyline>
            <line x1="21" y1="12" x2="9" y2="12"></line>
          </svg>
          <span>Keluar</span>
        </button>
      </div>
      
      <div class="account-details">
        <div class="detail-item">
          <label class="detail-label">Nama Lengkap</label>
          <input
            v-model="profileName"
            type="text"
            class="settings-input"
            placeholder="Masukkan nama lengkap"
            readonly
            disabled
          />
          <p class="readonly-hint">Nama tidak dapat diubah (dari sistem)</p>
        </div>
        <div class="detail-item">
          <label class="detail-label">Tanggal Lahir</label>
          <input
            v-model="profileBirthdate"
            type="text"
            class="settings-input"
            readonly
            disabled
          />
          <p class="readonly-hint">Tanggal lahir tidak dapat diubah (dari sistem)</p>
        </div>
      </div>
      
      <!-- User Information Section -->
      <div class="user-info-section">
        <h3 class="info-section-title">Informasi Personal</h3>
        <div class="info-grid">
          <div class="info-item">
            <label class="info-label">NIK</label>
            <div class="info-value">{{ userNIK || '-' }}</div>
          </div>
          <div class="info-item">
            <label class="info-label">Jenis Kelamin</label>
            <div class="info-value">{{ userSex || '-' }}</div>
          </div>
          <div class="info-item">
            <label class="info-label">Status Pernikahan</label>
            <div class="info-value">{{ userMarried || '-' }}</div>
          </div>
          <div class="info-item">
            <label class="info-label">No. Telepon</label>
            <div class="info-value">{{ userTlp || '-' }}</div>
          </div>
        </div>
      </div>
      
      <!-- Work Information Section -->
      <div class="user-info-section">
        <h3 class="info-section-title">Informasi Pekerjaan</h3>
        <div class="info-grid">
          <div class="info-item">
            <label class="info-label">Jabatan</label>
            <div class="info-value">{{ userJabatan || '-' }}</div>
          </div>
          <div class="info-item">
            <label class="info-label">Penempatan</label>
            <div class="info-value">{{ userPenempatan || '-' }}</div>
          </div>
          <div class="info-item">
            <label class="info-label">Area</label>
            <div class="info-value">{{ userArea || '-' }}</div>
          </div>
          <div class="info-item">
            <label class="info-label">Divisi</label>
            <div class="info-value">{{ userDivisi || '-' }}</div>
          </div>
          <div class="info-item">
            <label class="info-label">Departemen</label>
            <div class="info-value">{{ userDepartement || '-' }}</div>
          </div>
          <div class="info-item">
            <label class="info-label">Company</label>
            <div class="info-value">{{ userCompany || '-' }}</div>
          </div>
        </div>
      </div>
      
      <!-- Logout button for mobile - at the bottom of page -->
      <button @click="handleLogout" class="logout-button logout-button-mobile">
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
          <polyline points="16 17 21 12 16 7"></polyline>
          <line x1="21" y1="12" x2="9" y2="12"></line>
        </svg>
        <span>Keluar</span>
      </button>
    </div>
    
    
    <div v-else class="account-section not-logged-in">
      <div class="login-prompt">
        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
          <circle cx="12" cy="7" r="4"></circle>
        </svg>
        <h3>Belum Masuk</h3>
        <p>Masuk untuk mengelola profil dan pengaturan Anda</p>
        <button @click="handleLogin" class="login-button">
          Masuk
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'

export default {
  name: 'SettingsPage',
  props: {
    isLoggedIn: {
      type: Boolean,
      default: false
    },
    userProfile: {
      type: Object,
      default: null
    }
  },
  data() {
    return {
      profilePhotoURL: '',
      profileName: '',
      profileBirthdate: '',
      userDisplayName: '',
      userEmail: '',
      userPhotoURL: '',
      userNIK: '',
      uploadingPhoto: false,
      photoUploadSuccess: false,
      userSex: '',
      userMarried: '',
      userTlp: '',
      userJabatan: '',
      userPenempatan: '',
      userArea: '',
      userDivisi: '',
      userDepartement: '',
      userCompany: ''
    }
  },
  computed: {
    profileInitials() {
      if (!this.profileName && !this.userDisplayName) return 'U'
      const name = this.profileName || this.userDisplayName
      const names = name.split(' ')
      if (names.length >= 2) {
        return (names[0][0] + names[1][0]).toUpperCase()
      }
      return names[0][0].toUpperCase()
    },
    userInitials() {
      if (!this.userDisplayName) return 'U'
      const names = this.userDisplayName.split(' ')
      if (names.length >= 2) {
        return (names[0][0] + names[1][0]).toUpperCase()
      }
      return names[0][0].toUpperCase()
    }
  },
  watch: {
    isLoggedIn: {
      immediate: true,
      handler(newVal) {
        if (newVal) {
          this.loadUserProfile()
        } else {
          this.resetProfile()
        }
      }
    },
    userProfile: {
      immediate: true,
      deep: true,
      handler(newProfile) {
        if (newProfile) {
          this.updateProfileFromUserProfile(newProfile)
        }
      }
    }
  },
  mounted() {
    this.loadUserProfile()
    
    // Listen for storage changes (login/logout events)
    window.addEventListener('storage', this.handleStorageChange)
  },
  beforeUnmount() {
    window.removeEventListener('storage', this.handleStorageChange)
  },
  methods: {
    async loadUserProfile() {
      // Check chatbot token (same as chatbot)
      const chatbotToken = localStorage.getItem('chatbot_token')
      const chatbotUserDetails = localStorage.getItem('chatbot_user_details')
      const userProfile = localStorage.getItem('user_profile')
      
      if (chatbotToken && chatbotUserDetails) {
        try {
          const userDetails = JSON.parse(chatbotUserDetails)
          this.userDisplayName = userDetails?.NamaLengkap || userDetails?.Name || ''
          this.userEmail = userDetails?.Email || ''
          this.userPhotoURL = userDetails?.PhotoURL || ''
          this.userNIK = userDetails?.NIK || userDetails?.Nik || ''
          
          // Load profile data from API (readonly - cannot be changed)
          this.profileName = this.userDisplayName
          this.profilePhotoURL = this.userPhotoURL
          // Tanggal lahir langsung dari API (format: "12 Maret 2007")
          this.profileBirthdate = userDetails?.TanggalLahir || ''
          
          // Load all user information from API
          this.userSex = userDetails?.Sex || ''
          this.userMarried = userDetails?.Married || ''
          this.userTlp = userDetails?.Tlp || ''
          this.userJabatan = userDetails?.Jabatan || ''
          this.userPenempatan = userDetails?.Penempatan || ''
          this.userArea = userDetails?.Area || ''
          this.userDivisi = userDetails?.Divisi || ''
          this.userDepartement = userDetails?.Departement || ''
          this.userCompany = userDetails?.Company || ''
          
          // Load photo from Firestore if exists
          await this.loadPhotoFromFirestore()
          
          // Also check user_profile
          if (userProfile) {
            try {
              const profile = JSON.parse(userProfile)
              if (profile.photoURL && !this.profilePhotoURL) {
                this.profilePhotoURL = profile.photoURL
              }
            } catch (e) {
              console.error('Error parsing user_profile:', e)
            }
          }
        } catch (e) {
          console.error('Error loading user profile:', e)
        }
      } else if (userProfile) {
        try {
          const profile = JSON.parse(userProfile)
          this.userDisplayName = profile.displayName || ''
          this.userEmail = profile.email || ''
          this.userPhotoURL = profile.photoURL || ''
          this.userNIK = profile.nik || ''
          this.profileName = profile.displayName || ''
          this.profilePhotoURL = profile.photoURL || ''
          this.profileBirthdate = profile.birthdate || ''
          
          // Load photo from Firestore if exists
          await this.loadPhotoFromFirestore()
        } catch (e) {
          console.error('Error parsing user_profile:', e)
        }
      }
    },
    updateProfileFromUserProfile(profile) {
      if (profile) {
        this.userDisplayName = profile.NamaLengkap || profile.Name || profile.displayName || ''
        this.userEmail = profile.Email || profile.email || ''
        this.userPhotoURL = profile.PhotoURL || profile.photoURL || ''
        this.userNIK = profile.NIK || profile.Nik || profile.nik || ''
        
        if (!this.profileName) {
          this.profileName = this.userDisplayName
        }
        if (!this.profilePhotoURL) {
          this.profilePhotoURL = this.userPhotoURL
        }
        if (!this.profileBirthdate) {
          this.profileBirthdate = profile.TanggalLahir || profile.birthdate || ''
        }
      }
    },
    resetProfile() {
      this.profilePhotoURL = ''
      this.profileName = ''
      this.profileBirthdate = ''
      this.userDisplayName = ''
      this.userEmail = ''
      this.userPhotoURL = ''
      this.userNIK = ''
      this.userSex = ''
      this.userMarried = ''
      this.userTlp = ''
      this.userJabatan = ''
      this.userPenempatan = ''
      this.userArea = ''
      this.userDivisi = ''
      this.userDepartement = ''
      this.userCompany = ''
    },
    handleStorageChange(event) {
      if (event.key === 'chatbot_token' || event.key === 'chatbot_user_details' || event.key === 'user_profile') {
        // Reload profile when storage changes
        this.$nextTick(() => {
          this.loadUserProfile()
        })
      }
    },
    handlePhotoButtonClick() {
      if (this.photoUploadSuccess) {
        // If photo was just uploaded successfully, confirm it and reset success state
        console.log('SettingsPage: Photo confirmed (centang clicked), performing hard refresh')
        this.photoUploadSuccess = false
        
        // Dispatch profile-photo-confirmed event for hard refresh
        window.dispatchEvent(new CustomEvent('profile-photo-confirmed', { 
          detail: { photoURL: this.profilePhotoURL } 
        }))
        
        // Also dispatch profile-updated event
        const profile = {
          displayName: this.profileName,
          photoURL: this.profilePhotoURL,
          birthdate: this.profileBirthdate,
          email: this.userEmail,
          nik: this.userNIK
        }
        window.dispatchEvent(new CustomEvent('profile-updated', { detail: profile }))
        
        console.log('SettingsPage: Photo confirmed and hard refresh triggered')
      } else {
        // Normal edit - trigger file input
        this.triggerPhotoSelect()
      }
    },
    async handleRejectPhoto() {
      // Reject/remove the uploaded photo
      if (!confirm('Apakah Anda yakin ingin menolak/menghapus foto ini?')) {
        return
      }
      
      try {
        // Reset photo preview
        this.profilePhotoURL = ''
        this.userPhotoURL = ''
        
        // Reset success state
        this.photoUploadSuccess = false
        
        // Call backend API to delete photo if it was saved
        const userId = this.userNIK || this.userEmail
        if (userId) {
          try {
            await axios.delete(`${this.getApiUrl()}/api/profile/photo`, {
              data: {
                nik: this.userNIK || '',
                email: this.userEmail || ''
              }
            })
          } catch (deleteError) {
            // Silently handle delete error - photo might not exist in backend yet
            console.warn('Error deleting photo from backend:', deleteError)
          }
        }
        
        // Update localStorage
        const profile = {
          displayName: this.profileName,
          photoURL: '',
          birthdate: this.profileBirthdate,
          email: this.userEmail,
          nik: this.userNIK
        }
        
        localStorage.setItem('user_profile', JSON.stringify(profile))
        
        // Update chatbot_user_details
        const chatbotUserDetails = localStorage.getItem('chatbot_user_details')
        if (chatbotUserDetails) {
          try {
            const userDetails = JSON.parse(chatbotUserDetails)
            userDetails.PhotoURL = ''
            localStorage.setItem('chatbot_user_details', JSON.stringify(userDetails))
          } catch (e) {
            console.error('Error updating chatbot_user_details:', e)
          }
        }
        
        // Emit profile updated event
        this.$emit('profile-updated', profile)
      } catch (error) {
        console.error('Error rejecting photo:', error)
        alert('Gagal menolak foto. Silakan coba lagi.')
      }
    },
    triggerPhotoSelect() {
      this.$refs.photoInput?.click()
    },
    getApiUrl() {
      // Use VITE_WEBSITE_API_URL or VITE_API_URL for website backend
      return import.meta.env.VITE_WEBSITE_API_URL || 
             import.meta.env.VITE_API_URL || 
             (import.meta.env.MODE === 'production' ? 'https://archive.4yuu.xyz' : 'http://localhost:2700')
    },
    async handlePhotoSelect(event) {
      const file = event.target.files?.[0]
      if (!file) return
      
      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert('Hanya file gambar yang diizinkan')
        return
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('Ukuran file maksimal 5MB')
        return
      }
      
      // Show preview immediately
      const reader = new FileReader()
      reader.onload = (e) => {
        // Update preview immediately from file
        this.profilePhotoURL = e.target.result
        this.userPhotoURL = e.target.result
      }
      reader.readAsDataURL(file)
      
      this.uploadingPhoto = true
      
      try {
        // Convert file to base64
        const photoBase64 = await this.fileToBase64(file)
        
        // Upload to backend API with base64
        const response = await axios.post(`${this.getApiUrl()}/api/profile/photo`, {
          nik: this.userNIK || '',
          email: this.userEmail || '',
          displayName: this.profileName || '',
          birthdate: this.profileBirthdate || '',
          photoBase64: photoBase64,
          photoType: file.type || 'image/jpeg'
        }, {
          headers: {
            'Content-Type': 'application/json'
          }
        })
        
        if (response.data.success) {
          // Keep the preview (base64 data URL)
          const photoURL = this.profilePhotoURL // Keep the data URL for display
          
          // Update photo URL (base64 data URL)
          if (photoURL) {
            this.profilePhotoURL = photoURL
            this.userPhotoURL = photoURL
          }
          
          // Save to localStorage with Storage URL
          const profile = {
            displayName: this.profileName,
            photoURL: photoURL || this.profilePhotoURL,
            birthdate: this.profileBirthdate,
            email: this.userEmail,
            nik: this.userNIK
          }
          
          localStorage.setItem('user_profile', JSON.stringify(profile))
          
          // Update chatbot_user_details in localStorage if exists
          const chatbotUserDetails = localStorage.getItem('chatbot_user_details')
          if (chatbotUserDetails) {
            try {
              const userDetails = JSON.parse(chatbotUserDetails)
              userDetails.PhotoURL = photoURL || this.profilePhotoURL
              localStorage.setItem('chatbot_user_details', JSON.stringify(userDetails))
            } catch (e) {
              console.error('Error updating chatbot_user_details:', e)
            }
          }
          
          // Emit profile updated event
          this.$emit('profile-updated', profile)
          
          // Dispatch global event to update header photo
          window.dispatchEvent(new CustomEvent('profile-updated', { detail: profile }))
          
          // Set success state - icon will change to checkmark
          this.photoUploadSuccess = true
          
          console.log('SettingsPage: Photo uploaded successfully, success state set')
        } else {
          throw new Error(response.data.error || 'Upload gagal')
        }
      } catch (error) {
        console.error('Error uploading photo:', error)
        const errorMessage = error.response?.data?.error || error.message || 'Gagal mengupload foto profil. Silakan coba lagi.'
        alert(errorMessage)
        
        // Revert preview on error
        this.profilePhotoURL = this.userPhotoURL || ''
      } finally {
        this.uploadingPhoto = false
        // Reset input
        if (this.$refs.photoInput) {
          this.$refs.photoInput.value = ''
        }
      }
    },
    fileToBase64(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => {
          // Get base64 string (remove data:image/...;base64, prefix if needed)
          const base64String = reader.result.toString()
          // Check if it already has the data URL prefix
          if (base64String.includes(',')) {
            resolve(base64String.split(',')[1]) // Return only the base64 part
          } else {
            resolve(base64String)
          }
        }
        reader.onerror = (error) => reject(error)
        reader.readAsDataURL(file)
      })
    },
    async removePhoto() {
      if (!confirm('Apakah Anda yakin ingin menghapus foto profil?')) {
        return
      }
      
      try {
        // Call backend API to delete photo
        const response = await axios.delete(`${this.getApiUrl()}/api/profile/photo`, {
          data: {
            nik: this.userNIK || '',
            email: this.userEmail || ''
          }
        })
        
        if (response.data.success) {
          // Update local state
          this.profilePhotoURL = ''
          this.userPhotoURL = ''
          
          // Save to localStorage
          const profile = {
            displayName: this.profileName,
            photoURL: '',
            birthdate: this.profileBirthdate,
            email: this.userEmail,
            nik: this.userNIK
          }
          
          localStorage.setItem('user_profile', JSON.stringify(profile))
          
          // Update chatbot_user_details
          const chatbotUserDetails = localStorage.getItem('chatbot_user_details')
          if (chatbotUserDetails) {
            try {
              const userDetails = JSON.parse(chatbotUserDetails)
              userDetails.PhotoURL = ''
              localStorage.setItem('chatbot_user_details', JSON.stringify(userDetails))
            } catch (e) {
              console.error('Error updating chatbot_user_details:', e)
            }
          }
          
          // Emit profile updated event
          this.$emit('profile-updated', profile)
          
          alert('Foto profil berhasil dihapus!')
        } else {
          throw new Error(response.data.error || 'Delete gagal')
        }
      } catch (error) {
        console.error('Error removing photo:', error)
        const errorMessage = error.response?.data?.error || error.message || 'Gagal menghapus foto profil. Silakan coba lagi.'
        alert(errorMessage)
      }
    },
    handleLogout() {
      if (confirm('Apakah Anda yakin ingin keluar?')) {
        // Emit logout event
        this.$emit('logout')
      }
    },
    handleLogin() {
      this.$emit('login')
    },
    async loadPhotoFromFirestore() {
      try {
        const userId = this.userNIK || this.userEmail
        if (!userId) return
        
        // Call backend API to get profile data
        const response = await axios.get(`${this.getApiUrl()}/api/profile/${userId}`)
        
        if (response.data.success && response.data.data) {
          const profileData = response.data.data
          
          // Load photoBase64 from Firebase Realtime Database
          if (profileData.photoBase64) {
            // Photo base64 from Firebase Realtime Database
            const dataURL = `data:${profileData.photoType || 'image/jpeg'};base64,${profileData.photoBase64}`
            this.profilePhotoURL = dataURL
            this.userPhotoURL = dataURL
          }
          
          // Update localStorage
          const chatbotUserDetails = localStorage.getItem('chatbot_user_details')
          if (chatbotUserDetails) {
            try {
              const userDetails = JSON.parse(chatbotUserDetails)
              if (profileData.photoBase64) {
                // Store base64 data URL in localStorage
                const dataURL = `data:${profileData.photoType || 'image/jpeg'};base64,${profileData.photoBase64}`
                userDetails.PhotoURL = dataURL
                localStorage.setItem('chatbot_user_details', JSON.stringify(userDetails))
              }
            } catch (e) {
              console.error('Error updating chatbot_user_details:', e)
            }
          }
        }
      } catch (error) {
        console.error('Error loading photo from backend:', error)
        // Don't show error to user, just use photo from API/localStorage
      }
    }
  }
}
</script>

<style scoped>
.settings-page {
  padding: 24px;
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 32px;
}

.section-title {
  font-size: 32px;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 8px 0;
  letter-spacing: -0.5px;
}

.page-subtitle {
  font-size: 15px;
  color: #64748b;
  margin: 0;
}

.account-section {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 24px;
}

.account-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
  padding-bottom: 24px;
  border-bottom: 1px solid #e5e7eb;
}

.account-profile {
  display: flex;
  align-items: center;
  gap: 20px;
  flex: 1;
}

.account-avatar-wrapper {
  position: relative;
  flex-shrink: 0;
}

.account-avatar {
  position: relative;
  flex-shrink: 0;
}

.avatar-img {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid #e5e7eb;
  display: block;
}

.avatar-placeholder {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36px;
  font-weight: 600;
  border: 3px solid #e5e7eb;
}

.avatar-reject-btn {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #ef4444;
  color: #fff;
  border: 3px solid #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.avatar-reject-btn:hover {
  background: #dc2626;
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
}

.avatar-reject-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.avatar-reject-btn svg {
  width: 14px;
  height: 14px;
}

.avatar-edit-btn {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #3b82f6;
  color: #fff;
  border: 3px solid #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
}

.avatar-edit-btn.success {
  background: #22c55e;
  border-color: #22c55e;
}

.avatar-edit-btn.success:hover {
  background: #16a34a;
  border-color: #16a34a;
}

.avatar-edit-btn:hover:not(:disabled):not(.success) {
  background: #2563eb;
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
}

.avatar-edit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.avatar-edit-btn svg {
  width: 14px;
  height: 14px;
}

.avatar-upload-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1;
}

.avatar-upload-overlay .spinner-small {
  border-color: rgba(255, 255, 255, 0.3);
  border-top-color: #fff;
}

.account-info {
  flex: 1;
  min-width: 0;
}

.account-name {
  font-size: 24px;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 6px 0;
}

.account-email {
  font-size: 14px;
  color: #64748b;
  margin: 0 0 4px 0;
}

.account-nik {
  font-size: 13px;
  color: #94a3b8;
  margin: 0;
}

.logout-button {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: #dc2626;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}

.logout-button:hover {
  background: #b91c1c;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(220, 38, 38, 0.3);
}

.logout-button-mobile {
  display: none;
}

.logout-button-desktop {
  display: flex;
}

.account-details {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
}

.detail-item {
  margin-bottom: 0;
}

.detail-label {
  display: block;
  font-size: 14px;
  font-weight: 600;
  color: #334155;
  margin-bottom: 12px;
}


.btn-secondary {
  padding: 10px 20px;
  background: #3b82f6;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}

.btn-secondary:hover {
  background: #2563eb;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
}

.btn-danger {
  padding: 10px 20px;
  background: #ef4444;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}

.btn-danger:hover {
  background: #dc2626;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
}

.settings-input {
  width: 100%;
  padding: 10px 12px;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  font-size: 14px;
  color: #0f172a;
  background: #fff;
  outline: none;
  transition: border-color 0.2s;
  box-sizing: border-box;
}

.settings-input:disabled {
  background: #f3f4f6;
  color: #6b7280;
  cursor: not-allowed;
}

.readonly-hint {
  font-size: 12px;
  color: #94a3b8;
  margin: 6px 0 0 0;
  font-style: italic;
}

.spinner-small {
  display: inline-block;
  width: 14px;
  height: 14px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
  margin-right: 6px;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.settings-input:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.not-logged-in {
  text-align: center;
  padding: 60px 24px;
}

.login-prompt {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.login-prompt svg {
  color: #94a3b8;
  opacity: 0.6;
}

.login-prompt h3 {
  font-size: 20px;
  font-weight: 600;
  color: #0f172a;
  margin: 0;
}

.login-prompt p {
  font-size: 14px;
  color: #64748b;
  margin: 0;
}

.login-button {
  padding: 12px 24px;
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  margin-top: 8px;
}

.login-button:hover {
  background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
}

.user-info-section {
  margin-top: 32px;
  padding-top: 32px;
  border-top: 1px solid #e5e7eb;
}

.info-section-title {
  font-size: 18px;
  font-weight: 600;
  color: #0f172a;
  margin: 0 0 20px 0;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.info-label {
  font-size: 13px;
  font-weight: 500;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.info-value {
  font-size: 15px;
  font-weight: 500;
  color: #0f172a;
  padding: 8px 12px;
  background: #f9fafb;
  border-radius: 6px;
  min-height: 24px;
}

@media (max-width: 768px) {
  .settings-page {
    padding: 16px;
  }
  
  .section-title {
    font-size: 24px;
  }
  
  .account-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 20px;
  }
  
  .logout-button-desktop {
    display: none;
  }
  
  .logout-button-mobile {
    display: flex;
    width: 100%;
    justify-content: center;
    margin-top: 32px;
    margin-bottom: 24px;
    padding: 14px 20px;
    font-size: 15px;
  }
  
  .account-details {
    grid-template-columns: 1fr;
  }
  
  .info-grid {
    grid-template-columns: 1fr;
  }
}
</style>

<style>
/* Global theme styles */
.dark-theme {
  color-scheme: dark;
}

.light-theme {
  color-scheme: light;
}

/* Apply dark theme to body and root elements */
:root.dark-theme,
body.dark-theme {
  background-color: #0f172a;
  color: #f1f5f9;
}

:root.dark-theme .section-title,
body.dark-theme .section-title {
  color: #f1f5f9;
}

:root.dark-theme label,
body.dark-theme label {
  color: #cbd5e1;
}
</style>

