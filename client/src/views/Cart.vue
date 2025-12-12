<template>
  <section class="cart">
    <div class="container">
      <header class="page-header">
        <h1>Your Shoe Cart</h1>
        <p v-if="cart.length">Review sizes and colorways before lacing up.</p>
      </header>

      <div v-if="cart.length === 0" class="empty-state">
        <h3>Your cart is empty</h3>
        <p>Explore the collection and add your next pair of running shoes.</p>
        <router-link class="btn primary" to="/products">Browse Products</router-link>
      </div>

      <div v-else class="cart-content">
        <div class="cart-items">
          <article v-for="item in cart" :key="item.id" class="cart-item">
            <img
              :src="item.image_url || '/images/placeholder.jpg'"
              :alt="item.product_name"
              class="item-image"
            />
            <div class="item-body">
              <div class="item-header">
                <h2>{{ item.product_name }}</h2>
                <button class="icon-button" @click="removeItem(item.id)" aria-label="Remove item">
                  <i class="fas fa-times"></i>
                </button>
              </div>
              <div class="item-meta">
                <span v-if="item.shoe_size" class="meta-chip">Size: {{ item.shoe_size }}</span>
                <span v-if="item.color" class="meta-chip tone">Color: {{ item.color }}</span>
              </div>
              <div class="item-footer">
                <div class="quantity">
                  <button
                    class="quantity-btn"
                    @click="updateQuantity(item, item.quantity - 1)"
                    :disabled="item.quantity <= 1"
                  >
                    <i class="fas fa-minus"></i>
                  </button>
                  <span>{{ item.quantity }}</span>
                  <button
                    class="quantity-btn"
                    @click="updateQuantity(item, item.quantity + 1)"
                    :disabled="item.quantity >= item.stock_quantity"
                  >
                    <i class="fas fa-plus"></i>
                  </button>
                </div>
                <div class="pricing">
                  <span class="unit">€{{ formatPrice(item.price) }}</span>
                  <span class="total">€{{ formatPrice(item.price * item.quantity) }}</span>
                </div>
              </div>
              <p v-if="item.quantity >= item.stock_quantity" class="stock-note">
                Maximum available stock reached.
              </p>
            </div>
          </article>
        </div>

        <aside class="summary">
          <h2>Order Summary</h2>
          <div class="summary-row">
            <span>Subtotal</span>
            <span>€{{ formatPrice(cartTotal) }}</span>
          </div>
          <div class="summary-row">
            <span>Shipping</span>
            <span>Included</span>
          </div>
          <div class="summary-row">
            <span>Estimated Delivery</span>
            <span>2-4 business days</span>
          </div>
          <hr />
          <div class="summary-row total">
            <span>Total</span>
            <span>€{{ formatPrice(cartTotal) }}</span>
          </div>
          <router-link class="btn primary block" to="/checkout">
            Proceed to Checkout
          </router-link>
          <p v-if="isBanned" class="banned-warning">
            Your account is banned from completing new orders. Contact support.
          </p>
        </aside>
      </div>
    </div>
  </section>
</template>

<script>
import { mapState, mapGetters, mapActions } from 'vuex'

export default {
  name: 'Cart',
  computed: {
    ...mapState(['cart']),
    ...mapGetters(['cartTotal', 'isBanned'])
  },
  async mounted() {
    await this.fetchCart()
  },
  methods: {
    ...mapActions(['fetchCart', 'updateCartItem', 'removeFromCart']),
    formatPrice(value) {
      return Number(value || 0).toFixed(2)
    },
    async updateQuantity(item, quantity) {
      if (quantity <= 0) {
        await this.removeFromCart(item.id)
        return
      }
      await this.updateCartItem({ id: item.id, quantity })
    },
    async removeItem(id) {
      await this.removeFromCart(id)
    }
  }
}
</script>

<style scoped>
.cart {
  background: #f1f5f9;
  min-height: 100vh;
  padding: 3rem 0;
}

.container {
  max-width: 1100px;
  margin: 0 auto;
  padding: 0 1.5rem;
}

.page-header {
  text-align: center;
  margin-bottom: 2.5rem;
}

.page-header h1 {
  font-size: 2.2rem;
  color: #0f172a;
}

.page-header p {
  color: #475569;
  margin-top: 0.4rem;
}

.empty-state {
  background: #ffffff;
  border-radius: 18px;
  padding: 3rem 2rem;
  text-align: center;
  box-shadow: 0 20px 40px rgba(15, 23, 42, 0.08);
}

.empty-state h3 {
  font-size: 1.6rem;
  margin-bottom: 0.5rem;
  color: #0f172a;
}

.empty-state p {
  color: #475569;
  margin-bottom: 1.5rem;
}

.cart-content {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 2rem;
  align-items: start;
}

.cart-items {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.cart-item {
  background: #ffffff;
  border-radius: 18px;
  padding: 1.5rem;
  display: flex;
  gap: 1.5rem;
  box-shadow: 0 14px 30px rgba(15, 23, 42, 0.08);
}

.item-image {
  width: 140px;
  height: 140px;
  object-fit: cover;
  border-radius: 14px;
  background: #e2e8f0;
}

.item-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.item-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
}

.item-header h2 {
  font-size: 1.25rem;
  margin: 0;
  color: #0f172a;
}

.icon-button {
  background: none;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  font-size: 1rem;
  padding: 0.25rem;
  transition: color 0.2s ease;
}

.icon-button:hover {
  color: #ef4444;
}

.item-meta {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.meta-chip {
  background: rgba(37, 99, 235, 0.12);
  color: #1d4ed8;
  font-size: 0.8rem;
  padding: 0.3rem 0.75rem;
  border-radius: 999px;
}

.meta-chip.tone {
  background: rgba(14, 165, 233, 0.12);
  color: #0ea5e9;
}

.item-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}

.quantity {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  background: #f1f5f9;
  border-radius: 999px;
  padding: 0.4rem 0.8rem;
}

.quantity-btn {
  background: none;
  border: none;
  color: #1e293b;
  cursor: pointer;
  width: 28px;
  height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: background 0.2s ease;
}

.quantity-btn:hover {
  background: rgba(37, 99, 235, 0.15);
}

.quantity-btn:disabled {
  color: #94a3b8;
  cursor: not-allowed;
  background: transparent;
}

.pricing {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.25rem;
}

.unit {
  color: #475569;
}

.total {
  font-size: 1.2rem;
  font-weight: 700;
  color: #0f172a;
}

.stock-note {
  color: #e11d48;
  font-size: 0.85rem;
  margin: 0;
}

.summary {
  background: #ffffff;
  border-radius: 18px;
  padding: 1.75rem;
  box-shadow: 0 18px 30px rgba(15, 23, 42, 0.1);
  position: sticky;
  top: 2rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.summary h2 {
  margin: 0;
  font-size: 1.4rem;
  color: #0f172a;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  color: #475569;
  font-size: 0.95rem;
}

.summary-row.total {
  font-size: 1.2rem;
  font-weight: 700;
  color: #0f172a;
}

.btn {
  border: none;
  border-radius: 999px;
  padding: 0.75rem 1.5rem;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.btn.primary {
  background: linear-gradient(135deg, #2563eb, #7c3aed);
  color: #ffffff;
  box-shadow: 0 12px 24px rgba(37, 99, 235, 0.25);
}

.btn.primary.block {
  width: 100%;
}

.banned-warning {
  color: #b91c1c;
  font-size: 0.85rem;
  margin-top: 1rem;
  text-align: center;
}

@media (max-width: 900px) {
  .cart-content {
    grid-template-columns: 1fr;
  }

  .summary {
    position: static;
  }
}

@media (max-width: 640px) {
  .cart-item {
    flex-direction: column;
    align-items: flex-start;
  }

  .item-image {
    width: 100%;
    height: 180px;
  }

  .item-footer {
    flex-direction: column;
    align-items: flex-start;
  }

  .pricing {
    align-items: flex-start;
  }
}
</style>
