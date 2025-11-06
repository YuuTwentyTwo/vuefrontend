<template>
  <div class="admin-login-overlay">
    <div class="admin-login-popup">
      <div class="admin-login-header">
        <h2>Admin Login</h2>
        <p>BINA Archive Management</p>
      </div>
      <div class="admin-login-content">
        <div class="admin-login-form">
          <div class="admin-login-welcome">
            <h3>Selamat Datang</h3>
            <p>Masukkan kredensial admin untuk melanjutkan</p>
          </div>

          <div class="admin-form-group">
            <label for="admin-username">Username</label>
            <input 
              id="admin-username"
              v-model="adminUsername" 
              type="text" 
              placeholder="Masukkan Username"
              :disabled="loggingIn"
              @keyup.enter="adminLogin"
              class="admin-login-input"
              autocomplete="username"
            />
          </div>
          
          <div class="admin-form-group">
            <label for="admin-password">Password</label>
            <input 
              id="admin-password"
              v-model="adminPassword" 
              type="password" 
              placeholder="Masukkan Password"
              :disabled="loggingIn"
              @keyup.enter="adminLogin"
              class="admin-login-input"
              autocomplete="current-password"
            />
          </div>

          <div v-if="loginError" class="admin-error-message">
            <strong>Error:</strong> {{ loginError }}
          </div>

          <button 
            @click="adminLogin" 
            class="admin-login-btn"
            :disabled="loggingIn"
          >
            <span v-if="!loggingIn">Masuk</span>
            <span v-else class="admin-login-loading">
              <span class="admin-spinner"></span>
              Memproses...
            </span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'AdminLogin',
  data() {
    return {
      adminUsername: '',
      adminPassword: '',
      loggingIn: false,
      loginError: ''
    }
  },
  methods: {
    async adminLogin() {
      // Set admin token and details directly without verification
      const adminDetails = {
        NIK: this.adminUsername.trim() || 'admin',
        NamaLengkap: 'Admin',
        Name: 'Admin',
        Role: 'admin'
      }
      
      // Set token and user details (unified - only chatbot_token)
      const adminToken = 'admin_token_' + Date.now()
      localStorage.setItem('chatbot_token', adminToken)
      localStorage.setItem('chatbot_user_details', JSON.stringify(adminDetails))
      
      // Clear login form
      this.adminUsername = ''
      this.adminPassword = ''
      this.loginError = ''
      this.loggingIn = false
      
      // Emit login success
      this.$emit('login-success', adminDetails)
    }
  }
}
</script>

<style scoped>
.admin-login-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(15, 23, 42, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;
  backdrop-filter: blur(4px);
}

.admin-login-popup {
  background: white;
  border-radius: 16px;
  width: 90%;
  max-width: 450px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
  overflow: hidden;
  animation: slideUp 0.3s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.admin-login-header {
  padding: 32px 24px;
  border-bottom: 1px solid #e9edef;
  text-align: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.admin-login-header h2 {
  margin: 0 0 8px 0;
  font-size: 28px;
  font-weight: 700;
  color: white;
}

.admin-login-header p {
  margin: 0;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.9);
}

.admin-login-content {
  padding: 32px;
}

.admin-login-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.admin-login-welcome {
  text-align: center;
  margin-bottom: 8px;
}

.admin-login-welcome h3 {
  margin: 0 0 8px 0;
  font-size: 22px;
  font-weight: 600;
  color: #0f172a;
}

.admin-login-welcome p {
  margin: 0;
  font-size: 14px;
  color: #64748b;
}

.admin-form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.admin-form-group label {
  font-size: 14px;
  font-weight: 500;
  color: #334155;
}

.admin-login-input {
  padding: 14px 16px;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  font-size: 15px;
  outline: none;
  transition: all 0.2s;
  background: #fff;
}

.admin-login-input:focus {
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.admin-login-input:disabled {
  background: #f8fafc;
  cursor: not-allowed;
}

.admin-error-message {
  padding: 12px 16px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 8px;
  color: #dc2626;
  font-size: 14px;
}

.admin-login-btn {
  padding: 14px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  margin-top: 8px;
}

.admin-login-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4);
}

.admin-login-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.admin-login-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.admin-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
