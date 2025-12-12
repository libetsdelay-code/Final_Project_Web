<template>
  <section class="products">
    <div class="container">
      <header class="page-header">
        <h1>Performance Running Shoes</h1>
        <p>Dial in your perfect fit with category, price, and rating filters.</p>
      </header>

      <aside class="filters">
        <div class="filters-grid">
          <label class="filter-field">
            <span>Search</span>
            <input
              v-model="filters.search"
              type="search"
              placeholder="Search by name or description..."
            />
          </label>

          <label class="filter-field">
            <span>Category</span>
            <select v-model="filters.category">
              <option value="">All Categories</option>
              <option
                v-for="category in categories"
                :key="category.id"
                :value="category.id"
              >
                {{ category.name }}
              </option>
            </select>
          </label>

          <label class="filter-field">
            <span>Min Price (€)</span>
            <input
              v-model.number="filters.minPrice"
              type="number"
              min="0"
              step="1"
              placeholder="0"
            />
          </label>

          <label class="filter-field">
            <span>Max Price (€)</span>
            <input
              v-model.number="filters.maxPrice"
              type="number"
              min="0"
              step="1"
              placeholder="250"
            />
          </label>

          <label class="filter-field">
            <span>Sort by</span>
            <select v-model="filters.sort">
              <option value="newest">Newest arrivals</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating-desc">Rating: High to Low</option>
            </select>
          </label>
        </div>
      </aside>

      <div v-if="loading" class="loading">
        <div class="spinner"></div>
      </div>

      <div v-else-if="products.length > 0" class="product-grid">
        <article v-for="product in products" :key="product.id" class="product-card">
          <img
            :src="product.image_url || '/images/placeholder.jpg'"
            :alt="product.name"
            class="product-image"
          />
          <div class="product-body">
            <header>
              <span class="category-chip">{{ product.category_name }}</span>
              <h2>{{ product.name }}</h2>
            </header>

            <p class="product-description">
              {{ product.description }}
            </p>

            <div class="product-meta">
              <div class="price">€{{ Number(product.price).toFixed(2) }}</div>
              <div class="rating">
                <i class="fas fa-star" aria-hidden="true"></i>
                <span>{{ formatRating(product.average_rating) }}</span>
                <small>({{ product.rating_count }} reviews)</small>
              </div>
            </div>

            <footer class="product-actions">
              <router-link :to="`/products/${product.id}`" class="btn outline">
                View Details
              </router-link>
              <button
                class="btn primary"
                :disabled="!isAuthenticated || isBanned"
                @click="handleAddToCart(product)"
              >
                <i class="fas fa-cart-plus"></i>
                <span>{{ addToCartLabel }}</span>
              </button>
            </footer>
          </div>
        </article>
      </div>

      <div v-else class="empty-state">
        <h3>No shoes match your filters</h3>
        <p>Adjust your filters or reset them to explore the full collection.</p>
        <button class="btn outline" @click="resetFilters">Reset filters</button>
      </div>

      <nav v-if="productPagination.pages > 1" class="pagination">
        <button
          class="btn outline"
          :disabled="productPagination.page <= 1"
          @click="changePage(productPagination.page - 1)"
        >
          Previous
        </button>
        <span class="pagination-info">
          Page {{ productPagination.page }} of {{ productPagination.pages }}
        </span>
        <button
          class="btn outline"
          :disabled="productPagination.page >= productPagination.pages"
          @click="changePage(productPagination.page + 1)"
        >
          Next
        </button>
      </nav>

      <p v-if="isBanned" class="banned-warning">
        Your account is currently banned from purchasing. Please contact support for assistance.
      </p>
    </div>
  </section>
</template>

<script>
import { mapState, mapGetters, mapActions } from 'vuex'
import { debounce } from 'lodash-es'

export default {
  name: 'Products',
  data() {
    return {
      filters: {
        search: '',
        category: '',
        minPrice: '',
        maxPrice: '',
        sort: 'newest'
      },
      debouncedFetch: null
    }
  },
  computed: {
    ...mapState(['products', 'categories', 'loading', 'productPagination']),
    ...mapGetters(['isAuthenticated', 'isBanned']),
    addToCartLabel() {
      if (!this.isAuthenticated) return 'Login to buy'
      if (this.isBanned) return 'Account banned'
      return 'Add to Cart'
    }
  },
  created() {
    this.debouncedFetch = debounce(this.loadProducts, 400)
  },
  async mounted() {
    await this.fetchCategories()
    await this.loadProducts()
  },
  watch: {
    'filters.search'() {
      this.debouncedFetch()
    },
    'filters.category'() {
      this.loadProducts()
    },
    'filters.minPrice'() {
      this.debouncedFetch()
    },
    'filters.maxPrice'() {
      this.debouncedFetch()
    },
    'filters.sort'() {
      this.loadProducts()
    }
  },
  methods: {
    ...mapActions(['fetchProducts', 'fetchCategories', 'addToCart']),
    async loadProducts(page = 1) {
      const params = {
        page,
        limit: 12
      }

      if (this.filters.search) {
        params.search = this.filters.search
      }
      if (this.filters.category) {
        params.category = this.filters.category
      }
      if (this.filters.minPrice !== '') {
        params.minPrice = this.filters.minPrice
      }
      if (this.filters.maxPrice !== '') {
        params.maxPrice = this.filters.maxPrice
      }
      if (this.filters.sort && this.filters.sort !== 'newest') {
        params.sort = this.filters.sort
      }

      await this.fetchProducts(params)
    },
    changePage(page) {
      this.loadProducts(page)
    },
    resetFilters() {
      this.filters = {
        search: '',
        category: '',
        minPrice: '',
        maxPrice: '',
        sort: 'newest'
      }
      this.loadProducts()
    },
    async handleAddToCart(product) {
      try {
        await this.addToCart({
          productId: product.id,
          quantity: 1,
          shoeSize: 'EU 42',
          color: product.color || 'Default'
        })
        this.$toast?.success('Added to cart') || alert('Added to cart')
      } catch (error) {
        console.error('Add to cart error:', error)
        const message = error.response?.data?.message || 'Failed to add product to cart'
        this.$toast?.error(message) || alert(message)
      }
    },
    formatRating(rating) {
      return Number(rating || 0).toFixed(1)
    }
  }
}
</script>

<style scoped>
.products {
  padding: 3rem 0 4rem;
  background: #f8fafc;
  min-height: 100vh;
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
  font-size: 2.4rem;
  margin-bottom: 0.5rem;
  color: #0f172a;
}

.page-header p {
  color: #475569;
}

.filters {
  background: #ffffff;
  border-radius: 18px;
  box-shadow: 0 16px 30px rgba(15, 23, 42, 0.08);
  padding: 1.75rem 2rem;
  margin-bottom: 2.5rem;
}

.filters-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1.25rem 1.5rem;
}

.filter-field {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  font-size: 0.9rem;
  color: #334155;
}

.filter-field span {
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  font-size: 0.75rem;
}

.filter-field input,
.filter-field select {
  padding: 0.65rem 0.8rem;
  border: 1px solid #cbd5f5;
  border-radius: 12px;
  font-size: 0.95rem;
  background: #f8fafc;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.filter-field input:focus,
.filter-field select:focus {
  outline: none;
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
  background: #ffffff;
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 2rem;
}

.product-card {
  background: #ffffff;
  border-radius: 20px;
  box-shadow: 0 18px 40px rgba(15, 23, 42, 0.08);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition: transform 0.25s ease, box-shadow 0.25s ease;
}

.product-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 22px 44px rgba(15, 23, 42, 0.12);
}

.product-image {
  width: 100%;
  height: 200px;
  object-fit: cover;
}

.product-body {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  flex: 1;
}

.category-chip {
  display: inline-block;
  padding: 0.35rem 0.9rem;
  border-radius: 999px;
  background: rgba(37, 99, 235, 0.15);
  color: #1d4ed8;
  font-weight: 600;
  font-size: 0.75rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.product-body h2 {
  margin: 0.6rem 0 0;
  font-size: 1.3rem;
  color: #0f172a;
}

.product-description {
  color: #475569;
  font-size: 0.95rem;
  line-height: 1.5;
  flex: 1;
}

.product-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}

.price {
  font-size: 1.4rem;
  font-weight: 700;
  color: #1e293b;
}

.rating {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  color: #f59e0b;
  font-weight: 600;
}

.rating i {
  font-size: 0.95rem;
}

.rating small {
  color: #64748b;
  font-weight: 400;
}

.product-actions {
  display: flex;
  gap: 0.75rem;
}

.btn {
  border: none;
  border-radius: 999px;
  padding: 0.65rem 1.4rem;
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
  box-shadow: 0 12px 22px rgba(37, 99, 235, 0.25);
}

.btn.primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  box-shadow: none;
}

.btn.outline {
  background: transparent;
  border: 1px solid #cbd5f5;
  color: #1e293b;
}

.btn.outline:hover {
  border-color: #2563eb;
  color: #2563eb;
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1.5rem;
  margin-top: 3rem;
}

.pagination-info {
  color: #475569;
  font-weight: 500;
}

.empty-state {
  text-align: center;
  background: #ffffff;
  border-radius: 18px;
  padding: 3rem 2rem;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.1);
}

.empty-state h3 {
  margin-bottom: 0.5rem;
  color: #0f172a;
}

.empty-state p {
  color: #475569;
  margin-bottom: 1.5rem;
}

.banned-warning {
  margin-top: 2rem;
  text-align: center;
  color: #b91c1c;
  font-weight: 600;
}

.loading {
  display: flex;
  justify-content: center;
  padding: 4rem 0;
}

.spinner {
  width: 42px;
  height: 42px;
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

@media (max-width: 768px) {
  .filters {
    padding: 1.25rem 1.4rem;
  }

  .filters-grid {
    grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  }

  .product-meta {
    flex-direction: column;
    align-items: flex-start;
  }

  .product-actions {
    flex-direction: column;
  }
}
</style>
