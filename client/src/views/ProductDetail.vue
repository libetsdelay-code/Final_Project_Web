<template>
  <section class="product-detail" v-if="!loading">
    <div class="container" v-if="product">
      <div class="layout">
        <div class="gallery">
          <img
            :src="product.image_url || '/images/placeholder.jpg'"
            :alt="product.name"
            class="hero-image"
          />
        </div>

        <div class="content">
          <h1>{{ product.name }}</h1>
          <div class="price-rating">
            <span class="price">€{{ formatPrice(product.price) }}</span>
            <div class="rating">
              <i class="fas fa-star"></i>
              <span>{{ formatRating(product.average_rating) }}</span>
              <small>({{ product.rating_count }} reviews)</small>
            </div>
          </div>
          <p class="description">{{ product.description }}</p>

          <ul class="meta">
            <li>
              <span>Category</span>
              <strong>{{ product.category_name }}</strong>
            </li>
            <li>
              <span>Available stock</span>
              <strong>{{ product.stock_quantity }}</strong>
            </li>
            <li v-if="product.color">
              <span>Signature colorway</span>
              <strong>{{ product.color }}</strong>
            </li>
          </ul>

          <div class="purchase-card">
            <div class="field">
              <label>Shoe size (EU)</label>
              <select v-model="selectedSize">
                <option v-for="size in sizes" :key="size" :value="size">{{ size }}</option>
              </select>
            </div>

            <div class="field">
              <label>Preferred color</label>
              <input v-model="selectedColor" type="text" placeholder="Default" />
            </div>

            <div class="quantity">
              <button @click="updateQuantity(-1)" :disabled="quantity <= 1">
                <i class="fas fa-minus"></i>
              </button>
              <span>{{ quantity }}</span>
              <button @click="updateQuantity(1)" :disabled="quantity >= product.stock_quantity">
                <i class="fas fa-plus"></i>
              </button>
            </div>

            <button
              class="btn primary block"
              :disabled="!isAuthenticated || isBanned || quantity > product.stock_quantity || adding"
              @click="handleAddToCart"
            >
              <span v-if="adding" class="spinner"></span>
              <span v-else>{{ addToCartLabel }}</span>
            </button>
            <p v-if="isBanned" class="banned-note">
              Banned users cannot add products. Contact support for reinstatement.
            </p>
            <div v-if="!isAuthenticated" class="login-callout">
              <router-link to="/login">Login</router-link>
              <span>or</span>
              <router-link to="/register">Register</router-link>
            </div>
          </div>
        </div>
      </div>

      <section class="reviews">
        <header>
          <h2>Runner reviews</h2>
          <p>Share your experience with this shoe.</p>
        </header>

        <div v-if="isAuthenticated && !isBanned" class="review-form">
          <label>Rating</label>
          <div class="stars">
            <button
              v-for="star in 5"
              :key="star"
              type="button"
              :class="{ active: star <= review.rating }"
              @click="review.rating = star"
            >
              <i class="fas fa-star"></i>
            </button>
          </div>

          <label>Comment (optional)</label>
          <textarea v-model="review.comment" rows="3" placeholder="How does this shoe perform?" />

          <button class="btn outline" @click="submitReview" :disabled="review.rating === 0">
            Submit review
          </button>
        </div>

        <div v-if="ratings.length === 0" class="empty-state">
          <p>No reviews yet. Be the first to describe this run!</p>
        </div>

        <ul v-else class="review-list">
          <li v-for="rating in ratings" :key="rating.id">
            <div class="review-header">
              <span class="nickname">{{ rating.nickname }}</span>
              <span class="date">{{ formatDate(rating.created_at) }}</span>
            </div>
            <div class="review-rating">
              <i
                v-for="star in 5"
                :key="star"
                class="fas fa-star"
                :class="{ filled: star <= rating.rating }"
              ></i>
            </div>
            <p v-if="rating.comment">{{ rating.comment }}</p>
          </li>
        </ul>
      </section>
    </div>

    <div v-else class="container empty-state">
      <h3>Product not found</h3>
      <router-link class="btn primary" to="/products">Back to catalog</router-link>
    </div>
  </section>

  <div v-if="loading" class="loading">
    <div class="spinner"></div>
  </div>
</template>

<script>
import { mapGetters, mapState, mapActions } from 'vuex'

export default {
  name: 'ProductDetail',
  data() {
    return {
      loading: true,
      quantity: 1,
      selectedSize: 'EU 42',
      selectedColor: '',
      adding: false,
      review: {
        rating: 0,
        comment: ''
      },
      sizes: ['EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44', 'EU 45']
    }
  },
  computed: {
    ...mapState(['selectedProduct', 'ratings']),
    ...mapGetters(['isAuthenticated', 'isBanned']),
    product() {
      return this.selectedProduct
    },
    addToCartLabel() {
      if (!this.isAuthenticated) return 'Login to add'
      if (this.isBanned) return 'Account banned'
      return 'Add to cart'
    }
  },
  async created() {
    await this.loadData()
  },
  methods: {
    ...mapActions([
      'fetchProductById',
      'fetchRatings',
      'addToCart',
      'submitRating'
    ]),
    async loadData() {
      try {
        const productId = this.$route.params.id
        await this.fetchProductById(productId)
        await this.fetchRatings(productId)
        if (this.product?.color) {
          this.selectedColor = this.product.color
        }
      } catch (error) {
        console.error('Failed to load product', error)
      } finally {
        this.loading = false
      }
    },
    formatPrice(value) {
      return Number(value || 0).toFixed(2)
    },
    formatRating(value) {
      return Number(value || 0).toFixed(1)
    },
    formatDate(value) {
      return new Date(value).toLocaleString()
    },
    updateQuantity(delta) {
      const next = this.quantity + delta
      if (next >= 1 && next <= (this.product?.stock_quantity || 1)) {
        this.quantity = next
      }
    },
    async handleAddToCart() {
      if (!this.product) return
      if (!this.isAuthenticated) {
        this.$router.push('/login')
        return
      }
      try {
        this.adding = true
        await this.addToCart({
          productId: this.product.id,
          quantity: this.quantity,
          shoeSize: this.selectedSize,
          color: this.selectedColor || this.product.color || 'Default'
        })
        this.$toast?.success('Added to cart') || alert('Added to cart')
      } catch (error) {
        const message = error.response?.data?.message || 'Unable to add to cart'
        this.$toast?.error(message) || alert(message)
      } finally {
        this.adding = false
      }
    },
    async submitReview() {
      if (!this.product) return
      try {
        await this.submitRating({
          productId: this.product.id,
          rating: this.review.rating,
          comment: this.review.comment.trim()
        })
        this.review = { rating: 0, comment: '' }
        this.$toast?.success('Thanks for reviewing!') || alert('Review saved')
        await Promise.all([
          this.fetchRatings(this.product.id),
          this.fetchProductById(this.product.id)
        ])
      } catch (error) {
        const message = error.response?.data?.message || 'Failed to submit review'
        this.$toast?.error(message) || alert(message)
      }
    }
  },
  watch: {
    '$route.params.id': {
      immediate: false,
      async handler() {
        this.loading = true
        await this.loadData()
      }
    }
  }
}
</script>

<style scoped>
.product-detail {
  background: #f8fafc;
  min-height: 100vh;
  padding: 3rem 0;
}

.container {
  max-width: 1100px;
  margin: 0 auto;
  padding: 0 1.5rem;
}

.layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 2rem;
  margin-bottom: 3rem;
}

.gallery {
  background: #ffffff;
  border-radius: 18px;
  box-shadow: 0 20px 36px rgba(15, 23, 42, 0.1);
  overflow: hidden;
}

.hero-image {
  width: 100%;
  height: 480px;
  object-fit: cover;
}

.content h1 {
  margin: 0 0 0.75rem;
  font-size: 2.4rem;
  color: #0f172a;
}

.price-rating {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}

.price {
  font-size: 2rem;
  font-weight: 700;
  color: #2563eb;
}

.rating {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  color: #f59e0b;
}

.rating i {
  font-size: 1rem;
}

.rating small {
  color: #475569;
}

.description {
  color: #475569;
  line-height: 1.6;
  margin-bottom: 1.5rem;
}

.meta {
  list-style: none;
  margin: 0 0 2rem;
  padding: 0;
  display: grid;
  gap: 0.75rem;
}

.meta li {
  background: rgba(37, 99, 235, 0.08);
  padding: 0.75rem 1rem;
  border-radius: 12px;
  display: flex;
  justify-content: space-between;
}

.purchase-card {
  background: #ffffff;
  border-radius: 16px;
  padding: 1.5rem;
  box-shadow: 0 18px 28px rgba(37, 99, 235, 0.12);
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

label {
  font-size: 0.85rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #475569;
  font-weight: 600;
}

select,
input,
textarea {
  border: 1px solid #cbd5f5;
  border-radius: 12px;
  padding: 0.65rem 0.8rem;
  font-size: 0.95rem;
  transition: border-color 0.2s ease;
  background: #f8fafc;
}

select:focus,
input:focus,
textarea:focus {
  outline: none;
  border-color: #2563eb;
  background: #ffffff;
}

.quantity {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  background: #f1f5f9;
  border-radius: 999px;
  padding: 0.4rem 0.8rem;
}

.quantity button {
  background: none;
  border: none;
  color: #1f2937;
  cursor: pointer;
  width: 28px;
  height: 28px;
  border-radius: 50%;
}

.quantity button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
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
  gap: 0.5rem;
}

.btn.primary {
  background: linear-gradient(135deg, #2563eb, #7c3aed);
  color: #ffffff;
}

.btn.primary.block {
  width: 100%;
}

.btn.outline {
  border: 1px solid #cbd5f5;
  background: transparent;
  color: #1f2937;
}

.spinner {
  width: 20px;
  height: 20px;
  border: 3px solid rgba(255, 255, 255, 0.48);
  border-top-color: #ffffff;
  border-radius: 50%;
  animation: spin 0.9s linear infinite;
}

.login-callout {
  display: flex;
  gap: 0.5rem;
  justify-content: center;
  font-size: 0.9rem;
}

.login-callout a {
  color: #2563eb;
  font-weight: 600;
  text-decoration: none;
}

.banned-note {
  color: #b91c1c;
  font-size: 0.85rem;
}

.reviews {
  background: #ffffff;
  border-radius: 18px;
  box-shadow: 0 18px 36px rgba(15, 23, 42, 0.08);
  padding: 2rem;
}

.reviews header h2 {
  margin: 0 0 0.4rem;
  color: #0f172a;
}

.review-form {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
  margin-top: 1.5rem;
  margin-bottom: 1.5rem;
}

.stars {
  display: inline-flex;
  gap: 0.5rem;
}

.stars button {
  background: none;
  border: none;
  font-size: 1.4rem;
  color: #cbd5f5;
  cursor: pointer;
}

.stars button.active {
  color: #f59e0b;
}

.review-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.review-list li {
  border-bottom: 1px solid #e2e8f0;
  padding-bottom: 1rem;
}

.review-list li:last-child {
  border-bottom: none;
}

.review-header {
  display: flex;
  justify-content: space-between;
  color: #475569;
  font-size: 0.9rem;
}

.review-rating {
  color: #f59e0b;
}

.review-rating i {
  margin-right: 0.2rem;
  color: #cbd5f5;
}

.review-rating i.filled {
  color: #f59e0b;
}

.loading {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
}

.empty-state {
  text-align: center;
  padding: 4rem 2rem;
}

@media (max-width: 900px) {
  .layout {
    grid-template-columns: 1fr;
  }

  .hero-image {
    height: 360px;
  }
}
</style>
