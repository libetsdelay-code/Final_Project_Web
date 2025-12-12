  <template>
  <div class="contact-page">
    <div class="contact-container">
      <div class="contact-card">
        <div class="contact-header">
          <h1 class="contact-title">Get in Touch</h1>
          <p class="contact-subtitle">We'd love to hear from you. Send us a message!</p>
        </div>
        
        <form @submit.prevent="sendMessage" class="contact-form">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">First Name</label>
              <div class="input-wrapper">
                <i class="fas fa-user input-icon"></i>
                <input 
                  v-model="form.firstName" 
                  type="text" 
                  class="form-control" 
                  placeholder="Enter your first name"
                  required
                >
              </div>
            </div>
            
            <div class="form-group">
              <label class="form-label">Last Name</label>
              <div class="input-wrapper">
                <i class="fas fa-user input-icon"></i>
                <input 
                  v-model="form.lastName" 
                  type="text" 
                  class="form-control" 
                  placeholder="Enter your last name"
                  required
                >
              </div>
            </div>
          </div>
          
          <div class="form-group">
            <label class="form-label">Email Address</label>
            <div class="input-wrapper">
              <i class="fas fa-envelope input-icon"></i>
              <input 
                v-model="form.email" 
                type="email" 
                class="form-control" 
                placeholder="Enter your email"
                required
              >
            </div>
          </div>
          
          <div class="form-group">
            <label class="form-label">Subject</label>
            <div class="input-wrapper">
              <i class="fas fa-tag input-icon"></i>
              <input 
                v-model="form.subject" 
                type="text" 
                class="form-control" 
                placeholder="What's this about?"
                required
              >
            </div>
          </div>
          
          <div class="form-group">
            <label class="form-label">Message</label>
            <div class="input-wrapper">
              <i class="fas fa-comment input-icon"></i>
              <textarea 
                v-model="form.message" 
                class="form-control textarea" 
                placeholder="Tell us more..."
                rows="5"
                required
              ></textarea>
            </div>
          </div>
          
          <div v-if="error" class="alert alert-danger">{{ error }}</div>
          <div v-if="success" class="alert alert-success">{{ success }}</div>
          
          <button type="submit" class="contact-btn" :disabled="loading">
            <span v-if="loading" class="spinner"></span>
            <span v-else>Send Message</span>
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
import api from '../services/api'

export default {
  name: 'Contact',
  data() {
    return {
      form: {
        firstName: '',
        lastName: '',
        email: '',
        subject: '',
        message: ''
      },
      loading: false,
      error: null,
      success: null
    }
  },
  methods: {
    async sendMessage() {
      this.loading = true
      this.error = null
      this.success = null
      
      try {
        await api.post('/contact', {
          name: `${this.form.firstName} ${this.form.lastName}`,
          email: this.form.email,
          subject: this.form.subject,
          message: this.form.message
        })
        
        this.success = 'Message sent successfully! We\'ll get back to you soon.'
        this.form = {
          firstName: '',
          lastName: '',
          email: '',
          subject: '',
          message: ''
        }
      } catch (error) {
        this.error = error.response?.data?.message || 'Failed to send message'
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<style scoped>
.contact-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  position: relative;
  overflow: hidden;
}

.contact-page::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grain" width="100" height="100" patternUnits="userSpaceOnUse"><circle cx="25" cy="25" r="1" fill="white" opacity="0.1"/><circle cx="75" cy="75" r="1" fill="white" opacity="0.1"/><circle cx="50" cy="10" r="0.5" fill="white" opacity="0.1"/><circle cx="10" cy="60" r="0.5" fill="white" opacity="0.1"/><circle cx="90" cy="40" r="0.5" fill="white" opacity="0.1"/></pattern></defs><rect width="100" height="100" fill="url(%23grain)"/></svg>');
  pointer-events: none;
}

.contact-container {
  width: 100%;
  max-width: 600px;
  position: relative;
  z-index: 1;
}

.contact-card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  border-radius: 20px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  padding: 40px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  animation: slideUp 0.6s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.contact-header {
  text-align: center;
  margin-bottom: 30px;
}

.contact-title {
  font-size: 32px;
  font-weight: 700;
  color: #2d3748;
  margin-bottom: 8px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.contact-subtitle {
  color: #718096;
  font-size: 16px;
  margin: 0;
}

.contact-form {
  margin-bottom: 30px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 24px;
}

.form-group {
  margin-bottom: 24px;
}

.form-label {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  color: #2d3748;
  font-size: 14px;
}

.input-wrapper {
  position: relative;
}

.input-icon {
  position: absolute;
  left: 16px;
  top: 50%;
  transform: translateY(-50%);
  color: #a0aec0;
  font-size: 16px;
  z-index: 2;
}

.form-control {
  width: 100%;
  padding: 16px 16px 16px 48px;
  border: 2px solid #e2e8f0;
  border-radius: 12px;
  font-size: 16px;
  transition: all 0.3s ease;
  background: #f7fafc;
  color: #2d3748;
  font-family: inherit;
}

.form-control:focus {
  outline: none;
  border-color: #667eea;
  background: white;
  box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.1);
  transform: translateY(-2px);
}

.form-control.textarea {
  padding-top: 16px;
  padding-bottom: 16px;
  resize: vertical;
  min-height: 120px;
}

.contact-btn {
  width: 100%;
  padding: 16px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.contact-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 10px 25px rgba(102, 126, 234, 0.4);
}

.contact-btn:active:not(:disabled) {
  transform: translateY(0);
}

.contact-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.spinner {
  display: inline-block;
  width: 20px;
  height: 20px;
  border: 2px solid transparent;
  border-top: 2px solid white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.alert {
  padding: 12px 16px;
  border-radius: 8px;
  margin-bottom: 20px;
  font-size: 14px;
  font-weight: 500;
}

.alert-success {
  background: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}

.alert-danger {
  background: #fed7d7;
  color: #c53030;
  border: 1px solid #feb2b2;
}

@media (max-width: 768px) {
  .form-row {
    grid-template-columns: 1fr;
    gap: 0;
  }
  
  .contact-card {
    padding: 30px 20px;
    margin: 10px;
  }
  
  .contact-title {
    font-size: 28px;
  }
  
  .form-control {
    padding: 14px 14px 14px 44px;
  }
  
  .input-icon {
    left: 14px;
    font-size: 14px;
  }
}

@media (max-width: 480px) {
  .contact-container {
    max-width: 100%;
  }
}
</style>
