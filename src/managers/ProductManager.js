import fs from 'fs';
import path from 'path';

class ProductManager {
  constructor(filePath) {
    this.path = filePath;
    this.products = [];
    this.lastId = 0;
    this.loadProducts();
  }

  // Cargar productos desde el archivo JSON
  loadProducts() {
    try {
      if (fs.existsSync(this.path)) {
        const data = fs.readFileSync(this.path, 'utf-8');
        this.products = JSON.parse(data);
        // Obtener el último ID para continuar la secuencia
        this.lastId = this.products.length > 0 
          ? Math.max(...this.products.map(p => p.id)) 
          : 0;
      } else {
        // Crear archivo vacío si no existe
        this.saveProducts();
      }
    } catch (error) {
      console.error('Error al cargar productos:', error.message);
      this.products = [];
      this.lastId = 0;
    }
  }

  // Guardar productos en el archivo JSON
  saveProducts() {
    try {
      // Crear directorio si no existe
      const dir = path.dirname(this.path);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      
      fs.writeFileSync(this.path, JSON.stringify(this.products, null, 2));
    } catch (error) {
      console.error('Error al guardar productos:', error.message);
      throw new Error('No se pudieron guardar los productos');
    }
  }

  // Obtener todos los productos
  getProducts() {
    return this.products;
  }

  // Obtener producto por ID
  getProductById(id) {
    return this.products.find(product => product.id == id);
  }

  // Agregar nuevo producto
  addProduct(productData) {
    const { title, description, code, price, status = true, stock, category, thumbnails = [] } = productData;
    
    // Validar campos requeridos
    if (!title || !description || !code || !price || !stock || !category) {
      throw new Error('Todos los campos son requeridos excepto thumbnails y status');
    }

    // Verificar que el código no se repita
    if (this.products.some(product => product.code === code)) {
      throw new Error('El código del producto ya existe');
    }

    // Crear nuevo producto
    const newProduct = {
      id: ++this.lastId,
      title,
      description,
      code,
      price: Number(price),
      status: Boolean(status),
      stock: Number(stock),
      category,
      thumbnails: Array.isArray(thumbnails) ? thumbnails : []
    };

    this.products.push(newProduct);
    this.saveProducts();
    return newProduct;
  }

  // Actualizar producto por ID
  updateProduct(id, updateData) {
    const productIndex = this.products.findIndex(product => product.id == id);
    
    if (productIndex === -1) {
      throw new Error('Producto no encontrado');
    }

    // No permitir actualizar el ID
    const { id: _, ...dataToUpdate } = updateData;
    
    // Actualizar solo los campos proporcionados
    this.products[productIndex] = { 
      ...this.products[productIndex], 
      ...dataToUpdate 
    };
    
    this.saveProducts();
    return this.products[productIndex];
  }

  // Eliminar producto por ID
  deleteProduct(id) {
    const productIndex = this.products.findIndex(product => product.id == id);
    
    if (productIndex === -1) {
      throw new Error('Producto no encontrado');
    }

    const deletedProduct = this.products.splice(productIndex, 1)[0];
    this.saveProducts();
    return deletedProduct;
  }
}

export default ProductManager;