<template>
  <section class="checkout">
    <div class="container">
      <header class="page-header">
        <h1>Secure Checkout</h1>
        <p v-if="cart.length">Confirm delivery details to receive your new kicks.</p>
      </header>

      <div v-if="cart.length === 0" class="empty-state">
        <h3>No items ready for checkout</h3>
        <p>Add shoes to your cart before continuing.</p>
        <router-link class="btn primary" to="/products">Return to shop</router-link>
      </div>

      <div v-else-if="isBanned" class="empty-state warning">
        <h3>Account restricted</h3>
        <p>Your account is banned from placing new orders. Contact support for assistance.</p>
      </div>

      <div v-else class="checkout-grid">
        <form class="card form" @submit.prevent="submitOrder">
          <h2>Shipping Address</h2>
          <div class="field-grid">
            <label>
              First name
              <input v-model="form.firstName" type="text" required />
            </label>
            <label>
              Last name
              <input v-model="form.lastName" type="text" required />
            </label>
          </div>
          <label>
            Street address
            <input v-model="form.addressLine" type="text" required />
          </label>
          <div class="field-grid">
            <label>
              City
              <input v-model="form.city" type="text" required />
            </label>
            <label>
              Postal code
              <input v-model="form.postalCode" type="text" required />
            </label>
          </div>
          <label>
            Country
            <input v-model="form.country" type="text" required />
          </label>

          <h2>Payment & Notes</h2>
          <label>
            Payment method
            <select v-model="form.paymentMethod" required>
              <option disabled value="">Select</option>
              <option value="cash_on_delivery">Cash on delivery</option>
              <option value="card_on_delivery">Card on delivery</option>
              <option value="bank_transfer">Bank transfer</option>
            </select>
          </label>
          <label>
            Delivery notes (optional)
            <textarea v-model="form.notes" rows="3" placeholder="Gate code, preferred delivery window..." />
          </label>

          <button class="btn primary block" type="submit" :disabled="placingOrder">
            <span v-if="placingOrder" class="spinner"></span>
            <span v-else>Place order</span>
          </button>
        </form>

        <aside class="card summary">
          <h2>Order Summary</h2>
          <ul class="items">
            <li v-for="item in cart" :key="item.id">
              <div>
                <h3>{{ item.product_name }}</h3>
                <p>Size: {{ item.shoe_size || 'N/A' }} • Color: {{ item.color || 'Default' }}</p>
                <p>Qty: {{ item.quantity }}</p>
              </div>
              <span>€{{ formatPrice(item.price * item.quantity) }}</span>
            </li>
          </ul>
          <hr />
          <div class="summary-row">
            <span>Subtotal</span>
            <span>€{{ formatPrice(cartTotal) }}</span>
          </div>
          <div class="summary-row">
            <span>Shipping</span>
            <span>Included</span>
          </div>
          <div class="summary-row total">
            <span>Total</span>
            <span>€{{ formatPrice(cartTotal) }}</span>
          </div>
        </aside>
      </div>
    </div>
  </section>
</template>

<script>
import { mapState, mapGetters, mapActions } from 'vuex'

export default {
  name: 'Checkout',
  data() {
    return {
      form: {
        firstName: '',
        lastName: '',
        addressLine: '',
        city: '',
        postalCode: '',
        country: '',
        paymentMethod: 'cash_on_delivery',
        notes: ''
      },
      placingOrder: false
    }
  },
  computed: {
    ...mapState(['cart']),
    ...mapGetters(['cartTotal', 'isBanned'])
  },
  async mounted() {
    await this.fetchCart()
  },
  methods: {
    ...mapActions(['fetchCart', 'checkout']),
    formatPrice(value) {
      return Number(value || 0).toFixed(2)
    },
    async submitOrder() {
      if (this.placingOrder) return
      this.placingOrder = true
      try {
        const payload = {
          paymentMethod: this.form.paymentMethod,
          shippingFullName: `${this.form.firstName} ${this.form.lastName}`,
          shippingAddressLine: this.form.addressLine,
          shippingCity: this.form.city,
          shippingPostalCode: this.form.postalCode,
          shippingCountry: this.form.country,
          notes: this.form.notes
        }

        const { orderNumber } = await this.checkout(payload)
        this.$toast?.success(`Order ${orderNumber} confirmed`) || alert(`Order ${orderNumber} confirmed`)
        this.$router.push('/orders')
      } catch (error) {
        const message = error.response?.data?.message || 'Failed to place order.'
        this.$toast?.error(message) || alert(message)
      } finally {
        this.placingOrder = false
      }
    }
  }
}
</script>

<style scoped>
.checkout {
  background: #f8fafc;
  min-height: 100vh;
  padding: 3rem 0;
}

.container {
  max-width: 1000px;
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

.empty-state {
  background: #ffffff;
  border-radius: 18px;
  padding: 3rem 2rem;
  text-align: center;
  box-shadow: 0 20px 35px rgba(15, 23, 42, 0.1);
}

.empty-state.warning {
  border: 1px solid rgba(248, 113, 113, 0.35);
  color: #b91c1c;
}

.empty-state h3 {
  font-size: 1.6rem;
  margin-bottom: 0.5rem;
}

.checkout-grid {
  display: grid;
  grid-template-columns: 3fr 2fr;
  gap: 2rem;
}

.card {
  background: #ffffff;
  border-radius: 18px;
  box-shadow: 0 18px 30px rgba(15, 23, 42, 0.08);
  padding: 2rem;
}

.form h2,
.summary h2 {
  margin: 0 0 1.25rem;
  color: #0f172a;
}

.field-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1rem;
}

label {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  color: #1f2937;
  font-size: 0.95rem;
  margin-bottom: 1.1rem;
}

input,
select,
textarea {
  border: 1px solid #cbd5f5;
  border-radius: 12px;
  padding: 0.7rem 0.85rem;
  font-size: 0.95rem;
  background: #f8fafc;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

input:focus,
select:focus,
textarea:focus {
  outline: none;
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
  background: #ffffff;
}

textarea {
  resize: vertical;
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
  align-items: flex-start;
  gap: 1rem;
}

.items h3 {
  margin: 0 0 0.3rem;
  font-size: 1.05rem;
  color: #0f172a;
}

.items p {
  margin: 0.1rem 0;
  color: #475569;
  font-size: 0.9rem;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  margin-top: 0.6rem;
  color: #475569;
}

.summary-row.total {
  font-size: 1.2rem;
  font-weight: 700;
  color: #0f172a;
  margin-top: 1rem;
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

.btn.primary:disabled {
  opacity: 0.65;
  cursor: not-allowed;
  box-shadow: none;
}

.spinner {
  width: 18px;
  height: 18px;
  border: 3px solid rgba(255, 255, 255, 0.4);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.9s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 860px) {
  .checkout-grid {
    grid-template-columns: 1fr;
  }
}
</style>
