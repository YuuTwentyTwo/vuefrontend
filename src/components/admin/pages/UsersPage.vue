<template>
  <div class="users-page">
    <div class="page-header">
      <div class="header-content">
        <h2 class="page-title">User Management</h2>
        <p class="page-subtitle">Kelola semua user dan role di website</p>
      </div>
    </div>
    
    <div class="search-bar">
      <input
        v-model="searchQuery"
        type="text"
        placeholder="Cari user..."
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
    <div class="users-table-container desktop-view">
      <table class="users-table">
        <thead>
          <tr>
            <th>NIK</th>
            <th>Nama</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="user in filteredUsers" :key="user.NIK || user.nik">
            <td>{{ user.NIK || user.nik }}</td>
            <td>
              <div class="name-cell">
                <span class="user-name">{{ getUserName(user) }}</span>
              </div>
            </td>
            <td>
              <div class="action-buttons">
                <button @click="editRole(user)" class="action-icon-btn edit" title="Edit Role">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                  </svg>
                </button>
              </div>
            </td>
          </tr>
          <tr v-if="!loading && filteredUsers.length === 0">
            <td colspan="3" class="empty-state">
              <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
              <p>Tidak ada user</p>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    
    <!-- Mobile Card View -->
    <div class="users-cards-container mobile-view">
      <div v-for="user in filteredUsers" :key="user.NIK || user.nik" class="user-card">
        <div class="user-card-avatar">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
            <circle cx="12" cy="7" r="4"></circle>
          </svg>
        </div>
        <div class="user-card-content">
          <div class="user-card-header">
            <h3 class="card-user-name">{{ getUserName(user) }}</h3>
            <span class="card-user-nik">{{ user.NIK || user.nik }}</span>
          </div>
          <div class="user-card-role">
            <span :class="['role-badge', getRoleClass(user.role || user.Role || 'user')]">
              {{ (user.role || user.Role || 'user').toUpperCase() }}
            </span>
          </div>
        </div>
        <div class="user-card-actions">
          <button @click="editRole(user)" class="card-action-btn edit" title="Edit Role">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
          </button>
        </div>
      </div>
      <div v-if="!loading && filteredUsers.length === 0" class="empty-state-mobile">
        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
          <circle cx="12" cy="7" r="4"></circle>
        </svg>
        <p>Tidak ada user</p>
      </div>
    </div>
    
    <div v-if="loading" class="loading-state">
      <div class="loading-spinner"></div>
      <p>Memuat user...</p>
    </div>
    
    <!-- Role Edit Modal -->
    <div v-if="showRoleModal" class="modal-overlay" @click="closeRoleModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3 class="modal-title">Edit Role User</h3>
          <button @click="closeRoleModal" class="modal-close">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        <div class="modal-body">
          <div class="user-info">
            <p><strong>NIK:</strong> {{ editingUser?.NIK || editingUser?.nik }}</p>
            <p><strong>Nama:</strong> {{ getUserName(editingUser) }}</p>
          </div>
          <div class="form-group">
            <label>Role</label>
            <select v-model="selectedRole" class="form-select">
              <option value="user">User</option>
              <option value="admin">Admin</option>
              <option value="moderator">Moderator</option>
            </select>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="closeRoleModal" class="btn-cancel">Batal</button>
          <button @click="saveRole" class="btn-save" :disabled="saving">
            {{ saving ? 'Menyimpan...' : 'Simpan' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'

export default {
  name: 'UsersPage',
  props: {
    users: {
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
      searchQuery: '',
      showRoleModal: false,
      editingUser: null,
      selectedRole: 'user',
      saving: false
    }
  },
  computed: {
    filteredUsers() {
      if (!this.searchQuery) {
        return this.users
      }
      const query = this.searchQuery.toLowerCase()
      return this.users.filter(user => {
        const nik = (user.NIK || user.nik || '').toLowerCase()
        const nama = this.getUserName(user).toLowerCase()
        return nik.includes(query) || nama.includes(query)
      })
    }
  },
  methods: {
    getUserName(user) {
      if (!user) return '-'
      return user.displayName || 
             user.NamaLengkap || 
             user.namaLengkap || 
             user.Name || 
             user.name || 
             '-'
    },
    getRoleClass(role) {
      const roleLower = (role || 'user').toLowerCase()
      if (roleLower === 'admin') return 'role-admin'
      if (roleLower === 'moderator') return 'role-moderator'
      return 'role-user'
    },
    editRole(user) {
      this.editingUser = user
      this.selectedRole = user.Role || user.role || 'user'
      this.showRoleModal = true
    },
    closeRoleModal() {
      this.showRoleModal = false
      this.editingUser = null
      this.selectedRole = 'user'
      this.saving = false
    },
    async saveRole() {
      if (!this.editingUser) return
      
      this.saving = true
      try {
        const userId = this.editingUser.NIK || this.editingUser.nik
        await this.$emit('update-role', {
          userId,
          role: this.selectedRole,
          user: this.editingUser
        })
        this.closeRoleModal()
      } catch (error) {
        console.error('Error saving role:', error)
        alert('Gagal menyimpan role user')
      } finally {
        this.saving = false
      }
    }
  }
}
</script>

<style scoped>
.users-page {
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

.desktop-view {
  display: block;
}

.mobile-view {
  display: none;
}

.users-table-container {
  background: #fff;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  overflow: hidden;
}

.users-table {
  width: 100%;
  border-collapse: collapse;
}

.users-table thead {
  background: #f8fafc;
  border-bottom: 2px solid #e5e7eb;
}

.users-table th {
  padding: 16px;
  text-align: left;
  font-size: 12px;
  font-weight: 600;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.users-table td {
  padding: 16px;
  border-bottom: 1px solid #e5e7eb;
  font-size: 14px;
  color: #0f172a;
}

.users-table tbody tr:hover {
  background: #f8fafc;
}

.users-table tbody tr:last-child td {
  border-bottom: none;
}

.name-cell {
  max-width: 300px;
}

.user-name {
  font-weight: 500;
  color: #0f172a;
}

.role-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
}

.role-badge.role-admin {
  background: #fef2f2;
  color: #dc2626;
}

.role-badge.role-moderator {
  background: #fef3c7;
  color: #d97706;
}

.role-badge.role-user {
  background: #f0f9ff;
  color: #0284c7;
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

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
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

/* Modal Styles */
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
  z-index: 1000;
  backdrop-filter: blur(4px);
}

.modal-content {
  background: #fff;
  border-radius: 12px;
  width: 90%;
  max-width: 500px;
  max-height: 90vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid #e5e7eb;
}

.modal-title {
  font-size: 20px;
  font-weight: 600;
  color: #0f172a;
  margin: 0;
}

.modal-close {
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

.modal-close:hover {
  background: #f3f4f6;
  color: #0f172a;
}

.modal-body {
  padding: 24px;
  flex: 1;
  overflow-y: auto;
}

.user-info {
  background: #f8fafc;
  padding: 16px;
  border-radius: 8px;
  margin-bottom: 24px;
}

.user-info p {
  margin: 8px 0;
  color: #0f172a;
  font-size: 14px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 500;
  color: #0f172a;
}

.form-select {
  width: 100%;
  padding: 10px 12px;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
  background: #fff;
  color: #0f172a;
}

.form-select:focus {
  border-color: #667eea;
}

.modal-footer {
  display: flex;
  gap: 12px;
  padding: 20px 24px;
  border-top: 1px solid #e5e7eb;
  justify-content: flex-end;
}

.btn-cancel,
.btn-save {
  padding: 10px 20px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
}

.btn-cancel {
  background: #f3f4f6;
  color: #64748b;
}

.btn-cancel:hover {
  background: #e5e7eb;
}

.btn-save {
  background: #667eea;
  color: #fff;
}

.btn-save:hover:not(:disabled) {
  background: #5568d3;
}

.btn-save:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Mobile Card Styles */
.user-card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 12px;
  display: flex;
  gap: 12px;
  align-items: center;
  transition: all 0.2s;
}

.user-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.user-card-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.user-card-content {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.user-card-header {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.card-user-name {
  font-size: 15px;
  font-weight: 600;
  color: #0f172a;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.card-user-nik {
  font-size: 12px;
  color: #64748b;
}

.user-card-role {
  display: flex;
  align-items: center;
}

.role-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.role-badge.role-admin {
  background: #fef2f2;
  color: #dc2626;
}

.role-badge.role-moderator {
  background: #fef3c7;
  color: #d97706;
}

.role-badge.role-user {
  background: #f0f9ff;
  color: #0284c7;
}

.user-card-actions {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}

.card-action-btn {
  width: 36px;
  height: 36px;
  border-radius: 8px;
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
  margin: 0;
}

@media (max-width: 1024px) {
  .desktop-view {
    display: none;
  }
  
  .mobile-view {
    display: block;
  }
  
  .users-page {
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
  .users-page {
    padding: 12px;
  }
  
  .page-title {
    font-size: 20px;
  }
  
  .card-user-name {
    font-size: 14px;
  }
  
  .card-user-nik {
    font-size: 11px;
  }
  
  .user-card {
    padding: 12px;
  }
  
  .user-card-avatar {
    width: 40px;
    height: 40px;
  }
  
  .modal-content {
    width: 95%;
    max-height: 95vh;
  }
}
</style>

