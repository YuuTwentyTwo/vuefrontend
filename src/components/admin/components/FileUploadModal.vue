<template>
  <div class="modal-overlay" @click="closeModal">
    <div class="modal-content" @click.stop>
      <div class="modal-header">
        <h3>Upload File</h3>
        <button @click="closeModal" class="modal-close-btn">
          <X :size="24" stroke-width="2" />
        </button>
      </div>
      
      <form @submit.prevent.stop="handleSubmit" class="modal-form" novalidate>
        <div class="form-group">
          <label>Nama File *</label>
          <input
            v-model="fileName"
            type="text"
            class="form-input"
            placeholder="Masukkan nama file"
            required
          />
          <small class="form-hint">Nama file yang akan ditampilkan (ekstensi akan ditambahkan otomatis)</small>
        </div>
        
        <div class="form-group">
          <label>File *</label>
          <div class="file-upload-area" :class="{ 'drag-over': isDragging }" 
               @drop="handleDrop"
               @dragover.prevent="isDragging = true"
               @dragleave="isDragging = false">
            <input
              ref="fileInput"
              type="file"
              @change="handleFileSelect"
              class="file-input"
            />
            <div v-if="!selectedFile" class="upload-placeholder">
              <Upload :size="48" stroke-width="2" />
              <p>Klik untuk memilih file atau drag & drop</p>
              <p class="hint">Semua jenis file diizinkan (maks. 100MB)</p>
            </div>
            <div v-else class="selected-file">
              <component :is="getFileIcon(selectedFile.name)" :size="24" stroke-width="2" />
              <div class="file-info">
                <p class="file-name">{{ selectedFile.name }}</p>
                <p class="file-size">{{ formatFileSize(selectedFile.size) }}</p>
              </div>
              <button type="button" @click="removeFile" class="remove-btn">
                <X :size="20" stroke-width="2" />
              </button>
            </div>
          </div>
        </div>
        
        <div v-if="errorMessage" class="error-message">
          {{ errorMessage }}
        </div>
        
        <div class="modal-actions">
          <button type="button" @click="closeModal" class="btn-cancel">
            Batal
          </button>
          <button type="submit" class="btn-submit" :disabled="submitting || !selectedFile || !fileName.trim()">
            <span v-if="submitting">Mengupload...</span>
            <span v-else>Upload</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script>
import axios from 'axios'
import { X, Upload, File } from 'lucide-vue-next'

export default {
  name: 'FileUploadModal',
  components: {
    X,
    Upload,
    File
  },
  data() {
    return {
      fileName: '',
      selectedFile: null,
      submitting: false,
      isDragging: false,
      errorMessage: ''
    }
  },
  methods: {
    closeModal() {
      this.$emit('close')
    },
    handleFileSelect(event) {
      const file = event.target.files[0]
      if (file) {
        this.selectFile(file)
      }
    },
    handleDrop(event) {
      event.preventDefault()
      this.isDragging = false
      const file = event.dataTransfer.files[0]
      if (file) {
        this.selectFile(file)
      }
    },
    selectFile(file) {
      // Validate file size (100MB)
      const maxSize = 100 * 1024 * 1024
      if (file.size > maxSize) {
        this.errorMessage = 'Ukuran file terlalu besar. Maksimal 100MB'
        return
      }
      
      this.selectedFile = file
      this.errorMessage = ''
      
      // Auto-fill filename if empty
      if (!this.fileName.trim()) {
        const ext = file.name.split('.').pop()
        this.fileName = file.name.replace(`.${ext}`, '')
      }
    },
    removeFile() {
      this.selectedFile = null
      if (this.$refs.fileInput) {
        this.$refs.fileInput.value = ''
      }
      this.errorMessage = ''
    },
    formatFileSize(bytes) {
      if (bytes === 0) return '0 Bytes'
      const k = 1024
      const sizes = ['Bytes', 'KB', 'MB', 'GB']
      const i = Math.floor(Math.log(bytes) / Math.log(k))
      return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
    },
    getFileIcon(fileName) {
      // Return File icon as default, will be handled by FilesPage
      return 'File'
    },
    getApiUrl() {
      // Use VITE_WEBSITE_API_URL or VITE_API_URL for website backend
      return import.meta.env.VITE_WEBSITE_API_URL || 
             import.meta.env.VITE_API_URL || 
             (import.meta.env.MODE === 'production' ? 'https://archive.4yuu.xyz' : 'http://localhost:2700')
    },
    async handleSubmit(event) {
      // Prevent double submit
      if (event) {
        event.preventDefault()
        event.stopPropagation()
      }
      
      if (this.submitting) {
        return
      }
      
      // Validation
      if (!this.fileName || !this.fileName.trim()) {
        this.errorMessage = 'Nama file harus diisi'
        return
      }
      
      if (!this.selectedFile) {
        this.errorMessage = 'File harus dipilih'
        return
      }
      
      this.errorMessage = ''
      this.submitting = true
      
      try {
        const formData = new FormData()
        formData.append('file', this.selectedFile)
        formData.append('fileName', this.fileName.trim())
        
        const response = await axios.post(`${this.getApiUrl()}/admin/files`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        })
        
        if (response.data && response.data.success) {
          this.$emit('uploaded', response.data.file)
          this.closeModal()
          // Reset form
          this.fileName = ''
          this.selectedFile = null
          if (this.$refs.fileInput) {
            this.$refs.fileInput.value = ''
          }
        } else {
          this.errorMessage = response.data?.message || 'Gagal mengupload file'
        }
      } catch (error) {
        console.error('Error uploading file:', error)
        this.errorMessage = error.response?.data?.message || error.message || 'Gagal mengupload file'
      } finally {
        this.submitting = false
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
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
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

.modal-form {
  padding: 24px;
}

.form-group {
  margin-bottom: 24px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 600;
  color: #0f172a;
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
}

.form-hint {
  display: block;
  margin-top: 6px;
  font-size: 12px;
  color: #64748b;
}

.file-upload-area {
  border: 2px dashed #cbd5e1;
  border-radius: 8px;
  padding: 32px;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
}

.file-upload-area:hover,
.file-upload-area.drag-over {
  border-color: #667eea;
  background: #f8fafc;
}

.file-input {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
}

.upload-placeholder {
  pointer-events: none;
}

.upload-placeholder svg {
  color: #94a3b8;
  margin-bottom: 16px;
}

.upload-placeholder p {
  margin: 8px 0;
  color: #64748b;
  font-size: 14px;
}

.upload-placeholder .hint {
  font-size: 12px;
  color: #94a3b8;
}

.selected-file {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
}

.selected-file svg {
  color: #667eea;
  flex-shrink: 0;
}

.file-info {
  flex: 1;
  text-align: left;
}

.file-name {
  margin: 0 0 4px 0;
  font-size: 14px;
  font-weight: 600;
  color: #0f172a;
}

.file-size {
  margin: 0;
  font-size: 12px;
  color: #64748b;
}

.remove-btn {
  background: #fee2e2;
  border: none;
  border-radius: 6px;
  padding: 8px;
  cursor: pointer;
  color: #dc2626;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.remove-btn:hover {
  background: #fecaca;
}

.error-message {
  padding: 12px 16px;
  background: #fee2e2;
  border: 1px solid #fecaca;
  border-radius: 8px;
  color: #dc2626;
  font-size: 14px;
  margin-bottom: 16px;
}

.modal-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 24px;
}

.btn-cancel,
.btn-submit {
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-cancel {
  background: #f1f5f9;
  color: #64748b;
}

.btn-cancel:hover {
  background: #e2e8f0;
}

.btn-submit {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
}

.btn-submit:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4);
}

.btn-submit:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
