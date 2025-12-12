import { createStore } from 'vuex'
import api from '../services/api'

const storedUser = localStorage.getItem('user')
const initialUser = storedUser ? JSON.parse(storedUser) : null

export default createStore({
  state: {
    user: initialUser,
    loading: false,
    error: null,
    products: [],
    productPagination: {
      page: 1,
      pages: 1,
      total: 0,
      limit: 12
    },
    categories: [],
    cart: [],
    orders: [],
    orderDetails: null,
    adminUsers: [],
    adminProducts: [],
    ratings: [],
    selectedProduct: null
  },

  mutations: {
    SET_LOADING(state, flag) {
      state.loading = flag
    },
    SET_ERROR(state, message) {
      state.error = message
    },
    SET_USER(state, user) {
      state.user = user
      if (user) {
        localStorage.setItem('user', JSON.stringify(user))
      } else {
        localStorage.removeItem('user')
      }
    },
    SET_PRODUCTS(state, products) {
      state.products = products
    },
    SET_PRODUCT_PAGINATION(state, pagination) {
      state.productPagination = pagination
    },
    SET_CATEGORIES(state, categories) {
      state.categories = categories
    },
    SET_CART(state, cart) {
      state.cart = cart
    },
    SET_ORDERS(state, orders) {
      state.orders = orders
    },
    SET_ORDER_DETAILS(state, details) {
      state.orderDetails = details
    },
    SET_ADMIN_USERS(state, users) {
      state.adminUsers = users
    },
    SET_ADMIN_PRODUCTS(state, products) {
      state.adminProducts = products
    },
    SET_RATINGS(state, ratings) {
      state.ratings = ratings
    },
    SET_SELECTED_PRODUCT(state, product) {
      state.selectedProduct = product
    }
  },

  actions: {
    async initializeApp({ dispatch, state }) {
      try {
        await dispatch('fetchUser')
        await dispatch('fetchCategories')
        await dispatch('fetchProducts', {})
        if (state.user) {
          await dispatch('fetchCart')
        }
      } catch (error) {
        console.error('Initialization error:', error)
      }
    },

    async login({ commit, dispatch }, credentials) {
      try {
        commit('SET_LOADING', true)
        const { data } = await api.post('/auth/login', credentials)
        commit('SET_USER', data.user)
        commit('SET_ERROR', null)
        await dispatch('fetchCart')
        return data
      } catch (error) {
        const message = error.response?.data?.message || 'Login failed'
        commit('SET_ERROR', message)
        throw error
      } finally {
        commit('SET_LOADING', false)
      }
    },

    async register({ commit, dispatch }, payload) {
      try {
        commit('SET_LOADING', true)
        const { data } = await api.post('/auth/register', payload)
        commit('SET_USER', data.user)
        commit('SET_ERROR', null)
        await dispatch('fetchCart')
        return data
      } catch (error) {
        const message = error.response?.data?.message || 'Registration failed'
        commit('SET_ERROR', message)
        throw error
      } finally {
        commit('SET_LOADING', false)
      }
    },

    async logout({ commit }) {
      try {
        await api.post('/auth/logout')
      } catch (error) {
        console.error('Logout error:', error)
      } finally {
        commit('SET_USER', null)
        commit('SET_CART', [])
      }
    },

    async fetchUser({ commit }) {
      try {
        const { data } = await api.get('/auth/me')
        commit('SET_USER', data.user)
      } catch (error) {
        commit('SET_USER', null)
      }
    },

    async fetchProducts({ commit }, params = {}) {
      try {
        commit('SET_LOADING', true)
        const { data } = await api.get('/products', { params })
        commit('SET_PRODUCTS', data.products)
        commit('SET_PRODUCT_PAGINATION', data.pagination)
        return data
      } catch (error) {
        const message = error.response?.data?.message || 'Failed to load products'
        commit('SET_ERROR', message)
        throw error
      } finally {
        commit('SET_LOADING', false)
      }
    },

    async fetchProductById({ commit }, productId) {
      try {
        const { data } = await api.get(`/products/${productId}`)
        commit('SET_SELECTED_PRODUCT', data)
        return data
      } catch (error) {
        const message = error.response?.data?.message || 'Failed to load product'
        throw new Error(message)
      }
    },

    async fetchCategories({ commit }) {
      try {
        const { data } = await api.get('/categories')
        commit('SET_CATEGORIES', data)
      } catch (error) {
        const message = error.response?.data?.message || 'Failed to load categories'
        commit('SET_ERROR', message)
        throw error
      }
    },

    async fetchCart({ commit }) {
      try {
        const { data } = await api.get('/cart')
        commit('SET_CART', data)
      } catch (error) {
        if (error.response?.status !== 401) {
          console.error('Failed to load cart', error)
        }
      }
    },

    async addToCart({ dispatch }, payload) {
      await api.post('/cart', payload)
      await dispatch('fetchCart')
    },

    async updateCartItem({ dispatch }, { id, quantity }) {
      await api.put(`/cart/${id}`, { quantity })
      await dispatch('fetchCart')
    },

    async removeFromCart({ dispatch }, id) {
      await api.delete(`/cart/${id}`)
      await dispatch('fetchCart')
    },

    async checkout({ dispatch }, payload) {
      const { data } = await api.post('/orders', payload)
      await dispatch('fetchCart')
      await dispatch('fetchOrders')
      return data
    },

    async fetchOrders({ commit }) {
      try {
        const { data } = await api.get('/orders')
        commit('SET_ORDERS', data)
      } catch (error) {
        console.error('Failed to load orders', error)
      }
    },

    async fetchOrderDetails({ commit }, orderId) {
      try {
        const { data } = await api.get(`/orders/${orderId}`)
        commit('SET_ORDER_DETAILS', data)
        return data
      } catch (error) {
        console.error('Failed to load order details', error)
      }
    },

    async fetchRatings({ commit }, productId) {
      const { data } = await api.get(`/products/${productId}/ratings`)
      commit('SET_RATINGS', data)
    },

    async submitRating({ dispatch }, { productId, rating, comment }) {
      const { data } = await api.post(`/products/${productId}/ratings`, { rating, comment })
      await dispatch('fetchRatings', productId)
      return data
    },

    async fetchAdminUsers({ commit }) {
      const { data } = await api.get('/admin/users')
      commit('SET_ADMIN_USERS', data)
    },

    async toggleUserBan({ dispatch }, { userId, isBanned }) {
      await api.patch(`/admin/users/${userId}/ban`, { isBanned })
      await dispatch('fetchAdminUsers')
    },

    async fetchAdminProducts({ commit }) {
      const { data } = await api.get('/admin/products')
      commit('SET_ADMIN_PRODUCTS', data)
    },

    async createProduct({ dispatch }, payload) {
      await api.post('/admin/products', payload)
      await dispatch('fetchAdminProducts')
      await dispatch('fetchProducts', {})
    },

    async updateProduct({ dispatch }, { productId, payload }) {
      await api.put(`/admin/products/${productId}`, payload)
      await dispatch('fetchAdminProducts')
      await dispatch('fetchProducts', {})
    },

    async deleteProduct({ dispatch }, productId) {
      await api.delete(`/admin/products/${productId}`)
      await dispatch('fetchAdminProducts')
      await dispatch('fetchProducts', {})
    }
  },

  getters: {
    isAuthenticated: state => !!state.user,
    isAdmin: state => !!state.user?.isAdmin,
    isBanned: state => !!state.user?.isBanned,
    cartItemCount: state => state.cart.reduce((total, item) => total + item.quantity, 0),
    cartTotal: state => state.cart.reduce((total, item) => total + (Number(item.price) * item.quantity), 0),
    user: state => state.user,
    ratings: state => state.ratings,
    productPagination: state => state.productPagination,
    selectedProduct: state => state.selectedProduct
  }
})
