<template>
  <div class="register-page">
    <div class="register-container">
      <div class="register-card">
        <div class="register-header">
          <h1 class="register-title">Join Us Today</h1>
          <p class="register-subtitle">Create your account to get started</p>
        </div>
        
        <form @submit.prevent="register" class="register-form">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">First Name</label>
              <div class="input-wrapper">
                <i class="fas fa-user input-icon"></i>
                <input 
                  v-model="form.firstName" 
                  type="text" 
                  class="form-control" 
                  :class="{ 'is-invalid': errors.firstName }"
                  placeholder="Enter your first name"
                  required
                >
              </div>
              <div v-if="errors.firstName" class="invalid-feedback">{{ errors.firstName }}</div>
            </div>
            
            <div class="form-group">
              <label class="form-label">Last Name</label>
              <div class="input-wrapper">
                <i class="fas fa-user input-icon"></i>
                <input 
                  v-model="form.lastName" 
                  type="text" 
                  class="form-control" 
                  :class="{ 'is-invalid': errors.lastName }"
                  placeholder="Enter your last name"
                  required
                >
              </div>
              <div v-if="errors.lastName" class="invalid-feedback">{{ errors.lastName }}</div>
            </div>
          </div>
          
          <div class="form-group">
            <label class="form-label">Nickname</label>
            <div class="input-wrapper">
              <i class="fas fa-user-astronaut input-icon"></i>
              <input
                v-model="form.nickname"
                type="text"
                class="form-control"
                :class="{ 'is-invalid': errors.nickname }"
                placeholder="Choose a nickname"
                required
              >
            </div>
            <div v-if="errors.nickname" class="invalid-feedback">{{ errors.nickname }}</div>
          </div>

          <div class="form-group">
            <label class="form-label">Email Address</label>
            <div class="input-wrapper">
              <i class="fas fa-envelope input-icon"></i>
              <input 
                v-model="form.email" 
                type="email" 
                class="form-control" 
                :class="{ 'is-invalid': errors.email }"
                placeholder="Enter your email"
                required
              >
            </div>
            <div v-if="errors.email" class="invalid-feedback">{{ errors.email }}</div>
          </div>
          
          <div class="form-group">
            <label class="form-label">Password</label>
            <div class="input-wrapper">
              <i class="fas fa-lock input-icon"></i>
              <input 
                v-model="form.password" 
                type="password" 
                class="form-control" 
                :class="{ 'is-invalid': errors.password }"
                placeholder="Create a password"
                required
              >
            </div>
            <div v-if="errors.password" class="invalid-feedback">{{ errors.password }}</div>
          </div>
          
          <div class="form-group">
            <label class="form-label">Confirm Password</label>
            <div class="input-wrapper">
              <i class="fas fa-lock input-icon"></i>
              <input 
                v-model="form.confirmPassword" 
                type="password" 
                class="form-control" 
                :class="{ 'is-invalid': errors.confirmPassword }"
                placeholder="Confirm your password"
                required
              >
            </div>
            <div v-if="errors.confirmPassword" class="invalid-feedback">{{ errors.confirmPassword }}</div>
          </div>
          
          <div class="form-group">
            <label class="form-label">Phone Number (Optional)</label>
          <div class="form-group">
            <label class="form-label">Address (Optional)</label>
            <div class="input-wrapper">
              <i class="fas fa-map-marker-alt input-icon"></i>
              <input
                v-model="form.addressLine"
                type="text"
                class="form-control"
                placeholder="Street and number"
              >
            </div>
          </div>
            <div class="input-wrapper">
              <i class="fas fa-phone input-icon"></i>
              <input 
                v-model="form.phone" 
                type="tel" 
                class="form-control"
                placeholder="Enter your phone number"
              >
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label">City (Optional)</label>
              <div class="input-wrapper">
                <i class="fas fa-city input-icon"></i>
                <input
                  v-model="form.city"
                  type="text"
                  class="form-control"
                  placeholder="Enter your city"
                >
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Postal Code (Optional)</label>
              <div class="input-wrapper">
                <i class="fas fa-mail-bulk input-icon"></i>
                <input
                  v-model="form.postalCode"
                  type="text"
                  class="form-control"
                  placeholder="Postal code"
                >
              </div>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Country (Optional)</label>
            <div class="input-wrapper">
              <i class="fas fa-flag input-icon"></i>
              <input
                v-model="form.country"
                type="text"
                class="form-control"
                placeholder="Country"
              >
            </div>
          </div>
          
          <div v-if="error" class="alert alert-danger">{{ error }}</div>
          
          <button type="submit" class="register-btn" :disabled="loading">
            <span v-if="loading" class="spinner"></span>
            <span v-else>Create Account</span>
          </button>
        </form>
        
        <div class="register-footer">
          <p class="login-text">
            Already have an account? 
            <router-link to="/login" class="login-link">Sign in here</router-link>
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex'

export default {
  name: 'Register',
  data() {
    return {
      form: {
        firstName: '',
        lastName: '',
        nickname: '',
        email: '',
        password: '',
        confirmPassword: '',
        phone: '',
        addressLine: '',
        city: '',
        postalCode: '',
        country: ''
      },
      errors: {}
    }
  },
  computed: {
    ...mapState(['loading', 'error'])
  },
  methods: {
    ...mapActions(['register']),
    
    async register() {
      this.errors = {}
      
      // Validate passwords match
      if (this.form.password !== this.form.confirmPassword) {
        this.errors.confirmPassword = 'Passwords do not match'
        return
      }
      
      try {
        const payload = {
          firstName: this.form.firstName.trim(),
          lastName: this.form.lastName.trim(),
          nickname: this.form.nickname.trim(),
          email: this.form.email.trim(),
          password: this.form.password,
          phone: this.form.phone.trim() || null,
          addressLine: this.form.addressLine.trim() || null,
          city: this.form.city.trim() || null,
          postalCode: this.form.postalCode.trim() || null,
          country: this.form.country.trim() || null
        }

        await this.$store.dispatch('register', payload)
        this.$router.push('/')
      } catch (error) {
        if (error.response?.data?.errors) {
          this.errors = error.response.data.errors
        }
      }
    }
  }
}
</script>

<style scoped>
.register-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  position: relative;
  overflow: hidden;
}

.register-page::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grain" width="100" height="100" patternUnits="userSpaceOnUse"><circle cx="25" cy="25" r="1" fill="white" opacity="0.1"/><circle cx="75" cy="75" r="1" fill="white" opacity="0.1"/><circle cx="50" cy="10" r="0.5" fill="white" opacity="0.1"/><circle cx="10" cy="60" r="0.5" fill="white" opacity="0.1"/><circle cx="90" cy="40" r="0.5" fill="white" opacity="0.1"/></pattern></defs><rect width="100" height="100" fill="url(%23grain)"/></svg>');
  pointer-events: none;
}

.register-container {
  width: 100%;
  max-width: 500px;
  position: relative;
  z-index: 1;
}

.register-card {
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

.register-header {
  text-align: center;
  margin-bottom: 30px;
}

.register-title {
  font-size: 32px;
  font-weight: 700;
  color: #2d3748;
  margin-bottom: 8px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.register-subtitle {
  color: #718096;
  font-size: 16px;
  margin: 0;
}

.register-form {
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
}

.form-control:focus {
  outline: none;
  border-color: #667eea;
  background: white;
  box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.1);
  transform: translateY(-2px);
}

.form-control.is-invalid {
  border-color: #e53e3e;
  background: #fed7d7;
}

.invalid-feedback {
  color: #e53e3e;
  font-size: 14px;
  margin-top: 6px;
  font-weight: 500;
}

.register-btn {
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

.register-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 10px 25px rgba(102, 126, 234, 0.4);
}

.register-btn:active:not(:disabled) {
  transform: translateY(0);
}

.register-btn:disabled {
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

.register-footer {
  text-align: center;
  padding-top: 20px;
  border-top: 1px solid #e2e8f0;
}

.login-text {
  color: #718096;
  font-size: 14px;
  margin: 0;
}

.login-link {
  color: #667eea;
  text-decoration: none;
  font-weight: 600;
  transition: color 0.3s ease;
}

.login-link:hover {
  color: #764ba2;
  text-decoration: underline;
}

.alert {
  padding: 12px 16px;
  border-radius: 8px;
  margin-bottom: 20px;
  font-size: 14px;
  font-weight: 500;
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
  
  .register-card {
    padding: 30px 20px;
    margin: 10px;
  }
  
  .register-title {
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
  .register-container {
    max-width: 100%;
  }
}
</style>
