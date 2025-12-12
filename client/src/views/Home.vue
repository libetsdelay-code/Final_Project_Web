<template>
  <div class="home">
    <!-- Hero Section -->
    <section class="hero">
      <div class="container">
        <div class="hero-content">
          <h1>Hand-made Running Clothes</h1>
          <p>Crafted with passion for the modern runner</p>
          <router-link to="/products" class="btn btn-primary btn-lg">
            Shop Now
          </router-link>
        </div>
      </div>
    </section>

    <!-- Features Section -->
    <section class="features">
      <div class="container">
        <h2 class="text-center mb-5">Why Choose Our Hand-made Gear?</h2>
        <div class="row">
          <div class="col-md-4">
            <div class="feature-card">
              <i class="fas fa-hand-holding-heart"></i>
              <h3>Hand-crafted Quality</h3>
              <p>Each piece is carefully crafted by skilled artisans with attention to detail and quality.</p>
            </div>
          </div>
          <div class="col-md-4">
            <div class="feature-card">
              <i class="fas fa-leaf"></i>
              <h3>Eco-friendly Materials</h3>
              <p>We use sustainable and eco-friendly materials that are gentle on the environment.</p>
            </div>
          </div>
          <div class="col-md-4">
            <div class="feature-card">
              <i class="fas fa-running"></i>
              <h3>Performance Focused</h3>
              <p>Designed specifically for runners, with features that enhance your performance.</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Featured Products -->
    <section class="featured-products">
      <div class="container">
        <h2 class="text-center mb-5">Featured Products</h2>
        <div v-if="loading" class="loading">
          <div class="spinner"></div>
        </div>
        <div v-else class="product-grid">
          <div v-for="product in featuredProducts" :key="product.id" class="product-card">
            <img :src="product.image_url || '/images/placeholder.jpg'" :alt="product.name" class="product-image">
            <div class="product-info">
              <h3 class="product-title">{{ product.name }}</h3>
              <p class="product-price">${{ product.price }}</p>
              <p class="product-description">{{ product.description }}</p>
              <router-link :to="`/products/${product.id}`" class="btn btn-primary">
                View Details
              </router-link>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex'

export default {
  name: 'Home',
  computed: {
    ...mapState(['products', 'loading']),
    featuredProducts() {
      return this.products.slice(0, 4)
    }
  },
  async mounted() {
    await this.fetchProducts()
  },
  methods: {
    ...mapActions(['fetchProducts'])
  }
}
</script>

<style scoped>
.hero {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 100px 0;
  text-align: center;
}

.hero-content h1 {
  font-size: 3.5rem;
  font-weight: 700;
  margin-bottom: 20px;
}

.hero-content p {
  font-size: 1.25rem;
  margin-bottom: 30px;
  opacity: 0.9;
}

.btn-lg {
  padding: 15px 30px;
  font-size: 18px;
}

.features {
  padding: 80px 0;
  background-color: white;
}

.features h2 {
  font-size: 2.5rem;
  font-weight: 600;
  color: #333;
}

.feature-card {
  text-align: center;
  padding: 40px 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease;
}

.feature-card:hover {
  transform: translateY(-5px);
}

.feature-card i {
  font-size: 3rem;
  color: #007bff;
  margin-bottom: 20px;
}

.feature-card h3 {
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 15px;
  color: #333;
}

.feature-card p {
  color: #666;
  line-height: 1.6;
}

.featured-products {
  padding: 80px 0;
  background-color: #f8f9fa;
}

.featured-products h2 {
  font-size: 2.5rem;
  font-weight: 600;
  color: #333;
}

.row {
  display: flex;
  flex-wrap: wrap;
  margin: 0 -15px;
}

.col-md-4 {
  flex: 0 0 33.333333%;
  max-width: 33.333333%;
  padding: 0 15px;
  margin-bottom: 30px;
}

@media (max-width: 768px) {
  .hero-content h1 {
    font-size: 2.5rem;
  }
  
  .col-md-4 {
    flex: 0 0 100%;
    max-width: 100%;
  }
}
</style>
