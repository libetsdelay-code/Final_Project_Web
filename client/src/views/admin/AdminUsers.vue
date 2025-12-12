<template>
  <div class="admin-users">
    <header class="page-header">
      <div>
        <h1>User Directory</h1>
        <p>Manage runner accounts and enforce store policies.</p>
      </div>
      <input
        v-model="searchTerm"
        type="search"
        placeholder="Search by email or nickname..."
        class="search"
      />
    </header>

    <section class="card">
      <header class="card-header">
        <h2>Accounts</h2>
        <span>{{ filteredUsers.length }} users</span>
      </header>

      <table class="users-table">
        <thead>
          <tr>
            <th>Nickname</th>
            <th>Email</th>
            <th>Joined</th>
            <th>Status</th>
            <th class="actions-column">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="user in filteredUsers" :key="user.id">
            <td>
              <strong>{{ user.nickname }}</strong>
              <small v-if="user.first_name || user.last_name">
                {{ user.first_name }} {{ user.last_name }}
              </small>
            </td>
            <td>{{ user.email }}</td>
            <td>{{ formatDate(user.created_at) }}</td>
            <td>
              <span
                class="tag"
                :class="{
                  admin: user.is_admin,
                  banned: user.is_banned
                }"
              >
                <template v-if="user.is_admin">Admin</template>
                <template v-else-if="user.is_banned">Banned</template>
                <template v-else>Active</template>
              </span>
            </td>
            <td class="actions-column">
              <div v-if="!user.is_admin" class="actions">
                <button
                  class="secondary"
                  @click="toggleBan(user)"
                >
                  {{ user.is_banned ? 'Unban' : 'Ban' }}
                </button>
              </div>
              <div v-else class="actions">
                <small class="muted">Owner</small>
              </div>
            </td>
          </tr>
          <tr v-if="filteredUsers.length === 0">
            <td colspan="5" class="empty-state">
              No users match your search.
            </td>
          </tr>
        </tbody>
      </table>
    </section>
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex'

export default {
  name: 'AdminUsers',
  data() {
    return {
      searchTerm: ''
    }
  },
  computed: {
    ...mapState(['adminUsers']),
    filteredUsers() {
      if (!this.searchTerm) return this.adminUsers
      const term = this.searchTerm.toLowerCase()
      return this.adminUsers.filter(user =>
        [user.email, user.nickname]
          .filter(Boolean)
          .some(field => field.toLowerCase().includes(term))
      )
    }
  },
  methods: {
    ...mapActions(['fetchAdminUsers', 'toggleUserBan']),
    formatDate(value) {
      return new Date(value).toLocaleDateString()
    },
    async toggleBan(user) {
      await this.toggleUserBan({ userId: user.id, isBanned: !user.is_banned })
    }
  },
  mounted() {
    this.fetchAdminUsers()
  }
}
</script>

<style scoped>
.admin-users {
  padding: 2rem;
  max-width: 1000px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.page-header {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;
  align-items: center;
}

.page-header h1 {
  font-size: 2rem;
  margin: 0;
  color: #111827;
}

.page-header p {
  color: #4b5563;
  margin: 0.3rem 0 0;
}

.search {
  border-radius: 999px;
  border: 1px solid #d1d5db;
  padding: 0.65rem 1.1rem;
  min-width: 260px;
  font-size: 0.95rem;
}

.card {
  background: #ffffff;
  border-radius: 16px;
  box-shadow: 0 15px 35px rgba(15, 23, 42, 0.08);
  padding: 1.75rem;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.card-header h2 {
  margin: 0;
  font-size: 1.3rem;
  color: #111827;
}

.users-table {
  width: 100%;
  border-collapse: collapse;
}

.users-table th,
.users-table td {
  padding: 0.9rem 0.6rem;
  border-bottom: 1px solid #e5e7eb;
  text-align: left;
}

.users-table th {
  font-size: 0.85rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #6b7280;
  font-weight: 600;
}

.users-table tbody tr:hover {
  background: #f9fafb;
}

.tag {
  display: inline-flex;
  align-items: center;
  padding: 0.35rem 0.75rem;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 600;
  background: rgba(16, 185, 129, 0.12);
  color: #047857;
}

.tag.admin {
  background: rgba(14, 116, 144, 0.18);
  color: #0f172a;
}

.tag.banned {
  background: rgba(239, 68, 68, 0.15);
  color: #b91c1c;
}

.actions {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.secondary {
  border: none;
  padding: 0.45rem 1.1rem;
  border-radius: 999px;
  background: #e5e7eb;
  color: #1f2937;
  font-weight: 600;
  cursor: pointer;
}

.muted {
  color: #9ca3af;
}

.empty-state {
  text-align: center;
  padding: 2rem 1rem;
  color: #6b7280;
  font-style: italic;
}

@media (max-width: 768px) {
  .admin-users {
    padding: 1.5rem 1rem;
  }

  .page-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .search {
    width: 100%;
  }

  .actions {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>

