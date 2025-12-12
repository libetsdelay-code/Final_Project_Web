<template>
  <div>
    <nav class="navbar">
      <div class="container">
        <div class="d-flex justify-content-between align-items-center">
          <button @click="toggleSidebar" class="hamburger-btn" aria-label="Open navigation">
            <i class="fas fa-bars"></i>
          </button>

          <router-link to="/" class="navbar-brand">
            <i class="fas fa-shoe-prints"></i>
            ShoeSprint Run Shop
          </router-link>

          <router-link
            v-if="isAuthenticated"
            to="/cart"
            class="cart-icon cart-badge"
            :class="{ disabled: isBanned }"
            aria-label="Cart"
            :aria-disabled="isBanned"
          >
            <i class="fas fa-shopping-cart"></i>
            <span v-if="cartItemCount > 0" class="cart-count">{{ cartItemCount }}</span>
          </router-link>
        </div>
      </div>
    </nav>

    <div v-if="sidebarOpen" class="sidebar-overlay" @click="closeSidebar" />

    <aside class="sidebar" :class="{ 'sidebar-open': sidebarOpen }" aria-label="Sidebar navigation">
      <div class="sidebar-header">
        <h3 class="sidebar-title">
          <i class="fas fa-shoe-prints"></i>
          Menu
        </h3>
        <button @click="closeSidebar" class="close-btn" aria-label="Close navigation">
          <i class="fas fa-times"></i>
        </button>
      </div>

      <nav class="sidebar-nav">
        <ul class="sidebar-menu">
          <li class="menu-item">
            <router-link to="/" class="menu-link" @click="closeSidebar">
              <i class="fas fa-home"></i>
              <span>Home</span>
            </router-link>
          </li>

          <li class="menu-item">
            <router-link to="/products" class="menu-link" @click="closeSidebar">
              <i class="fas fa-running"></i>
              <span>Running Shoes</span>
            </router-link>
          </li>

          <li v-if="isAuthenticated" class="menu-item" :class="{ disabled: isBanned }">
            <router-link to="/cart" class="menu-link" @click="closeSidebar">
              <i class="fas fa-shopping-cart"></i>
              <span>My Cart</span>
              <span v-if="cartItemCount > 0" class="item-count">{{ cartItemCount }}</span>
            </router-link>
          </li>

          <li class="menu-item">
            <router-link to="/contact" class="menu-link" @click="closeSidebar">
              <i class="fas fa-envelope"></i>
              <span>Contact</span>
            </router-link>
          </li>

          <li class="menu-divider"></li>

          <li v-if="isAuthenticated" class="menu-item profile-label">
            <div class="profile-chip">
              <i class="fas fa-user-circle"></i>
              <div class="profile-meta">
                <span>{{ user?.nickname || user?.email }}</span>
                <small v-if="user?.email">{{ user.email }}</small>
              </div>
              <small v-if="isBanned" class="banned-flag">Banned</small>
            </div>
          </li>

          <template v-if="!isAuthenticated">
            <li class="menu-item">
              <router-link to="/login" class="menu-link" @click="closeSidebar">
                <i class="fas fa-sign-in-alt"></i>
                <span>Login</span>
              </router-link>
            </li>
            <li class="menu-item">
              <router-link to="/register" class="menu-link" @click="closeSidebar">
                <i class="fas fa-user-plus"></i>
                <span>Register</span>
              </router-link>
            </li>
          </template>

          <template v-else>
            <li class="menu-item">
              <router-link to="/profile" class="menu-link" @click="closeSidebar">
                <i class="fas fa-id-badge"></i>
                <span>Profile</span>
              </router-link>
            </li>

            <li class="menu-item">
              <router-link to="/orders" class="menu-link" @click="closeSidebar">
                <i class="fas fa-boxes"></i>
                <span>Orders</span>
              </router-link>
            </li>

            <li v-if="isAdmin" class="menu-divider"></li>

            <li v-if="isAdmin" class="menu-item">
              <router-link to="/admin" class="menu-link" @click="closeSidebar">
                <i class="fas fa-tachometer-alt"></i>
                <span>Admin Dashboard</span>
              </router-link>
            </li>
            <li v-if="isAdmin" class="menu-item">
              <router-link to="/admin/products" class="menu-link" @click="closeSidebar">
                <i class="fas fa-shoe-prints"></i>
                <span>Manage Products</span>
              </router-link>
            </li>
            <li v-if="isAdmin" class="menu-item">
              <router-link to="/admin/users" class="menu-link" @click="closeSidebar">
                <i class="fas fa-users-cog"></i>
                <span>Manage Users</span>
              </router-link>
            </li>

            <li class="menu-item">
              <a href="#" class="menu-link" @click.prevent="logoutAndClose">
                <i class="fas fa-sign-out-alt"></i>
                <span>Logout</span>
              </a>
            </li>
          </template>
        </ul>
      </nav>
    </aside>
  </div>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'

export default {
  name: 'Navbar',
  data() {
    return {
      sidebarOpen: false,
      clickHandler: null,
      keyHandler: null
    }
  },
  computed: {
    ...mapGetters(['isAuthenticated', 'cartItemCount', 'isAdmin', 'isBanned', 'user'])
  },
  methods: {
    ...mapActions(['logout']),
    toggleSidebar() {
      this.sidebarOpen = !this.sidebarOpen
    },
    closeSidebar() {
      this.sidebarOpen = false
    },
    async logoutAndClose() {
      await this.logout()
      this.closeSidebar()
    }
  },
  mounted() {
    this.clickHandler = (event) => {
      if (
        this.sidebarOpen &&
        !event.target.closest('.sidebar') &&
        !event.target.closest('.hamburger-btn')
      ) {
        this.closeSidebar()
      }
    }
    this.keyHandler = (event) => {
      if (event.key === 'Escape' && this.sidebarOpen) {
        this.closeSidebar()
      }
    }
    document.addEventListener('click', this.clickHandler)
    document.addEventListener('keydown', this.keyHandler)
  },
  beforeUnmount() {
    document.removeEventListener('click', this.clickHandler)
    document.removeEventListener('keydown', this.keyHandler)
  }
}
</script>

<style scoped>
.navbar {
  background: linear-gradient(135deg, #0f172a, #1e3a8a);
  color: #ffffff;
  padding: 15px 0;
  box-shadow: 0 2px 14px rgba(15, 23, 42, 0.2);
  position: relative;
  z-index: 1000;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.d-flex {
  display: flex;
}

.justify-content-between {
  justify-content: space-between;
}

.align-items-center {
  align-items: center;
}

.hamburger-btn {
  background: none;
  border: none;
  color: inherit;
  font-size: 24px;
  cursor: pointer;
  padding: 8px;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.hamburger-btn:hover {
  background: rgba(255, 255, 255, 0.12);
  transform: scale(1.05);
}

.navbar-brand {
  font-size: 22px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  text-decoration: none;
  color: #ffffff;
  display: flex;
  align-items: center;
  gap: 12px;
}

.navbar-brand i {
  font-size: 24px;
}

.navbar-brand:hover {
  color: #e0e7ff;
}

.cart-icon {
  color: currentColor;
  text-decoration: none;
  font-size: 20px;
  padding: 8px;
  border-radius: 8px;
  transition: all 0.3s ease;
  position: relative;
}

.cart-icon:hover {
  background: rgba(255, 255, 255, 0.12);
}

.cart-icon.disabled {
  opacity: 0.45;
  pointer-events: none;
}

.cart-count {
  position: absolute;
  top: -5px;
  right: -5px;
  background: #f97316;
  color: #ffffff;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
}

.sidebar-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.55);
  backdrop-filter: blur(2px);
  z-index: 999;
}

.sidebar {
  position: fixed;
  top: 0;
  left: -320px;
  width: 320px;
  height: 100vh;
  background: linear-gradient(180deg, #111827, #1f2937);
  z-index: 1000;
  transition: left 0.28s ease;
  box-shadow: 12px 0 32px rgba(15, 23, 42, 0.35);
  overflow-y: auto;
  color: #e2e8f0;
}

.sidebar-open {
  left: 0;
}

.sidebar-header {
  padding: 22px 24px;
  background: rgba(30, 41, 59, 0.85);
  border-bottom: 1px solid rgba(148, 163, 184, 0.18);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.sidebar-title {
  font-size: 20px;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  color: #e0f2fe;
  text-transform: uppercase;
  letter-spacing: 0.12em;
}

.close-btn {
  background: none;
  border: none;
  color: #e2e8f0;
  font-size: 20px;
  cursor: pointer;
  padding: 6px;
  border-radius: 6px;
  transition: background 0.3s ease;
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.15);
}

.sidebar-nav {
  padding: 18px 0;
}

.sidebar-menu {
  list-style: none;
  margin: 0;
  padding: 0;
}

.menu-item {
  animation: slideInLeft 0.3s ease forwards;
  opacity: 0;
  transform: translateX(-16px);
}

.menu-item:nth-child(1) { animation-delay: 0.08s; }
.menu-item:nth-child(2) { animation-delay: 0.14s; }
.menu-item:nth-child(3) { animation-delay: 0.2s; }
.menu-item:nth-child(4) { animation-delay: 0.26s; }
.menu-item:nth-child(5) { animation-delay: 0.32s; }

.menu-link {
  display: flex;
  align-items: center;
  padding: 14px 24px;
  color: inherit;
  text-decoration: none;
  transition: background 0.25s ease, padding-left 0.2s ease;
  border-left: 3px solid transparent;
  position: relative;
}

.menu-link i {
  width: 26px;
  text-align: center;
  font-size: 18px;
  margin-right: 16px;
}

.menu-link:hover {
  background: rgba(59, 130, 246, 0.14);
  border-left-color: rgba(59, 130, 246, 0.6);
  padding-left: 28px;
}

.menu-link.router-link-active {
  background: rgba(59, 130, 246, 0.18);
  border-left-color: #3b82f6;
  color: #f1f5f9;
}

.item-count {
  background: rgba(99, 102, 241, 0.3);
  color: #ede9fe;
  border-radius: 999px;
  padding: 2px 10px;
  font-size: 12px;
  margin-left: auto;
}

.menu-divider {
  margin: 14px 20px;
  height: 1px;
  background: rgba(148, 163, 184, 0.18);
}

.profile-label {
  padding: 0 20px 12px;
  cursor: default;
}

.profile-chip {
  display: flex;
  gap: 12px;
  align-items: center;
  padding: 12px 16px;
  border-radius: 14px;
  background: rgba(59, 130, 246, 0.16);
  border: 1px solid rgba(59, 130, 246, 0.3);
  color: #e0f2fe;
}

.profile-chip i {
  font-size: 26px;
}

.profile-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.profile-meta span {
  font-weight: 600;
  font-size: 0.95rem;
}

.profile-meta small {
  font-size: 0.75rem;
  color: #cbd5f5;
}

.banned-flag {
  margin-left: auto;
  background: rgba(248, 113, 113, 0.28);
  color: #fca5a5;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 0.68rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.menu-item.disabled {
  opacity: 0.4;
  pointer-events: none;
}

.menu-item.disabled .menu-link {
  cursor: not-allowed;
}

@keyframes slideInLeft {
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@media (max-width: 768px) {
  .sidebar {
    width: 280px;
    left: -280px;
  }

  .navbar-brand {
    font-size: 20px;
  }

  .hamburger-btn {
    font-size: 22px;
  }
}

@media (max-width: 480px) {
  .sidebar {
    width: 100%;
    left: -100%;
  }

  .container {
    padding: 0 16px;
  }

  .navbar-brand {
    font-size: 18px;
  }
}
</style>
