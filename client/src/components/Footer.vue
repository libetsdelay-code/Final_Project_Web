<template>
  <footer class="footer">
    <div class="container">
      <div class="row">
        <div class="col-md-4">
          <h5>ShoeSprint</h5>
          <p>Performance running shoes tuned for tempo days, race day, and the recovery miles between.</p>
        </div>
        <div class="col-md-4">
          <h5>Quick Links</h5>
          <ul>
            <li><router-link to="/products">All Products</router-link></li>
            <li><router-link to="/cart">Shopping Cart</router-link></li>
            <li><router-link to="/profile">My Account</router-link></li>
          </ul>
        </div>
        <div class="col-md-4">
          <h5>Contact</h5>
          <p>Email: support@shoesprint.com</p>
          <p>Phone: (555) 987-6543</p>
        </div>
      </div>
      <hr>
      <div class="text-center">
        <p>&copy; 2024 ShoeSprint. All rights reserved.</p>
      </div>
    </div>
  </footer>
</template>

<script>
export default {
  name: 'Footer'
}
</script>

<style scoped>
.footer {
  background-color: #343a40;
  color: white;
  padding: 40px 0 20px;
  margin-top: 50px;
}

.footer h5 {
  margin-bottom: 20px;
  color: #f8f9fa;
}

.footer ul {
  list-style: none;
  padding: 0;
}

.footer ul li {
  margin-bottom: 10px;
}

.footer ul li a {
  color: #adb5bd;
  text-decoration: none;
  transition: color 0.3s ease;
}

.footer ul li a:hover {
  color: white;
}

.footer hr {
  border-color: #495057;
  margin: 30px 0 20px;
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
}

@media (max-width: 768px) {
  .col-md-4 {
    flex: 0 0 100%;
    max-width: 100%;
    margin-bottom: 30px;
  }
}
</style>
