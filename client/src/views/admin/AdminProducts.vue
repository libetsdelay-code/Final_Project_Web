<template>
  <div class="admin-products">
    <header class="page-header">
      <div>
        <h1>Product Catalog</h1>
        <p>Publish and maintain the running shoes inventory.</p>
      </div>
      <button class="primary" @click="toggleCreate">
        <span v-if="!showCreateForm">Add new product</span>
        <span v-else>Close form</span>
      </button>
    </header>

    <section v-if="showCreateForm" class="card">
      <h2>Create product</h2>
      <form @submit.prevent="handleCreate" class="form-grid">
        <label>
          Name
          <input v-model="createForm.name" required @input="syncSlug" />
        </label>
        <label>
          Slug
          <input v-model="createForm.slug" required />
        </label>
        <label>
          Category
          <select v-model.number="createForm.categoryId" required>
            <option disabled value="">Select category</option>
            <option v-for="category in categories" :key="category.id" :value="category.id">
              {{ category.name }}
            </option>
          </select>
        </label>
        <label>
          Price
          <input v-model.number="createForm.price" type="number" min="0" step="0.01" required />
        </label>
        <label>
          Stock
          <input v-model.number="createForm.stockQuantity" type="number" min="0" required />
        </label>
        <label>
          Colorway
          <input v-model="createForm.color" placeholder="e.g. Nightfall Purple" />
        </label>
        <label>
          Image URL
          <input v-model="createForm.imageUrl" placeholder="/images/products/..." />
        </label>
        <label class="full">
          Description
          <textarea v-model="createForm.description" rows="3" />
        </label>
        <label class="checkbox">
          <input type="checkbox" v-model="createForm.isActive" />
          <span>Publish immediately</span>
        </label>
        <div class="form-actions">
          <button class="primary" type="submit" :disabled="saving">
            {{ saving ? 'Saving...' : 'Create product' }}
          </button>
        </div>
      </form>
    </section>

    <section class="card">
      <header class="card-header">
        <h2>Existing products</h2>
        <span>{{ adminProducts.length }} total</span>
      </header>
      <table class="products-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Category</th>
            <th>Price</th>
            <th>Stock</th>
            <th>Status</th>
            <th class="actions-column">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="product in adminProducts" :key="product.id">
            <td>
              <div v-if="isEditing(product.id)" class="edit-field">
                <input v-model="editForm.name" required @input="syncEditSlug" />
                <small>Slug: <input v-model="editForm.slug" required /></small>
              </div>
              <div v-else>
                <strong>{{ product.name }}</strong>
                <small>{{ product.slug }}</small>
              </div>
            </td>
            <td>
              <div v-if="isEditing(product.id)">
                <select v-model.number="editForm.categoryId" required>
                  <option v-for="category in categories" :key="category.id" :value="category.id">
                    {{ category.name }}
                  </option>
                </select>
              </div>
              <div v-else>{{ product.category_name }}</div>
            </td>
            <td>
              <div v-if="isEditing(product.id)">
                <input v-model.number="editForm.price" type="number" min="0" step="0.01" required />
              </div>
              <div v-else>${{ Number(product.price).toFixed(2) }}</div>
            </td>
            <td>
              <div v-if="isEditing(product.id)">
                <input v-model.number="editForm.stockQuantity" type="number" min="0" required />
              </div>
              <div v-else>{{ product.stock_quantity }}</div>
            </td>
            <td>
              <span class="tag" :class="{ inactive: !product.is_active }">
                {{ product.is_active ? 'Published' : 'Hidden' }}
              </span>
              <div v-if="isEditing(product.id)" class="checkbox inline">
                <input type="checkbox" v-model="editForm.isActive" />
                <span>Published</span>
              </div>
            </td>
            <td class="actions-column">
              <div v-if="isEditing(product.id)" class="actions">
                <button class="secondary" @click="cancelEdit">Cancel</button>
                <button class="primary" @click="handleUpdate(product.id)" :disabled="saving">
                  Save
                </button>
              </div>
              <div v-else class="actions">
                <button class="secondary" @click="startEdit(product)">Edit</button>
                <button class="danger" @click="handleDelete(product.id)">Delete</button>
              </div>
            </td>
          </tr>
          <tr v-if="adminProducts.length === 0">
            <td colspan="6" class="empty-state">
              No products yet. Use the “Add new product” button above to create one.
            </td>
          </tr>
        </tbody>
      </table>
    </section>
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex'

const defaultForm = () => ({
  name: '',
  slug: '',
  categoryId: '',
  price: 0,
  stockQuantity: 0,
  color: '',
  imageUrl: '',
  description: '',
  isActive: true
})

export default {
  name: 'AdminProducts',
  data() {
    return {
      showCreateForm: false,
      createForm: defaultForm(),
      editForm: null,
      editingId: null,
      saving: false,
      previousGeneratedSlug: ''
    }
  },
  computed: {
    ...mapState(['adminProducts', 'categories'])
  },
  methods: {
    ...mapActions([
      'fetchAdminProducts',
      'fetchCategories',
      'createProduct',
      'updateProduct',
      'deleteProduct'
    ]),
    toggleCreate() {
      this.showCreateForm = !this.showCreateForm
      if (!this.showCreateForm) {
        this.createForm = defaultForm()
        this.previousGeneratedSlug = ''
      }
    },
    syncSlug() {
      if (!this.createForm.slug || this.createForm.slug === this.previousGeneratedSlug) {
        this.createForm.slug = this.slugify(this.createForm.name)
        this.previousGeneratedSlug = this.createForm.slug
      }
    },
    syncEditSlug() {
      if (this.editForm) {
        this.editForm.slug = this.slugify(this.editForm.name)
      }
    },
    slugify(text) {
      return text
        .toString()
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
    },
    isEditing(id) {
      return this.editingId === id
    },
    startEdit(product) {
      this.editingId = product.id
      this.editForm = {
        name: product.name,
        slug: product.slug,
        categoryId: product.category_id || product.categoryId || '',
        price: Number(product.price),
        stockQuantity: product.stock_quantity,
        color: product.color || '',
        imageUrl: product.image_url || '',
        description: product.description || '',
        isActive: !!product.is_active
      }
    },
    cancelEdit() {
      this.editingId = null
      this.editForm = null
    },
    async handleCreate() {
      this.saving = true
      try {
        await this.createProduct({
          name: this.createForm.name,
          slug: this.createForm.slug || this.slugify(this.createForm.name),
          categoryId: this.createForm.categoryId,
          price: this.createForm.price,
          stockQuantity: this.createForm.stockQuantity,
          color: this.createForm.color,
          imageUrl: this.createForm.imageUrl,
          description: this.createForm.description,
          isActive: this.createForm.isActive
        })
        this.createForm = defaultForm()
        this.showCreateForm = false
      } finally {
        this.saving = false
      }
    },
    async handleUpdate(productId) {
      this.saving = true
      try {
        await this.updateProduct({
          productId,
          payload: {
            name: this.editForm.name,
            slug: this.editForm.slug,
            categoryId: this.editForm.categoryId,
            price: this.editForm.price,
            stockQuantity: this.editForm.stockQuantity,
            color: this.editForm.color,
            imageUrl: this.editForm.imageUrl,
            description: this.editForm.description,
            isActive: this.editForm.isActive
          }
        })
        this.cancelEdit()
      } finally {
        this.saving = false
      }
    },
    async handleDelete(productId) {
      if (!confirm('Delete this product?')) return
      await this.deleteProduct(productId)
    }
  },
  async mounted() {
    await Promise.all([this.fetchCategories(), this.fetchAdminProducts()])
  }
}
</script>

<style scoped>
.admin-products {
  padding: 2rem;
  max-width: 1100px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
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

.primary,
.secondary,
.danger {
  border: none;
  border-radius: 999px;
  padding: 0.5rem 1.25rem;
  cursor: pointer;
  font-weight: 600;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.primary {
  background: linear-gradient(135deg, #2563eb, #7c3aed);
  color: #ffffff;
}

.primary:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.secondary {
  background: #e5e7eb;
  color: #1f2937;
}

.danger {
  background: #ef4444;
  color: #ffffff;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1rem;
}

.form-grid label {
  display: flex;
  flex-direction: column;
  font-size: 0.9rem;
  color: #4b5563;
  gap: 0.4rem;
}

.form-grid input,
.form-grid select,
.form-grid textarea {
  border: 1px solid #d1d5db;
  border-radius: 10px;
  padding: 0.65rem 0.75rem;
  font-size: 0.95rem;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.form-grid input:focus,
.form-grid select:focus,
.form-grid textarea:focus {
  outline: none;
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
}

.form-grid .full {
  grid-column: 1 / -1;
}

.checkbox {
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

.checkbox.inline {
  margin-top: 0.5rem;
}

.form-actions {
  grid-column: 1 / -1;
  display: flex;
  justify-content: flex-end;
}

.products-table {
  width: 100%;
  border-collapse: collapse;
}

.products-table th,
.products-table td {
  text-align: left;
  padding: 0.9rem 0.6rem;
  border-bottom: 1px solid #e5e7eb;
  vertical-align: top;
}

.products-table th {
  font-size: 0.85rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #6b7280;
  font-weight: 600;
}

.products-table tbody tr:hover {
  background: #f9fafb;
}

.tag {
  display: inline-flex;
  align-items: center;
  padding: 0.35rem 0.75rem;
  border-radius: 999px;
  font-size: 0.75rem;
  background: rgba(16, 185, 129, 0.12);
  color: #047857;
  font-weight: 600;
}

.tag.inactive {
  background: rgba(148, 163, 184, 0.2);
  color: #475569;
}

.actions {
  display: flex;
  gap: 0.5rem;
}

.actions-column {
  width: 180px;
}

.edit-field {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}

.edit-field small {
  color: #6b7280;
}

.empty-state {
  text-align: center;
  padding: 2rem 1rem;
  color: #6b7280;
  font-style: italic;
}

@media (max-width: 768px) {
  .admin-products {
    padding: 1.5rem 1rem;
  }

  .page-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .actions-column {
    width: auto;
  }

  .actions {
    flex-direction: column;
  }
}
</style>

