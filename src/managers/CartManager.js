import fs from 'fs';
import path from 'path';

class CartManager {
  constructor(filePath) {
    this.path = filePath;
    this.carts = [];
    this.lastId = 0;
    this.loadCarts();
  }

  // Cargar carritos desde el archivo JSON
  loadCarts() {
    try {
      if (fs.existsSync(this.path)) {
        const data = fs.readFileSync(this.path, 'utf-8');
        this.carts = JSON.parse(data);
        // Obtener el último ID para continuar la secuencia
        this.lastId = this.carts.length > 0 
          ? Math.max(...this.carts.map(c => c.id)) 
          : 0;
      } else {
        // Crear archivo vacío si no existe
        this.saveCarts();
      }
    } catch (error) {
      console.error('Error al cargar carritos:', error.message);
      this.carts = [];
      this.lastId = 0;
    }
  }

  // Guardar carritos en el archivo JSON
  saveCarts() {
    try {
      // Crear directorio si no existe
      const dir = path.dirname(this.path);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      
      fs.writeFileSync(this.path, JSON.stringify(this.carts, null, 2));
    } catch (error) {
      console.error('Error al guardar carritos:', error.message);
      throw new Error('No se pudieron guardar los carritos');
    }
  }

  // Crear nuevo carrito
  createCart() {
    const newCart = {
      id: ++this.lastId,
      products: []
    };

    this.carts.push(newCart);
    this.saveCarts();
    return newCart;
  }

  // Obtener carrito por ID
  getCartById(id) {
    return this.carts.find(cart => cart.id == id);
  }

  // Agregar producto al carrito
  addProductToCart(cartId, productId) {
    const cart = this.getCartById(cartId);
    
    if (!cart) {
      throw new Error('Carrito no encontrado');
    }

    // Buscar si el producto ya existe en el carrito
    const existingProductIndex = cart.products.findIndex(
      item => item.product == productId
    );

    if (existingProductIndex !== -1) {
      // Si el producto ya existe, incrementar la cantidad
      cart.products[existingProductIndex].quantity += 1;
    } else {
      // Si el producto no existe, agregarlo con cantidad 1
      cart.products.push({
        product: productId,
        quantity: 1
      });
    }

    this.saveCarts();
    return cart;
  }

  // Obtener productos de un carrito
  getCartProducts(cartId) {
    const cart = this.getCartById(cartId);
    
    if (!cart) {
      throw new Error('Carrito no encontrado');
    }

    return cart.products;
  }
}

export default CartManager;