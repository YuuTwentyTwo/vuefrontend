<template>
  <div class="modal-overlay" @click="closeModal">
    <div class="modal-content" @click.stop>
      <div class="modal-header">
        <h3>Masuk</h3>
        <button @click="closeModal" class="modal-close-btn">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
      
      <div class="modal-body">
        <div class="login-welcome">
          <h3>Selamat Datang</h3>
          <p>Silakan masukkan kredensial Anda untuk melanjutkan</p>
        </div>
        
        <div v-if="errorMessage" class="error-message">
          <strong>Error:</strong> {{ errorMessage }}
        </div>
        
        <form @submit.prevent="handleLogin" class="login-form">
          <div class="form-group">
            <label for="nik">NIK</label>
            <input
              id="nik"
              v-model="nik"
              type="text"
              class="form-input"
              placeholder="Masukkan NIK Anda"
              :disabled="loading"
              @keyup.enter="handleLogin"
              autocomplete="username"
              required
            />
          </div>
          
          <div class="form-group">
            <label for="password">Password</label>
            <input
              id="password"
              v-model="password"
              type="password"
              class="form-input"
              placeholder="Masukkan Password Anda"
              :disabled="loading"
              @keyup.enter="handleLogin"
              autocomplete="current-password"
              required
            />
          </div>
          
          <button 
            type="submit" 
            class="btn-primary" 
            :disabled="!nik || !password || loading"
          >
            <span v-if="!loading">Masuk</span>
            <span v-else class="login-loading">
              <span class="spinner"></span>
              Memproses...
            </span>
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
import { getWebsiteApiUrl } from '../utils/apiConfig.js'

export default {
  name: 'LoginModal',
  data() {
    return {
      nik: '',
      password: '',
      loading: false,
      errorMessage: ''
    }
  },
  methods: {
    closeModal() {
      this.$emit('close')
    },
    async saveUserToDatabase(userDetails) {
      try {
        const apiUrl = getWebsiteApiUrl()
        const response = await fetch(`${apiUrl}/api/users/save`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            userDetails: userDetails
          })
        })
        
        if (response.ok) {
          const result = await response.json()
          console.log('✅ User saved to database:', result)
        } else {
          console.warn('⚠️ Failed to save user to database')
        }
      } catch (error) {
        console.warn('⚠️ Error saving user to database:', error.message)
        // Don't throw error - login should continue even if save fails
      }
    },
    async handleLogin() {
      if (!this.nik || !this.password) {
        this.errorMessage = 'NIK dan Password harus diisi'
        return
      }

      this.loading = true
      this.errorMessage = ''

      // Check if admin login FIRST (before API call)
      // NIK: 57, Password: Laskar57
      const isAdmin = this.nik.trim() === '57' && this.password === 'Laskar57'
      
      if (isAdmin) {
          // Admin login - stay on main page (don't redirect)
          const adminDetails = {
            NIK: '57',
            NamaLengkap: 'Admin',
            Name: 'Admin',
            displayName: 'Admin', // Use displayName for session ID
            Role: 'admin',
            role: 'admin'
          }
        
        // Set token and user details (unified - only chatbot_token)
        const adminToken = 'admin_token_' + Date.now()
        localStorage.setItem('chatbot_token', adminToken)
        localStorage.setItem('chatbot_user_details', JSON.stringify(adminDetails))
        
        // Save admin to database
        await this.saveUserToDatabase(adminDetails)
        
        // Clear login form
        this.nik = ''
        this.password = ''
        this.loading = false
        
        // Dispatch login-success event (same as regular user login)
        // This will keep admin on main page and show admin option in profile dropdown
        window.dispatchEvent(new CustomEvent('login-success', {
          detail: {
            token: adminToken,
            userDetails: adminDetails
          }
        }))
        
        // Emit login success event to parent (same as regular user login)
        this.$emit('login-success', {
          token: adminToken,
          userDetails: adminDetails
        })
        
        // Close login modal
        this.$emit('close')
        return
      }

      // Regular user login - call API (same as chatbot)
      try {
        const response = await fetch('https://api.laskarbuah.com/api/ChatbotLogin', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            Nik: this.nik, 
            Password: this.password 
          })
        })

        if (!response.ok) {
          // Check for rate limiting
          if (response.status === 429) {
            throw new Error('Error: Akun Anda login di beberapa perangkat.')
          }
          throw new Error('Login Gagal. Periksa kembali NIK dan Password Anda.')
        }

        const { CustomToken: customToken, UserDetails: detailsFromApi } = await response.json()
        
        if (!customToken) {
          throw new Error('Token login tidak diterima dari server.')
        }

        // FIRST: Save current page state to URL hash BEFORE saving login data
        // This ensures state is preserved before any refresh
        const currentHash = window.location.hash
        const lastPage = localStorage.getItem('lastPage') || 'video'
        const lastVideoId = localStorage.getItem('lastVideoId') || null
        
        // If no hash in URL or hash is empty, create one from localStorage or default
        if (!currentHash || currentHash === '#' || currentHash === '') {
          let hash = `#/${lastPage}`
          if (lastPage === 'video' && lastVideoId) {
            hash += `/${lastVideoId}`
          }
          window.history.replaceState(null, '', hash)
          localStorage.setItem('lastPage', lastPage)
          if (lastVideoId) {
            localStorage.setItem('lastVideoId', lastVideoId)
          }
          console.log('LoginModal: State saved to URL before login:', hash)
        } else {
          // Extract page and videoId from existing hash and save to localStorage
          const hashParts = currentHash.replace('#', '').split('/').filter(p => p)
          if (hashParts.length > 0 && ['video', 'files', 'settings'].includes(hashParts[0])) {
            const page = hashParts[0]
            const videoId = hashParts.length > 1 && hashParts[0] === 'video' ? hashParts[1] : null
            localStorage.setItem('lastPage', page)
            if (videoId) {
              localStorage.setItem('lastVideoId', videoId)
            }
            console.log('LoginModal: Existing state found in URL:', { page, videoId, hash: currentHash })
          }
        }
        
        // Save token and user details (unified - only chatbot_token)
        localStorage.setItem('chatbot_token', customToken)
        // Add displayName to detailsFromApi for session ID generation
        const userDetailsWithDisplayName = {
          ...detailsFromApi,
          displayName: detailsFromApi?.NamaLengkap || detailsFromApi?.Name || ''
        }
        localStorage.setItem('chatbot_user_details', JSON.stringify(userDetailsWithDisplayName))
        
        // Also store in user_profile for compatibility
        localStorage.setItem('user_profile', JSON.stringify({
          uid: detailsFromApi?.NIK || '',
          email: detailsFromApi?.Email || '',
          displayName: detailsFromApi?.NamaLengkap || detailsFromApi?.Name || '',
          photoURL: detailsFromApi?.PhotoURL || '',
          birthdate: detailsFromApi?.TanggalLahir || '',
          nik: detailsFromApi?.NIK || this.nik
        }))

        // Save user to database
        await this.saveUserToDatabase(detailsFromApi)

        // Clear login form
        this.nik = ''
        this.password = ''
        this.errorMessage = ''

        console.log('Login successful:', detailsFromApi)
        console.log('LoginModal: Final URL hash before event:', window.location.hash)
        
        // Dispatch global login-success event FIRST (BEFORE emit to parent)
        // This ensures HomePage can verify state before handling the event
        window.dispatchEvent(new CustomEvent('login-success', {
          detail: {
            token: customToken,
            userDetails: detailsFromApi
          }
        }))
        
        // Emit login success event to parent (after global event)
        this.$emit('login-success', {
          token: customToken,
          userDetails: detailsFromApi
        })
        
        this.closeModal()
      } catch (error) {
        console.error('Login error:', error)
        this.errorMessage = error.message || 'Login gagal. Silakan coba lagi.'
      } finally {
        this.loading = false
      }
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
  background: rgba(249, 250, 251, 0.7);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
}

.modal-content {
  background: #fff;
  border-radius: 12px;
  width: 90%;
  max-width: 400px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  transform-origin: center;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px;
  border-bottom: 1px solid #e5e7eb;
}

.modal-header h3 {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: #0f172a;
}

.modal-close-btn {
  background: none;
  border: none;
  cursor: pointer;
  color: #64748b;
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  transition: all 0.2s;
}

.modal-close-btn:hover {
  background: #f1f5f9;
  color: #0f172a;
}

.modal-body {
  padding: 24px;
}

.login-welcome {
  text-align: center;
  margin-bottom: 30px;
}

.login-welcome h3 {
  margin: 0 0 8px 0;
  font-size: 20px;
  font-weight: 600;
  color: #2196F3;
}

.login-welcome p {
  margin: 0;
  font-size: 14px;
  color: #666;
}

.error-message {
  padding: 12px 16px;
  background: #fee2e2;
  border: 1px solid #fecaca;
  border-radius: 8px;
  color: #dc2626;
  font-size: 14px;
  margin-bottom: 20px;
}

.login-form {
  margin-bottom: 20px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.form-input {
  width: 100%;
  padding: 12px 16px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-sizing: border-box;
  background: #fff;
}

.form-input:focus {
  border-color: #2196F3;
  box-shadow: 0 0 0 3px rgba(33, 150, 243, 0.35), 
              0 4px 16px rgba(33, 150, 243, 0.4),
              0 0 32px rgba(33, 150, 243, 0.3),
              0 8px 24px rgba(33, 150, 243, 0.25);
  outline: none;
}

.form-input:disabled {
  background: #f5f5f5;
  cursor: not-allowed;
}

.btn-primary {
  width: 100%;
  padding: 12px 24px;
  background: linear-gradient(135deg, #2196F3 0%, #1976D2 100%);
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(33, 150, 243, 0.4);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.login-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>

