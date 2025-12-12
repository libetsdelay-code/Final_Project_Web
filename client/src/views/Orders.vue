<template>
  <section class="orders">
    <div class="container">
      <header class="page-header">
        <h1>Order History</h1>
        <p>Track the journey of your ShoeSprint purchases.</p>
      </header>

      <div v-if="loading" class="loading">
        <div class="spinner"></div>
      </div>

      <div v-else-if="orders.length === 0" class="empty-state">
        <h3>No orders yet</h3>
        <p>Lace up a new pair to see them listed here.</p>
        <router-link class="btn primary" to="/products">Browse products</router-link>
      </div>

      <div v-else class="order-list">
        <article
          v-for="order in orders"
          :key="order.id"
          class="order-card"
        >
          <header class="order-header" @click="toggleDetails(order.id)">
            <div>
              <h2>Order {{ order.order_number }}</h2>
              <p>Placed on {{ formatDate(order.created_at) }}</p>
            </div>
            <div class="status-group">
              <span class="status-badge" :class="order.status">{{ order.status }}</span>
              <span class="payment-badge" :class="order.payment_status">{{ order.payment_status }}</span>
              <button class="chevron" aria-label="Toggle details">
                <i :class="expandedId === order.id ? 'fas fa-chevron-up' : 'fas fa-chevron-down'"></i>
              </button>
            </div>
          </header>

      <section v-if="expandedId === order.id" class="order-body">
            <div class="summary">
              <div>
                <span>Total</span>
                <strong>€{{ formatPrice(order.total_amount) }}</strong>
              </div>
              <div>
                <span>Delivery</span>
                <strong>{{ order.shipping_city || 'Pending address' }}</strong>
              </div>
            </div>
            <ul class="items">
              <li v-for="item in orderItems[order.id] || []" :key="item.id">
                <div>
                  <h3>{{ item.product_name }}</h3>
                  <p>Size: {{ item.shoe_size || 'N/A' }} • Color: {{ item.color || 'Default' }}</p>
                  <p>Qty: {{ item.quantity }}</p>
                </div>
                <strong>€{{ formatPrice(item.unit_price * item.quantity) }}</strong>
              </li>
            </ul>
            <p v-if="!orderItems[order.id]" class="loading-details">Loading items…</p>
          </section>
        </article>
      </div>
    </div>
  </section>
</template>

<script>
import { mapState, mapActions } from 'vuex'

export default {
  name: 'Orders',
  data() {
    return {
      loading: true,
      expandedId: null,
      orderItems: {}
    }
  },
  computed: {
    ...mapState(['orders'])
  },
  async mounted() {
    try {
      await this.fetchOrders()
    } finally {
      this.loading = false
    }
  },
  methods: {
    ...mapActions(['fetchOrders', 'fetchOrderDetails']),
    formatDate(value) {
      return new Date(value).toLocaleString()
    },
    formatPrice(value) {
      return Number(value || 0).toFixed(2)
    },
    async toggleDetails(orderId) {
      if (this.expandedId === orderId) {
        this.expandedId = null
        return
      }
      this.expandedId = orderId
      if (!this.orderItems[orderId]) {
        const data = await this.fetchOrderDetails(orderId)
        this.orderItems[orderId] = data?.items || []
      }
    }
  }
}
</script>

<style scoped>
.orders {
  background: #f1f5f9;
  min-height: 100vh;
  padding: 3rem 0;
}

.container {
  max-width: 900px;
  margin: 0 auto;
  padding: 0 1.5rem;
}

.page-header {
  text-align: center;
  margin-bottom: 2rem;
}

.page-header h1 {
  font-size: 2.1rem;
  color: #0f172a;
  margin-bottom: 0.4rem;
}

.page-header p {
  color: #475569;
}

.loading {
  display: flex;
  justify-content: center;
  padding: 4rem 0;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid rgba(37, 99, 235, 0.2);
  border-top-color: #2563eb;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.empty-state {
  background: #ffffff;
  border-radius: 18px;
  padding: 3rem 2rem;
  text-align: center;
  box-shadow: 0 18px 30px rgba(15, 23, 42, 0.08);
}

.order-list {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.order-card {
  background: #ffffff;
  border-radius: 18px;
  box-shadow: 0 18px 30px rgba(15, 23, 42, 0.08);
  overflow: hidden;
}

.order-header {
  padding: 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
  background: linear-gradient(135deg, rgba(37, 99, 235, 0.12), rgba(99, 102, 241, 0.12));
}

.order-header h2 {
  margin: 0;
  color: #0f172a;
}

.order-header p {
  margin: 0.3rem 0 0;
  color: #475569;
  font-size: 0.9rem;
}

.status-group {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

.status-badge,
.payment-badge {
  padding: 0.35rem 0.75rem;
  border-radius: 999px;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  font-weight: 700;
}

.status-badge.pending {
  background: rgba(250, 204, 21, 0.2);
  color: #92400e;
}

.status-badge.paid,
.status-badge.completed {
  background: rgba(16, 185, 129, 0.2);
  color: #047857;
}

.status-badge.cancelled {
  background: rgba(248, 113, 113, 0.25);
  color: #b91c1c;
}

.payment-badge.pending {
  background: rgba(251, 191, 36, 0.2);
  color: #92400e;
}

.payment-badge.paid {
  background: rgba(16, 185, 129, 0.2);
  color: #065f46;
}

.payment-badge.failed {
  background: rgba(248, 113, 113, 0.25);
  color: #991b1b;
}

.chevron {
  background: none;
  border: none;
  color: #1f2937;
  cursor: pointer;
  font-size: 1rem;
}

.order-body {
  padding: 1.5rem;
}

.summary {
  display: flex;
  gap: 2rem;
  flex-wrap: wrap;
  margin-bottom: 1.5rem;
}

.summary span {
  display: block;
  color: #475569;
  font-size: 0.85rem;
}

.summary strong {
  color: #0f172a;
  font-size: 1.1rem;
}

.items {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.items li {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  border-bottom: 1px solid #e2e8f0;
  padding-bottom: 1rem;
}

.items li:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.items h3 {
  margin: 0 0 0.3rem;
  color: #0f172a;
}

.items p {
  margin: 0.1rem 0;
  color: #475569;
  font-size: 0.9rem;
}

.loading-details {
  color: #64748b;
  font-size: 0.9rem;
}

.btn {
  border: none;
  border-radius: 999px;
  padding: 0.75rem 1.2rem;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  text-decoration: none;
}

.btn.primary {
  background: linear-gradient(135deg, #2563eb, #7c3aed);
  color: #ffffff;
  box-shadow: 0 12px 24px rgba(37, 99, 235, 0.25);
}

@media (max-width: 640px) {
  .order-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.75rem;
  }

  .status-group {
    align-self: flex-end;
  }

  .items li {
    flex-direction: column;
  }
}
</style>
