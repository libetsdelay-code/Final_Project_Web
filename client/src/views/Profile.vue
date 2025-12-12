<template>
  <section class="profile">
    <div class="container" v-if="user">
      <header class="page-header">
        <h1>Runner Profile</h1>
        <p>Manage your ShoeSprint identity and quick shortcuts.</p>
      </header>

      <div class="grid">
        <article class="card identity">
          <h2>Identity</h2>
          <dl>
            <div>
              <dt>Nickname</dt>
              <dd>{{ user.nickname }}</dd>
            </div>
            <div>
              <dt>Full name</dt>
              <dd>{{ user.firstName || '—' }} {{ user.lastName || '' }}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{{ user.email }}</dd>
            </div>
            <div>
              <dt>Role</dt>
              <dd>
                <span class="role-chip" :class="{ admin: user.isAdmin }">
                  {{ user.isAdmin ? 'Administrator' : 'Runner' }}
                </span>
              </dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>
                <span class="status-chip" :class="{ banned: user.isBanned }">
                  {{ user.isBanned ? 'Banned' : 'Active' }}
                </span>
              </dd>
            </div>
            <div>
              <dt>Member since</dt>
              <dd>{{ formatDate(user.createdAt) }}</dd>
            </div>
          </dl>
          <p v-if="user.isBanned" class="banned-note">
            Shopping is disabled while your account is banned. Contact support for help.
          </p>
        </article>

        <article class="card actions">
          <h2>Quick Actions</h2>
          <router-link class="btn primary" to="/orders">
            <i class="fas fa-receipt"></i>
            View orders
          </router-link>
          <router-link class="btn outline" to="/cart">
            <i class="fas fa-shopping-cart"></i>
            Review cart
          </router-link>
          <router-link class="btn outline" to="/products">
            <i class="fas fa-shoe-prints"></i>
            Continue shopping
          </router-link>
          <router-link v-if="user.isAdmin" class="btn outline" to="/admin">
            <i class="fas fa-tachometer-alt"></i>
            Admin dashboard
          </router-link>
        </article>
      </div>
    </div>
  </section>
</template>

<script>
import { mapGetters } from 'vuex'

export default {
  name: 'Profile',
  computed: {
    ...mapGetters(['user'])
  },
  methods: {
    formatDate(value) {
      if (!value) return '—'
      return new Date(value).toLocaleDateString()
    }
  }
}
</script>

<style scoped>
.profile {
  background: #f8fafc;
  min-height: 100vh;
  padding: 3rem 0;
}

.container {
  max-width: 960px;
  margin: 0 auto;
  padding: 0 1.5rem;
}

.page-header {
  text-align: center;
  margin-bottom: 2.5rem;
}

.page-header h1 {
  font-size: 2.3rem;
  color: #0f172a;
  margin-bottom: 0.4rem;
}

.page-header p {
  color: #475569;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
}

.card {
  background: #ffffff;
  border-radius: 18px;
  box-shadow: 0 20px 36px rgba(15, 23, 42, 0.08);
  padding: 1.75rem;
}

.card h2 {
  margin: 0 0 1.25rem;
  color: #0f172a;
}

.identity dl {
  display: grid;
  gap: 1.1rem;
  margin: 0;
}

.identity dt {
  font-size: 0.85rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #64748b;
}

.identity dd {
  margin: 0.25rem 0 0;
  font-size: 1.05rem;
  color: #0f172a;
  font-weight: 600;
}

.role-chip,
.status-chip {
  display: inline-block;
  padding: 0.35rem 0.8rem;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 600;
}

.role-chip {
  background: rgba(59, 130, 246, 0.15);
  color: #1d4ed8;
}

.role-chip.admin {
  background: rgba(99, 102, 241, 0.2);
  color: #4c1d95;
}

.status-chip {
  background: rgba(16, 185, 129, 0.18);
  color: #047857;
}

.status-chip.banned {
  background: rgba(248, 113, 113, 0.2);
  color: #b91c1c;
}

.banned-note {
  margin-top: 1.5rem;
  color: #b91c1c;
  font-weight: 500;
  font-size: 0.9rem;
}

.actions {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.btn {
  border: none;
  border-radius: 999px;
  padding: 0.75rem 1.4rem;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  text-decoration: none;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.btn.primary {
  background: linear-gradient(135deg, #2563eb, #7c3aed);
  color: #ffffff;
  box-shadow: 0 12px 24px rgba(37, 99, 235, 0.25);
}

.btn.outline {
  border: 1px solid #cbd5f5;
  color: #1f2937;
  background: transparent;
}

.btn:hover {
  transform: translateY(-2px);
}

@media (max-width: 600px) {
  .page-header h1 {
    font-size: 2rem;
  }

  .grid {
    gap: 1.2rem;
  }
}
</style>
