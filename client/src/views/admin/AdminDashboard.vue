<template>
  <div class="admin-dashboard">
    <header class="dashboard-header">
      <div>
        <h1>Admin Control Center</h1>
        <p>Monitor the ShoeSprint storefront at a glance.</p>
      </div>
    </header>

    <section class="stats-grid">
      <article class="stat-card">
        <span class="label">Active Products</span>
        <span class="value">{{ productCount }}</span>
        <span class="hint">Includes all published shoes</span>
      </article>

      <article class="stat-card">
        <span class="label">Registered Runners</span>
        <span class="value">{{ userCount }}</span>
        <span class="hint">Accounts in the system</span>
      </article>

      <article class="stat-card warning">
        <span class="label">Banned Accounts</span>
        <span class="value">{{ bannedCount }}</span>
        <span class="hint">Users blocked from purchasing</span>
      </article>
    </section>

    <section class="next-steps">
      <h2>Next actions</h2>
      <ul>
        <li>
          <router-link to="/admin/products">Manage product catalog</router-link>
        </li>
        <li>
          <router-link to="/admin/users">Review user accounts</router-link>
        </li>
      </ul>
    </section>
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex'

export default {
  name: 'AdminDashboard',
  computed: {
    ...mapState(['adminUsers', 'adminProducts']),
    productCount() {
      return this.adminProducts.length
    },
    userCount() {
      return this.adminUsers.length
    },
    bannedCount() {
      return this.adminUsers.filter(user => user.is_banned).length
    }
  },
  methods: {
    ...mapActions(['fetchAdminUsers', 'fetchAdminProducts']),
    async loadData() {
      await Promise.all([
        this.fetchAdminProducts(),
        this.fetchAdminUsers()
      ])
    }
  },
  mounted() {
    this.loadData()
  }
}
</script>

<style scoped>
.admin-dashboard {
  padding: 2rem;
  max-width: 1000px;
  margin: 0 auto;
}

.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.dashboard-header h1 {
  font-size: 2.2rem;
  margin: 0;
  color: #111827;
}

.dashboard-header p {
  color: #4b5563;
  margin: 0.25rem 0 0;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.stat-card {
  background: #ffffff;
  border-radius: 16px;
  padding: 1.5rem;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.08);
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.stat-card.warning {
  border: 1px solid rgba(239, 68, 68, 0.4);
  background: #fef2f2;
}

.label {
  font-size: 0.9rem;
  text-transform: uppercase;
  color: #6b7280;
  letter-spacing: 0.08em;
}

.value {
  font-size: 2.4rem;
  font-weight: 700;
  color: #1f2937;
}

.stat-card.warning .value {
  color: #b91c1c;
}

.hint {
  font-size: 0.85rem;
  color: #6b7280;
}

.next-steps h2 {
  font-size: 1.4rem;
  margin-bottom: 1rem;
  color: #111827;
}

.next-steps ul {
  list-style: disc;
  padding-left: 1.25rem;
  color: #1f2937;
}

.next-steps a {
  color: #2563eb;
  text-decoration: none;
}

.next-steps a:hover {
  text-decoration: underline;
}

@media (max-width: 640px) {
  .admin-dashboard {
    padding: 1.5rem 1rem;
  }

  .dashboard-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }

  .value {
    font-size: 2rem;
  }
}
</style>

